package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"strings"
	"sync/atomic"
	"time"

	"github.com/segmentio/kafka-go"
)

// ClickEvent represents a user click event from the frontend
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

// Counters tracked with atomic ops for lock-free reads
var (
	totalAccepted  int64
	totalRejected  int64
	totalBatches   int64
	kafkaErrors    int64
	serviceStarted = time.Now()
)

var writer *kafka.Writer

func init() {
	brokers := os.Getenv("KAFKA_BROKERS")
	if brokers == "" {
		brokers = "kafka:9092"
	}
	topic := os.Getenv("KAFKA_TOPIC")
	if topic == "" {
		topic = "raw-clicks"
	}

	writer = &kafka.Writer{
		Addr:         kafka.TCP(strings.Split(brokers, ",")...),
		Topic:        topic,
		Balancer:     &kafka.LeastBytes{},
		BatchTimeout: 10 * time.Millisecond,
		RequiredAcks: kafka.RequireOne,
	}
	log.Printf("Kafka producer initialized: brokers=%s topic=%s", brokers, topic)
}

func corsMiddleware(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "POST, GET, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusOK)
			return
		}
		next(w, r)
	}
}

// validateEvent returns an error string if required fields are missing or invalid
func validateEvent(e *ClickEvent) string {
	if e.EventID == "" {
		return "event_id is required"
	}
	if e.SessionID == "" {
		return "session_id is required"
	}
	if e.Page == "" {
		return "page is required"
	}
	if e.ViewportW < 0 || e.ViewportH < 0 {
		return "viewport dimensions must be non-negative"
	}
	if e.X < 0 || e.Y < 0 {
		return "coordinates must be non-negative"
	}
	return ""
}

func handleClick(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	// Enforce 64 KB body limit
	r.Body = http.MaxBytesReader(w, r.Body, 64*1024)

	var event ClickEvent
	if err := json.NewDecoder(r.Body).Decode(&event); err != nil {
		atomic.AddInt64(&totalRejected, 1)
		http.Error(w, "Invalid JSON: "+err.Error(), http.StatusBadRequest)
		return
	}

	if msg := validateEvent(&event); msg != "" {
		atomic.AddInt64(&totalRejected, 1)
		http.Error(w, "Validation error: "+msg, http.StatusBadRequest)
		return
	}

	if event.Timestamp == 0 {
		event.Timestamp = time.Now().UnixMilli()
	}

	payload, err := json.Marshal(event)
	if err != nil {
		http.Error(w, "Serialization error", http.StatusInternalServerError)
		return
	}

	msg := kafka.Message{
		Key:   []byte(event.SessionID),
		Value: payload,
		Time:  time.Now(),
	}

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := writer.WriteMessages(ctx, msg); err != nil {
		atomic.AddInt64(&kafkaErrors, 1)
		log.Printf("ERROR producing to Kafka: %v", err)
		http.Error(w, "Failed to produce event", http.StatusInternalServerError)
		return
	}

	atomic.AddInt64(&totalAccepted, 1)
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusAccepted)
	json.NewEncoder(w).Encode(map[string]string{"status": "accepted", "event_id": event.EventID})
}

func handleBatchClick(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	// Enforce 1 MB body limit for batches
	r.Body = http.MaxBytesReader(w, r.Body, 1024*1024)

	var events []ClickEvent
	if err := json.NewDecoder(r.Body).Decode(&events); err != nil {
		atomic.AddInt64(&totalRejected, 1)
		http.Error(w, "Invalid JSON: "+err.Error(), http.StatusBadRequest)
		return
	}

	// Cap batch size to prevent runaway ingestion
	const maxBatch = 500
	if len(events) > maxBatch {
		atomic.AddInt64(&totalRejected, 1)
		http.Error(w, fmt.Sprintf("Batch too large: max %d events", maxBatch), http.StatusRequestEntityTooLarge)
		return
	}

	messages := make([]kafka.Message, 0, len(events))
	skipped := 0
	for i := range events {
		if msg := validateEvent(&events[i]); msg != "" {
			skipped++
			continue
		}
		if events[i].Timestamp == 0 {
			events[i].Timestamp = time.Now().UnixMilli()
		}
		payload, err := json.Marshal(events[i])
		if err != nil {
			skipped++
			continue
		}
		messages = append(messages, kafka.Message{
			Key:   []byte(events[i].SessionID),
			Value: payload,
			Time:  time.Now(),
		})
	}

	if len(messages) == 0 {
		atomic.AddInt64(&totalRejected, int64(skipped))
		http.Error(w, "No valid events in batch", http.StatusBadRequest)
		return
	}

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := writer.WriteMessages(ctx, messages...); err != nil {
		atomic.AddInt64(&kafkaErrors, 1)
		log.Printf("ERROR producing batch to Kafka: %v", err)
		http.Error(w, "Failed to produce batch", http.StatusInternalServerError)
		return
	}

	atomic.AddInt64(&totalAccepted, int64(len(messages)))
	atomic.AddInt64(&totalRejected, int64(skipped))
	atomic.AddInt64(&totalBatches, 1)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusAccepted)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"status":  "accepted",
		"count":   len(messages),
		"skipped": skipped,
	})
}

func handleHealth(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"status": "ok", "service": "go-click-producer"})
}

func handleMetrics(w http.ResponseWriter, r *http.Request) {
	uptime := time.Since(serviceStarted).Round(time.Second)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"service":         "go-click-producer",
		"uptime_seconds":  int(uptime.Seconds()),
		"total_accepted":  atomic.LoadInt64(&totalAccepted),
		"total_rejected":  atomic.LoadInt64(&totalRejected),
		"total_batches":   atomic.LoadInt64(&totalBatches),
		"kafka_errors":    atomic.LoadInt64(&kafkaErrors),
	})
}

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	http.HandleFunc("/api/click", corsMiddleware(handleClick))
	http.HandleFunc("/api/clicks/batch", corsMiddleware(handleBatchClick))
	http.HandleFunc("/health", corsMiddleware(handleHealth))
	http.HandleFunc("/metrics", corsMiddleware(handleMetrics))

	log.Printf("Click Producer API starting on :%s", port)
	if err := http.ListenAndServe(fmt.Sprintf(":%s", port), nil); err != nil {
		log.Fatalf("Server failed: %v", err)
	}
}
