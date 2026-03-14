import React, { useState } from 'react';

const tabs = ['Producer', 'Processor', 'WS Bridge'];

const snippets = {
  Producer: {
    color: '#00ff94',
    sections: [
      {
        title: 'Kafka Writer Initialization',
        code: `writer = &kafka.Writer{
  Addr:         kafka.TCP(brokers...),
  Topic:        "raw-clicks",
  Balancer:     &kafka.LeastBytes{},  // route by partition size
  BatchTimeout: 10 * time.Millisecond, // low-latency batching
  RequiredAcks: kafka.RequireOne,      // leader ack is enough
}`,
        explain:
          'A single shared Writer is initialized at startup. LeastBytes sends messages to the partition with the least buffered bytes — but session_id keys override this with deterministic hash-based routing.',
      },
      {
        title: 'Input Validation',
        code: `func validateEvent(e *ClickEvent) string {
  if e.EventID == ""   { return "event_id is required" }
  if e.SessionID == "" { return "session_id is required" }
  if e.Page == ""      { return "page is required" }
  if e.X < 0 || e.Y < 0 { return "coordinates must be non-negative" }
  return ""
}`,
        explain:
          'Every event is validated before touching Kafka. Required fields (event_id, session_id, page) must be present. Coordinates must be non-negative. Invalid events are rejected with HTTP 400 and counted in the metrics endpoint.',
      },
      {
        title: 'Batch endpoint with size cap',
        code: `const maxBatch = 500
if len(events) > maxBatch {
  http.Error(w, "Batch too large", http.StatusRequestEntityTooLarge)
  return
}
// Also: r.Body = http.MaxBytesReader(w, r.Body, 1024*1024)`,
        explain:
          'The batch endpoint caps at 500 events and 1 MB body size to prevent resource exhaustion. Single-event endpoint caps at 64 KB. Rejected events increment the totalRejected counter exposed on /metrics.',
      },
      {
        title: 'Atomic metrics',
        code: `var totalAccepted int64

// on success:
atomic.AddInt64(&totalAccepted, int64(len(messages)))

// GET /metrics:
json.NewEncoder(w).Encode(map[string]interface{}{
  "total_accepted": atomic.LoadInt64(&totalAccepted),
  "kafka_errors":   atomic.LoadInt64(&kafkaErrors),
  "uptime_seconds": int(time.Since(serviceStarted).Seconds()),
})`,
        explain:
          'sync/atomic operations provide lock-free counter updates safe for concurrent HTTP handlers. The /metrics endpoint is useful for monitoring ingestion rates and error counts without external tooling.',
      },
    ],
  },
  Processor: {
    color: '#7b61ff',
    sections: [
      {
        title: 'WindowState struct',
        code: `type WindowState struct {
  mu          sync.Mutex
  clicks      []ClickEvent
  sessions    map[string]*sessionState
  heatmapGrid map[string]int  // "row:col" → intensity
}

type sessionState struct {
  userID, clicks, pages, firstClick,
  lastClick, pageOrder, transitions...
}`,
        explain:
          'All window data lives in three structures: a flat slice of raw click events, a map of session states keyed by session_id, and a 20×20 heatmap grid. A single mutex guards the whole state during window operations.',
      },
      {
        title: 'AddClick — keyed state update',
        code: `func (ws *WindowState) AddClick(event ClickEvent) {
  ws.mu.Lock(); defer ws.mu.Unlock()
  ws.clicks = append(ws.clicks, event)

  // page-transition funnel
  if len(sess.pageOrder) > 0 && !sess.pages[event.Page] {
    prev := sess.pageOrder[len(sess.pageOrder)-1]
    sess.transitions[prev+"->"+event.Page]++
  }

  // 20×20 heatmap cell
  row := int(event.Y / float64(event.ViewportH) * 20)
  col := int(event.X / float64(event.ViewportW) * 20)
  ws.heatmapGrid[fmt.Sprintf("%d:%d", row, col)]++
}`,
        explain:
          'AddClick records the event, updates session state, tracks page-to-page transitions (funnel analytics), and increments the normalized heatmap cell. All under a single lock to prevent data races.',
      },
      {
        title: '1-second tumbling window',
        code: `go func() {
  ticker := time.NewTicker(1 * time.Second)
  for range ticker.C {
    clicks, sessions, grid := state.FlushAndReset()
    if len(clicks) == 0 { continue }

    cps := computeClicksPerSecond(clicks, sessions, now)
    analyticsWriter.WriteMessages(ctx, kafka.Message{Value: marshal(cps)})

    hb := computeHeatmap(clicks, grid, now)
    heatmapWriter.WriteMessages(ctx, kafka.Message{Value: marshal(hb)})

    for sid, sess := range sessions {
      sa := buildSessionAnalytics(sid, sess)
      sessionWriter.WriteMessages(ctx, kafka.Message{Key: []byte(sid), ...})
    }
  }
}()`,
        explain:
          'A background goroutine fires every second. FlushAndReset() atomically swaps the current window for an empty one (zero-copy swap), allowing the consume loop to continue without blocking while this goroutine computes and publishes analytics.',
      },
      {
        title: 'Anomaly detection',
        code: `// in buildSessionAnalytics:
durationSec := float64(sess.lastClick - sess.firstClick) / 1000
velocity := float64(sess.clicks) / durationSec
anomalous := velocity > 50  // > 50 clicks/sec

// in computeClicksPerSecond:
spikeDetected := prevCPS > 10 && len(clicks) > prevCPS*3`,
        explain:
          'Two anomaly signals: per-session click velocity (>50 clicks/sec flags bot behavior) and window-level spike (current window is 3× the previous). Both are included in the analytics JSON so the dashboard could highlight them.',
      },
    ],
  },
  'WS Bridge': {
    color: '#ff2d6b',
    sections: [
      {
        title: 'Hub — concurrent client management',
        code: `type Hub struct {
  mu      sync.RWMutex
  clients map[*websocket.Conn]bool
}

func (h *Hub) Broadcast(msg []byte) {
  h.mu.RLock()
  conns := make([]*websocket.Conn, 0, len(h.clients))
  for conn := range h.clients { conns = append(conns, conn) }
  h.mu.RUnlock()        // release read lock before writes

  for _, conn := range conns {
    conn.SetWriteDeadline(time.Now().Add(10 * time.Second))
    if err := conn.WriteMessage(TextMessage, msg); err != nil {
      go h.Remove(conn)  // async cleanup
    }
  }
}`,
        explain:
          'The Hub uses a RWMutex: multiple goroutines can read the client list simultaneously (read lock), but adding/removing requires an exclusive write lock. We snapshot the client slice before writing to minimize lock contention.',
      },
      {
        title: 'Ping/pong keepalive',
        code: `go func() {
  ticker := time.NewTicker(30 * time.Second)
  for range ticker.C {
    conn.SetWriteDeadline(time.Now().Add(10 * time.Second))
    if err := conn.WriteMessage(PingMessage, nil); err != nil {
      hub.Remove(conn); return
    }
  }
}()

conn.SetPongHandler(func(string) error {
  conn.SetReadDeadline(time.Now().Add(60 * time.Second))
  return nil
})`,
        explain:
          'Without keepalives, idle WebSocket connections are silently dropped by load balancers and firewalls. The bridge pings every 30 s; browsers respond with pong automatically (per spec). If the pong isn\'t received within 60 s, the connection is treated as dead.',
      },
      {
        title: 'Typed message envelope',
        code: `envelope := map[string]interface{}{
  "type":      "clicks_per_second",  // or "heatmap", "session"
  "data":      json.RawMessage(msg.Value),
  "timestamp": time.Now().UnixMilli(),
}`,
        explain:
          'The bridge wraps each Kafka message in a typed envelope before broadcasting. The React dashboard switches on envelope.type to route to the correct state setter — a clean contract that lets topics evolve independently.',
      },
      {
        title: 'Skip broadcast when idle',
        code: `if hub.ClientCount() == 0 {
  continue  // no connected browsers → skip JSON marshal & broadcast
}`,
        explain:
          'If no browser is connected, consuming from Kafka still happens (to maintain offset progress), but the JSON marshalling and broadcast loop is skipped entirely — saving CPU when the demo is not actively viewed.',
      },
    ],
  },
};

export default function GoImplementation() {
  const [tab, setTab] = useState('Producer');
  const [openSection, setOpenSection] = useState(0);
  const data = snippets[tab];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Go Implementation</h1>
        <p className="text-slate-400 mt-2 leading-relaxed">
          Three Go binaries implement the core of this pipeline. Each is compiled to a small static binary
          and runs in its own Alpine Linux container. Explore the key design decisions below.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/8">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => { setTab(t); setOpenSection(0); }}
            className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
              tab === t
                ? 'text-white border-current'
                : 'text-slate-500 border-transparent hover:text-slate-300'
            }`}
            style={{ borderColor: tab === t ? snippets[t].color : 'transparent' }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Sections */}
      <div className="space-y-3">
        {data.sections.map((s, i) => (
          <div
            key={s.title}
            className="bg-[#0b0d1a] border rounded-xl overflow-hidden"
            style={{ borderColor: openSection === i ? data.color + '50' : 'rgba(255,255,255,0.08)' }}
          >
            <button
              className="w-full flex items-center justify-between p-4 text-left"
              onClick={() => setOpenSection(openSection === i ? -1 : i)}
            >
              <span className="text-white font-medium text-sm mono">{s.title}</span>
              <span className="text-slate-600">{openSection === i ? '−' : '+'}</span>
            </button>

            {openSection === i && (
              <div className="border-t border-white/5 space-y-3 p-4">
                <pre
                  className="bg-black/50 rounded-lg p-4 text-xs leading-relaxed overflow-x-auto border border-white/5 mono"
                  style={{ color: data.color }}
                >
                  {s.code}
                </pre>
                <p className="text-slate-400 text-sm leading-relaxed">{s.explain}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Binary size callout */}
      <div className="bg-green-500/5 border border-green-500/20 rounded-xl p-5">
        <div className="flex items-start gap-3">
          <span className="text-2xl">🐹</span>
          <div>
            <div className="text-green-400 font-semibold text-sm">Why Go for stream processing?</div>
            <p className="text-slate-400 text-sm mt-1 leading-relaxed">
              Go's goroutines are cheap (2 KB stack, green-threaded) so the processor runs dozens of
              concurrent consumers, flushers, and Kafka writers without thread pool tuning.
              CGO_ENABLED=0 produces fully static binaries (~8 MB) that run in a bare Alpine image —
              no JVM overhead, no GC pauses longer than 1 ms, cold start in &lt;100 ms.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
