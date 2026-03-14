package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"math"
	"os"
	"sort"
	"strings"
	"sync"
	"time"

	"github.com/segmentio/kafka-go"
)

// ClickEvent mirrors the producer's schema
type ClickEvent struct {
	EventID   string  `json:"event_id"`
	SessionID string  `json:"session_id"`
	UserID    string  `json:"user_id"`
	Page      string  `json:"page"`
	Element   string  `json:"element"`
	X         float64 `json:"x"`
	Y         float64 `json:"y"`
	ViewportW int     `json:"viewport_w"`
	ViewportH int     `json:"viewport_h"`
	Timestamp int64   `json:"timestamp"`
}

// Analytics output types
type ClicksPerSecond struct {
	WindowStart    int64          `json:"window_start"`
	WindowEnd      int64          `json:"window_end"`
	TotalClicks    int            `json:"total_clicks"`
	ByPage         map[string]int `json:"by_page"`
	ByElement      map[string]int `json:"by_element"`
	TopPages       []RankedItem   `json:"top_pages"`
	TopElements    []RankedItem   `json:"top_elements"`
	ActiveSessions int            `json:"active_sessions"`
	SpikeDetected  bool           `json:"spike_detected"`
}

type HeatmapPoint struct {
	Page      string  `json:"page"`
	X         float64 `json:"x"`
	Y         float64 `json:"y"`
	NormX     float64 `json:"norm_x"`
	NormY     float64 `json:"norm_y"`
	Intensity int     `json:"intensity"`
	Timestamp int64   `json:"timestamp"`
}

type HeatmapBatch struct {
	WindowStart int64          `json:"window_start"`
	Points      []HeatmapPoint `json:"points"`
	GridCells   []GridCell     `json:"grid_cells"`
	MaxIntensity int           `json:"max_intensity"`
}

type GridCell struct {
	Row       int `json:"row"`
	Col       int `json:"col"`
	Intensity int `json:"intensity"`
}

type PageTransition struct {
	From  string `json:"from"`
	To    string `json:"to"`
	Count int    `json:"count"`
}

type SessionAnalytics struct {
	SessionID       string           `json:"session_id"`
	UserID          string           `json:"user_id"`
	ClickCount      int              `json:"click_count"`
	UniquePages     int              `json:"unique_pages"`
	DurationMs      int64            `json:"duration_ms"`
	PagesVisited    []string         `json:"pages_visited"`
	LastActivity    int64            `json:"last_activity"`
	ClickVelocity   float64          `json:"click_velocity"`  // clicks/sec for this session
	PageTransitions []PageTransition `json:"page_transitions"` // funnel transitions
	IsAnomalous     bool             `json:"is_anomalous"`    // velocity spike flag
}

type RankedItem struct {
	Name  string `json:"name"`
	Count int    `json:"count"`
}

// sessionState holds per-session running state across windows
type sessionState struct {
	userID      string
	clicks      int
	pages       map[string]bool
	firstClick  int64
	lastClick   int64
	pageOrder   []string
	transitions map[string]int // "from->to" -> count
}

// WindowState accumulates events for one tumbling window
type WindowState struct {
	mu          sync.Mutex
	clicks      []ClickEvent
	sessions    map[string]*sessionState
	heatmapGrid map[string]int // "row:col" -> intensity
}

// globalSessions persists session state across window flushes (with TTL cleanup)
type globalSessionStore struct {
	mu       sync.Mutex
	sessions map[string]*sessionState
}

func NewWindowState() *WindowState {
	return &WindowState{
		clicks:      make([]ClickEvent, 0, 1000),
		sessions:    make(map[string]*sessionState),
		heatmapGrid: make(map[string]int),
	}
}

func (ws *WindowState) AddClick(event ClickEvent) {
	ws.mu.Lock()
	defer ws.mu.Unlock()
	ws.clicks = append(ws.clicks, event)

	sess, exists := ws.sessions[event.SessionID]
	if !exists {
		sess = &sessionState{
			userID:      event.UserID,
			pages:       make(map[string]bool),
			firstClick:  event.Timestamp,
			pageOrder:   make([]string, 0),
			transitions: make(map[string]int),
		}
		ws.sessions[event.SessionID] = sess
	}

	// Track page transitions for funnel analysis
	if len(sess.pageOrder) > 0 && !sess.pages[event.Page] {
		prev := sess.pageOrder[len(sess.pageOrder)-1]
		key := prev + "->" + event.Page
		sess.transitions[key]++
	}

	sess.clicks++
	sess.lastClick = event.Timestamp
	if !sess.pages[event.Page] {
		sess.pages[event.Page] = true
		sess.pageOrder = append(sess.pageOrder, event.Page)
	}

	// 20×20 heatmap grid
	if event.ViewportW > 0 && event.ViewportH > 0 {
		gridRow := int(math.Min(float64(int(event.Y/float64(event.ViewportH)*20)), 19))
		gridCol := int(math.Min(float64(int(event.X/float64(event.ViewportW)*20)), 19))
		key := fmt.Sprintf("%d:%d", gridRow, gridCol)
		ws.heatmapGrid[key]++
	}
}

func (ws *WindowState) FlushAndReset() ([]ClickEvent, map[string]*sessionState, map[string]int) {
	ws.mu.Lock()
	defer ws.mu.Unlock()

	clicks := ws.clicks
	sessions := ws.sessions
	grid := ws.heatmapGrid

	ws.clicks = make([]ClickEvent, 0, 1000)
	ws.sessions = make(map[string]*sessionState)
	ws.heatmapGrid = make(map[string]int)

	return clicks, sessions, grid
}

// prevCPS is used for spike detection (compares current window vs previous)
var prevCPS int

func main() {
	brokers := strings.Split(getEnv("KAFKA_BROKERS", "kafka:9092"), ",")
	inputTopic := getEnv("INPUT_TOPIC", "raw-clicks")
	analyticsTopic := getEnv("ANALYTICS_TOPIC", "click-analytics")
	heatmapTopic := getEnv("HEATMAP_TOPIC", "click-heatmap")
	sessionTopic := getEnv("SESSION_TOPIC", "session-analytics")

	log.Printf("Stream Processor starting...")
	log.Printf("  Input:     %s", inputTopic)
	log.Printf("  Analytics: %s", analyticsTopic)
	log.Printf("  Heatmap:   %s", heatmapTopic)
	log.Printf("  Sessions:  %s", sessionTopic)

	analyticsWriter := newWriter(brokers, analyticsTopic)
	heatmapWriter := newWriter(brokers, heatmapTopic)
	sessionWriter := newWriter(brokers, sessionTopic)
	defer analyticsWriter.Close()
	defer heatmapWriter.Close()
	defer sessionWriter.Close()

	state := NewWindowState()
	ctx := context.Background()

	// kafka-go without GroupID defaults to partition 0 only.
	// With a 3-partition topic and LeastBytes balancer, ~2/3 of messages land
	// on partitions 1 and 2 and would be silently missed.
	// Fix: discover partition count and start one reader per partition.
	msgCh := make(chan ClickEvent, 10000)
	partitions := discoverPartitions(brokers, inputTopic)
	log.Printf("Starting %d partition reader(s) for %s", len(partitions), inputTopic)
	for _, p := range partitions {
		go func(partition int) {
			reader := kafka.NewReader(kafka.ReaderConfig{
				Brokers:     brokers,
				Topic:       inputTopic,
				Partition:   partition,
				MinBytes:    1,
				MaxBytes:    10e6,
				StartOffset: kafka.LastOffset,
			})
			defer reader.Close()
			log.Printf("Partition reader started (partition=%d)", partition)
			for {
				msg, err := reader.ReadMessage(ctx)
				if err != nil {
					if ctx.Err() != nil {
						return
					}
					log.Printf("Read error (partition=%d): %v – retrying in 1s", partition, err)
					time.Sleep(time.Second)
					continue
				}
				var event ClickEvent
				if err := json.Unmarshal(msg.Value, &event); err != nil {
					log.Printf("Unmarshal error: %v", err)
					continue
				}
				msgCh <- event
			}
		}(p)
	}

	// Main loop: single select handles both event accumulation and window flush.
	// On every tick, drain the entire channel before flushing — ensures all
	// messages already fetched from Kafka are included in the current window.
	log.Printf("Consuming from %s...", inputTopic)
	ticker := time.NewTicker(time.Second)
	defer ticker.Stop()

	for {
		select {
		case event := <-msgCh:
			state.AddClick(event)

		case <-ticker.C:
			// Drain all buffered events before flushing
		drain:
			for {
				select {
				case event := <-msgCh:
					state.AddClick(event)
				default:
					break drain
				}
			}

			clicks, sessions, grid := state.FlushAndReset()
			if len(clicks) == 0 {
				continue
			}
			now := time.Now().UnixMilli()

			// 1) Clicks-per-second analytics with spike detection
			cps := computeClicksPerSecond(clicks, sessions, now)
			if data, err := json.Marshal(cps); err == nil {
				analyticsWriter.WriteMessages(ctx, kafka.Message{Value: data})
			}
			prevCPS = cps.TotalClicks

			// 2) Heatmap batch with normalized max intensity
			hb := computeHeatmap(clicks, grid, now)
			if data, err := json.Marshal(hb); err == nil {
				heatmapWriter.WriteMessages(ctx, kafka.Message{Value: data})
			}

			// 3) Per-session analytics with velocity and funnel transitions
			for sid, sess := range sessions {
				durationSec := float64(sess.lastClick-sess.firstClick) / 1000.0
				velocity := 0.0
				if durationSec > 0 {
					velocity = float64(sess.clicks) / durationSec
				}
				anomalous := velocity > 50 // >50 clicks/sec is suspicious

				transitions := buildTransitions(sess.transitions)

				sa := SessionAnalytics{
					SessionID:       sid,
					UserID:          sess.userID,
					ClickCount:      sess.clicks,
					UniquePages:     len(sess.pages),
					DurationMs:      sess.lastClick - sess.firstClick,
					PagesVisited:    sess.pageOrder,
					LastActivity:    sess.lastClick,
					ClickVelocity:   math.Round(velocity*100) / 100,
					PageTransitions: transitions,
					IsAnomalous:     anomalous,
				}
				if anomalous {
					log.Printf("ANOMALY: session %s velocity=%.1f clicks/sec", sid, velocity)
				}
				if data, err := json.Marshal(sa); err == nil {
					sessionWriter.WriteMessages(ctx, kafka.Message{
						Key:   []byte(sid),
						Value: data,
					})
				}
			}

			log.Printf("Window flushed: %d clicks, %d sessions", len(clicks), len(sessions))
		}
	}
}

func computeClicksPerSecond(clicks []ClickEvent, sessions map[string]*sessionState, windowEnd int64) ClicksPerSecond {
	byPage := make(map[string]int)
	byElement := make(map[string]int)

	for _, c := range clicks {
		byPage[c.Page]++
		byElement[c.Element]++
	}

	// Spike: current window is >3x the previous window (and previous was non-trivial)
	spikeDetected := prevCPS > 10 && len(clicks) > prevCPS*3

	return ClicksPerSecond{
		WindowStart:    windowEnd - 1000,
		WindowEnd:      windowEnd,
		TotalClicks:    len(clicks),
		ByPage:         byPage,
		ByElement:      byElement,
		TopPages:       topN(byPage, 10),
		TopElements:    topN(byElement, 10),
		ActiveSessions: len(sessions),
		SpikeDetected:  spikeDetected,
	}
}

func computeHeatmap(clicks []ClickEvent, grid map[string]int, windowStart int64) HeatmapBatch {
	points := make([]HeatmapPoint, 0, len(clicks))
	for _, c := range clicks {
		normX, normY := 0.0, 0.0
		if c.ViewportW > 0 {
			normX = c.X / float64(c.ViewportW)
		}
		if c.ViewportH > 0 {
			normY = c.Y / float64(c.ViewportH)
		}
		points = append(points, HeatmapPoint{
			Page:      c.Page,
			X:         c.X,
			Y:         c.Y,
			NormX:     normX,
			NormY:     normY,
			Intensity: 1,
			Timestamp: c.Timestamp,
		})
	}

	maxIntensity := 0
	cells := make([]GridCell, 0, len(grid))
	for key, intensity := range grid {
		var row, col int
		fmt.Sscanf(key, "%d:%d", &row, &col)
		cells = append(cells, GridCell{Row: row, Col: col, Intensity: intensity})
		if intensity > maxIntensity {
			maxIntensity = intensity
		}
	}

	return HeatmapBatch{
		WindowStart:  windowStart,
		Points:       points,
		GridCells:    cells,
		MaxIntensity: maxIntensity,
	}
}

func buildTransitions(raw map[string]int) []PageTransition {
	transitions := make([]PageTransition, 0, len(raw))
	for key, count := range raw {
		parts := strings.SplitN(key, "->", 2)
		if len(parts) == 2 {
			transitions = append(transitions, PageTransition{
				From:  parts[0],
				To:    parts[1],
				Count: count,
			})
		}
	}
	sort.Slice(transitions, func(i, j int) bool {
		return transitions[i].Count > transitions[j].Count
	})
	return transitions
}

func topN(m map[string]int, n int) []RankedItem {
	items := make([]RankedItem, 0, len(m))
	for k, v := range m {
		items = append(items, RankedItem{Name: k, Count: v})
	}
	sort.Slice(items, func(i, j int) bool { return items[i].Count > items[j].Count })
	if len(items) > n {
		items = items[:n]
	}
	return items
}

func newWriter(brokers []string, topic string) *kafka.Writer {
	return &kafka.Writer{
		Addr:         kafka.TCP(brokers...),
		Topic:        topic,
		Balancer:     &kafka.LeastBytes{},
		BatchTimeout: 50 * time.Millisecond,
	}
}

// discoverPartitions connects to Kafka and returns the partition IDs for the topic.
// Retries for up to 30 seconds (Kafka may still be starting).
func discoverPartitions(brokers []string, topic string) []int {
	for i := 0; i < 30; i++ {
		conn, err := kafka.Dial("tcp", brokers[0])
		if err == nil {
			partitions, err := conn.ReadPartitions(topic)
			conn.Close()
			if err == nil && len(partitions) > 0 {
				ids := make([]int, len(partitions))
				for j, p := range partitions {
					ids[j] = p.ID
				}
				return ids
			}
		}
		log.Printf("Partition discovery attempt %d failed, retrying in 1s...", i+1)
		time.Sleep(time.Second)
	}
	log.Printf("Could not discover partitions for %s, defaulting to [0,1,2]", topic)
	return []int{0, 1, 2}
}

func getEnv(key, def string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return def
}
