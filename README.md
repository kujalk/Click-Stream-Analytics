# Clickstream Analytics Demo — Release 1

A real-time streaming analytics pipeline using **Kafka**, **Go**, and **React** — all running in Docker containers.

> **Release 1** ships a custom Go stream processor that implements 1-second tumbling windows, per-session analytics, and heatmap aggregation.
> **Release 2** (coming soon) will replace the Go processor with **Apache Flink** for exactly-once guarantees, distributed checkpointing, and watermark-based event-time processing.

---

## Interactive Learning Guide

> ### [https://kujalk.github.io/Click-Stream-Analytics/](https://kujalk.github.io/Click-Stream-Analytics/)
> **Open the live interactive guide** — explore the architecture, data flow, Kafka internals, Go implementation, and React dashboard with step-by-step explanations. No local setup required.

Topics covered:
- **System Architecture** — all services, ports, and connections
- **Data Flow & Sequence** — step-by-step journey of a click event
- **Apache Kafka** — topics, partitions, KRaft, consumer groups
- **Apache Flink** — stream processing, tumbling windows, keyed state (Release 2 preview)
- **Go Implementation** — producer, processor, WS bridge code walkthroughs
- **React Dashboard** — WebSocket message schema, panel breakdown

To run the guide locally instead:
```bash
cd interactive_guide
npm install
npm run dev
```

---

## Architecture

![Architecture Diagram](clickstream-app/assets/architecture.svg)

---

## Repository Layout

```
├── clickstream-app/        # Docker stack (all services)
│   ├── docker-compose.yml
│   ├── go-producer/        # Click event API + WebSocket bridge
│   ├── go-flink-processor/ # 1-second tumbling window stream processor
│   ├── react-dashboard/    # Live analytics UI
│   └── README.md           # Detailed docs for the Docker stack
└── interactive_guide/      # Vite/React learning guide (deployed to gh-pages)
```

---

## Quick Start

```bash
cd clickstream-app

# Start all services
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

For full documentation — API reference, build commands, cleanup scripts, and tech deep dive — see [`clickstream-app/README.md`](clickstream-app/README.md).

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
