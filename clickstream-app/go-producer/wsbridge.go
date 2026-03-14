package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"strings"
	"sync"
	"sync/atomic"
	"time"

	"github.com/gorilla/websocket"
	"github.com/segmentio/kafka-go"
)

const (
	pingInterval  = 30 * time.Second
	writeDeadline = 10 * time.Second
	pongWait      = 60 * time.Second
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool { return true },
}

// Hub manages all connected WebSocket clients
type Hub struct {
	mu      sync.RWMutex
	clients map[*websocket.Conn]bool
}

var (
	totalConnections int64 // ever connected
	messagesRelayed  int64 // total messages broadcast
)

func NewHub() *Hub {
	return &Hub{clients: make(map[*websocket.Conn]bool)}
}

func (h *Hub) Add(conn *websocket.Conn) {
	h.mu.Lock()
	defer h.mu.Unlock()
	h.clients[conn] = true
	atomic.AddInt64(&totalConnections, 1)
}

func (h *Hub) Remove(conn *websocket.Conn) {
	h.mu.Lock()
	defer h.mu.Unlock()
	if _, ok := h.clients[conn]; ok {
		delete(h.clients, conn)
		conn.Close()
	}
}

func (h *Hub) ClientCount() int {
	h.mu.RLock()
	defer h.mu.RUnlock()
	return len(h.clients)
}

func (h *Hub) Broadcast(msg []byte) {
	h.mu.RLock()
	conns := make([]*websocket.Conn, 0, len(h.clients))
	for conn := range h.clients {
		conns = append(conns, conn)
	}
	h.mu.RUnlock()

	for _, conn := range conns {
		conn.SetWriteDeadline(time.Now().Add(writeDeadline))
		if err := conn.WriteMessage(websocket.TextMessage, msg); err != nil {
			log.Printf("ws write error (client will be removed): %v", err)
			go h.Remove(conn)
		}
	}
	atomic.AddInt64(&messagesRelayed, 1)
}

var hub = NewHub()

func wsHandler(w http.ResponseWriter, r *http.Request) {
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Printf("ws upgrade error: %v", err)
		return
	}
	hub.Add(conn)
	log.Printf("Client connected from %s. Total clients: %d", r.RemoteAddr, hub.ClientCount())

	// Ping goroutine: keeps the connection alive and detects dead clients
	go func() {
		ticker := time.NewTicker(pingInterval)
		defer ticker.Stop()
		for {
			<-ticker.C
			conn.SetWriteDeadline(time.Now().Add(writeDeadline))
			if err := conn.WriteMessage(websocket.PingMessage, nil); err != nil {
				hub.Remove(conn)
				return
			}
		}
	}()

	// Read pump: handles pong responses and client disconnects
	conn.SetReadDeadline(time.Now().Add(pongWait))
	conn.SetPongHandler(func(string) error {
		conn.SetReadDeadline(time.Now().Add(pongWait))
		return nil
	})
	for {
		if _, _, err := conn.ReadMessage(); err != nil {
			hub.Remove(conn)
			log.Printf("Client disconnected. Total clients: %d", hub.ClientCount())
			return
		}
	}
}

func consumeTopic(ctx context.Context, brokers []string, topic string, msgType string) {
	// kafka-go without GroupID reads only partition 0 by default.
	// With a 3-partition topic, ~2/3 of messages would be silently missed.
	// Fix: discover all partitions and start one reader goroutine per partition.
	partitions := discoverPartitions(brokers, topic)
	log.Printf("Consuming topic %s (type=%s) across %d partition(s)", topic, msgType, len(partitions))

	var wg sync.WaitGroup
	for _, p := range partitions {
		wg.Add(1)
		go func(partition int) {
			defer wg.Done()
			reader := kafka.NewReader(kafka.ReaderConfig{
				Brokers:     brokers,
				Topic:       topic,
				Partition:   partition,
				MinBytes:    1,
				MaxBytes:    10e6,
				StartOffset: kafka.LastOffset,
			})
			defer reader.Close()

			for {
				select {
				case <-ctx.Done():
					return
				default:
					msg, err := reader.ReadMessage(ctx)
					if err != nil {
						if ctx.Err() != nil {
							return
						}
						log.Printf("Read error on %s (partition=%d): %v – retrying in 1s", topic, partition, err)
						time.Sleep(time.Second)
						continue
					}

					if hub.ClientCount() == 0 {
						continue
					}

					envelope := map[string]interface{}{
						"type":      msgType,
						"data":      json.RawMessage(msg.Value),
						"timestamp": time.Now().UnixMilli(),
					}
					payload, err := json.Marshal(envelope)
					if err != nil {
						continue
					}
					hub.Broadcast(payload)
				}
			}
		}(p)
	}
	wg.Wait()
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

func main() {
	brokers := strings.Split(getEnv("KAFKA_BROKERS", "kafka:9092"), ",")
	analyticsTopic := getEnv("ANALYTICS_TOPIC", "click-analytics")
	heatmapTopic := getEnv("HEATMAP_TOPIC", "click-heatmap")
	sessionTopic := getEnv("SESSION_TOPIC", "session-analytics")
	wsPort := getEnv("WS_PORT", "8085")

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	go consumeTopic(ctx, brokers, analyticsTopic, "clicks_per_second")
	go consumeTopic(ctx, brokers, heatmapTopic, "heatmap")
	go consumeTopic(ctx, brokers, sessionTopic, "session")

	http.HandleFunc("/ws", wsHandler)
	http.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]interface{}{
			"status":            "ok",
			"service":           "ws-bridge",
			"connected_clients": hub.ClientCount(),
			"total_connections": atomic.LoadInt64(&totalConnections),
			"messages_relayed":  atomic.LoadInt64(&messagesRelayed),
		})
	})

	log.Printf("WebSocket bridge starting on :%s", wsPort)
	if err := http.ListenAndServe(fmt.Sprintf(":%s", wsPort), nil); err != nil {
		log.Fatalf("WS bridge failed: %v", err)
	}
}

func getEnv(key, def string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return def
}
