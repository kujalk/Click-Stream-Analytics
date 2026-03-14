# Clickstream Analytics Demo — Release 1

A real-time streaming analytics pipeline using **Kafka**, **Go**, and **React** — all running in Docker containers.

> **Release 1** ships a custom Go stream processor that implements 1-second tumbling windows, per-session analytics, and heatmap aggregation.
> **Release 2** (coming soon) will replace the Go processor with **Apache Flink** for exactly-once guarantees, distributed checkpointing, and watermark-based event-time processing.

---

## Architecture

![Architecture Diagram](assets/architecture.svg)

---

## Interactive Guide

**A full interactive learning guide is available in [`interactive_guide/`](./interactive_guide/)**

Topics covered:
- 🏗️ **System Architecture** — all services, ports, and connections
- ⚡ **Data Flow & Sequence** — step-by-step journey of a click event
- 📨 **Apache Kafka** — topics, partitions, KRaft, consumer groups
- 🌊 **Apache Flink** — stream processing, tumbling windows, keyed state
- 🐹 **Go Implementation** — producer, processor, WS bridge code walkthroughs
- 📊 **React Dashboard** — WebSocket message schema, panel breakdown

To run the guide locally:
```bash
cd interactive_guide
npm install
npm run dev
```

---

## Services

| Service | Port | Description |
|---------|------|-------------|
| **React Dashboard** | 3000 | Interactive UI with live charts, heatmap, click playground |
| **Go Click Producer** | 8080 | REST API — validates and produces click events to Kafka |
| **Apache Kafka** | 9092/9094 | Message broker (KRaft mode, no Zookeeper) |
| **Go Stream Processor** | — | Consumes raw-clicks; 1-second tumbling window aggregation |
| **WebSocket Bridge** | 8085 | Streams analytics topics to browsers via WebSocket |
| **Kafka UI** | 8090 | Web GUI — browse topics, partitions, messages, consumer offsets |

> **Note:** Apache Flink (JobManager + TaskManager) is planned for **Release 2**. The Flink services are present but commented out in `docker-compose.yml`.

## Kafka Topics

| Topic | Producer | Consumer | Data |
|-------|----------|----------|------|
| `raw-clicks` | Go Producer | Go Processor | Raw click events (keyed by session_id) |
| `click-analytics` | Go Processor | WS Bridge | CPS, top pages, top elements, spike flag |
| `click-heatmap` | Go Processor | WS Bridge | 20×20 grid cells with intensity |
| `session-analytics` | Go Processor | WS Bridge | Per-session metrics, funnel transitions |

## Quick Start

```bash
# Clone and start everything
./start.sh

# Or manually:
docker compose up --build -d
```

Once running, open these in your browser:

| UI | URL |
|----|-----|
| React Dashboard | http://localhost:3000 |
| Kafka GUI | http://localhost:8090 |
| Go Producer health | http://localhost:8080/health |
| Go Producer metrics | http://localhost:8080/metrics |
| WS Bridge health | http://localhost:8085/health |

## Building Images

### All at once (recommended)
```bash
# Build all custom images and start every service
docker compose up --build -d

# Build only (no start)
docker compose build
```

### Individual image builds
```bash
# Go Click Producer (:8080)
docker build -t go-producer ./go-producer

# Go Stream Processor (no external port)
docker build -t go-processor ./go-flink-processor

# WebSocket Bridge (:8085)
docker build -t ws-bridge -f ./go-producer/Dockerfile.wsbridge ./go-producer

# React Dashboard (:3000)
docker build -t react-dashboard ./react-dashboard
```

### Verify built images
```bash
docker images | grep -E "go-producer|go-processor|ws-bridge|react-dashboard"
```

## API Reference

### POST /api/click
Send a single click event. Required fields: `event_id`, `session_id`, `page`.

```json
{
  "event_id":   "uuid",
  "session_id": "session-abc",
  "user_id":    "user-123",
  "page":       "/home",
  "element":    "button-cta",
  "x": 450.5, "y": 320.0,
  "viewport_w": 1920, "viewport_h": 1080,
  "timestamp": 1710000000000
}
```

### POST /api/clicks/batch
Array of the above. Max 500 events per request, 1 MB body limit.

### GET /health
```json
{ "status": "ok", "service": "go-click-producer" }
```

### GET /metrics
```json
{
  "service": "go-click-producer",
  "uptime_seconds": 3600,
  "total_accepted": 12450,
  "total_rejected": 3,
  "total_batches":  87,
  "kafka_errors":   0
}
```

## Analytics Features

### 1. Clicks Per Second (Real-Time)
- 1-second tumbling window aggregation
- Live area chart with 60-second rolling history
- Spike detection: flags windows that are 3× the previous

### 2. Top Pages & Elements
- Ranked horizontal bar charts (top 10)
- Updated every second from windowed aggregations

### 3. Click Heatmap
- 20×20 grid normalised to viewport dimensions
- Cumulative intensity with neon glow effects
- `max_intensity` field enables relative colour scaling

### 4. Session Analytics
- Click velocity (clicks/sec) per session
- Page-transition funnel: ordered path with edge counts
- Anomaly flag (`is_anomalous`) for velocity > 50 clicks/sec

### 5. Live Event Stream
- Scrolling log of the last 50 raw click events

## Tech Deep Dive

### Why Kafka?
Kafka provides durable, ordered, partitioned storage. Events partitioned by `session_id` ensure ordered per-user processing. KRaft mode removes the ZooKeeper dependency. Three partitions allow three parallel consumers in the stream-processor group.

### Why Go?
Goroutines cost ~2 KB vs ~1 MB for OS threads — the producer handles thousands of events/sec with minimal memory. `CGO_ENABLED=0` produces a fully static binary (~8 MB) that runs in a bare Alpine image. Cold start < 100 ms.

### Release 2 — Apache Flink (Coming Soon)
Flink is the industry standard for exactly-once stateful stream processing. Release 2 will replace the Go processor with a Flink DataStream job, adding:
- **Exactly-once guarantees** via distributed checkpointing
- **Event-time watermarks** to handle out-of-order events correctly
- **Flink Web UI** at `http://localhost:8081` for job monitoring and back-pressure visualization
- **Rescalable keyed state** — partition by `session_id` with RocksDB state backend

The Go processor in Release 1 demonstrates the same tumbling-window and session-analytics semantics at smaller scale, making it straightforward to swap in Flink later.

### WebSocket Bridge
Decouples the dashboard from Kafka. Three goroutines consume one analytics topic each; a Hub broadcasts to all connected browsers. Ping/pong keepalives (30 s interval, 60 s deadline) detect dead connections. Write deadline (10 s) prevents slow clients from blocking the broadcast.

## Kafka GUI

**[Kafka UI by Provectus](https://github.com/provectus/kafka-ui)** is included as a service in `docker-compose.yml` and starts automatically with the stack.

Open **http://localhost:8090** to:
- Browse all topics (`raw-clicks`, `click-analytics`, `click-heatmap`, `session-analytics`)
- Inspect individual messages with their key, value, and timestamp
- View partition assignments and current offsets
- Monitor consumer group lag

No extra setup required — it connects to `kafka:9092` on the internal Docker network.

## Stopping & Cleanup

```bash
# Stop all services
docker compose down

# Stop and remove volumes (clears Kafka data)
docker compose down -v

# Stop, remove volumes AND delete all built images
docker compose down -v --rmi all

# Delete only the custom images (keep pulled images like kafka, flink)
docker rmi go-producer go-processor ws-bridge react-dashboard

# Nuclear option: remove everything Docker-related (images, volumes, networks, cache)
docker system prune -a --volumes
```
