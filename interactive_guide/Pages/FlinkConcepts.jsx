import React, { useState } from 'react';

const concepts = [
  {
    title: 'What is Apache Flink?',
    icon: '🌊',
    color: '#7b61ff',
    summary: 'A distributed, stateful stream processing framework with exactly-once guarantees.',
    detail: `Apache Flink is an open-source framework for stateful computations over data streams. Unlike batch systems (Hadoop, Spark), Flink treats data as an unbounded stream — results are continuously updated as new events arrive.

Key strengths:
• Exactly-once state consistency via distributed checkpoints
• Low latency (milliseconds end-to-end)
• Event-time processing with watermarks
• Fault-tolerant stateful operators with savepoint/restore
• SQL-first via Flink SQL; or DataStream API for complex logic`,
  },
  {
    title: 'Bounded vs Unbounded Streams',
    icon: '♾️',
    color: '#00f0ff',
    summary: 'Batch = finite data set. Stream = data that never ends.',
    detail: `Batch processing (e.g., Spark, MapReduce) reads a fixed dataset — useful for historical reports run nightly. Stream processing reads data as it arrives — necessary for real-time dashboards, fraud detection, and live analytics.

In this project:
• Raw-clicks is an unbounded stream — users never stop clicking
• The Go processor and (optionally) Flink treat it as such
• Results update every second rather than once per day`,
  },
  {
    title: 'Tumbling Windows',
    icon: '🪟',
    color: '#00ff94',
    summary: 'Non-overlapping, fixed-size time windows that reset after each interval.',
    detail: `A tumbling window collects all events in a fixed interval and processes them as a batch at the window boundary.

Example — 1-second tumbling window:
• [00:00.000 → 00:00.999]  →  emit aggregate
• [00:01.000 → 00:01.999]  →  emit aggregate
• [00:02.000 → 00:02.999]  →  emit aggregate

This project uses exactly this pattern: a Go goroutine ticks every second, flushes accumulated events, and computes ClicksPerSecond + HeatmapBatch + SessionAnalytics.

Contrast with sliding windows (overlapping) or session windows (gap-based).`,
  },
  {
    title: 'Keyed State',
    icon: '🗝️',
    color: '#ffb800',
    summary: 'State scoped per key, enabling efficient per-user or per-session processing.',
    detail: `Flink partitions the stream by key and routes each key to a dedicated operator instance. Each instance maintains its own state (e.g., click count for session-42) independently.

Benefits:
• No shared state → no lock contention at scale
• Each key's state lives on one machine (locality)
• State can be checkpointed and restored after failure

In this Go implementation: the sessions map in WindowState acts as keyed state, where each session_id key maps to its own sessionState struct. A sync.Mutex guards the map for concurrent writes.`,
  },
  {
    title: 'Watermarks & Event Time',
    icon: '💧',
    color: '#ff2d6b',
    summary: 'Mechanism to handle out-of-order events and decide when a window is "complete".',
    detail: `In real systems, events arrive late due to network delays. Processing time (wall clock) diverges from event time (when the click actually happened).

Watermarks are assertions: "I have seen all events with timestamp ≤ W." When a watermark advances past a window boundary, Flink closes and emits that window.

This project uses processing time (simpler) because:
• React generates timestamps immediately on click
• Network latency from localhost is negligible
• Auto-mode generates synthetic events in real time

In production Flink deployments with mobile clients or slow networks, event-time + watermarks are essential.`,
  },
  {
    title: 'Checkpoints & Exactly-Once',
    icon: '✅',
    color: '#a855f7',
    summary: 'Periodic snapshots of operator state that enable fault-tolerant recovery.',
    detail: `Flink periodically snapshots the state of all operators to durable storage (HDFS, S3). If a machine fails, Flink restores the last checkpoint and replays Kafka offsets from that point — achieving exactly-once processing semantics.

This project's Go processor does NOT implement checkpointing:
• It uses at-least-once semantics (consumer group commits on interval)
• A crash may replay some events from the last committed offset
• Acceptable for a demo; production systems would use Flink for exactness

The Flink cluster is included in docker-compose to show where production Flink jobs would run.`,
  },
];

const comparison = [
  { feature: 'Tumbling Windows', flink: '✅ Native windowing API', go: '✅ time.Ticker + flush' },
  { feature: 'Keyed State', flink: '✅ MapState, ValueState', go: '✅ sessions map[string]*sessionState' },
  { feature: 'Parallelism', flink: '✅ Distributed TaskManagers', go: '⚠️ Single process, goroutines' },
  { feature: 'Exactly-Once', flink: '✅ Checkpointing + 2PC', go: '❌ At-least-once' },
  { feature: 'Watermarks', flink: '✅ Event-time support', go: '❌ Processing time only' },
  { feature: 'Fault Tolerance', flink: '✅ Savepoints + replay', go: '⚠️ Kafka offset replay' },
  { feature: 'SQL Support', flink: '✅ Flink SQL', go: '❌ Custom code only' },
  { feature: 'Deployment', flink: '⚠️ JVM cluster overhead', go: '✅ Single static binary' },
];

export default function FlinkConcepts() {
  const [active, setActive] = useState(null);

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-white">Apache Flink</h1>
        <p className="text-slate-400 mt-2 leading-relaxed">
          The industry-standard framework for stateful stream processing. Even though this
          project implements its windowing logic in Go, understanding Flink concepts reveals
          why those design decisions were made and how a production system would differ.
        </p>
      </div>

      {/* Window visual */}
      <div className="bg-[#0b0d1a] border border-white/8 rounded-2xl p-6">
        <h2 className="text-white font-semibold mb-4">1-Second Tumbling Window Visualised</h2>
        <div className="overflow-x-auto">
          <svg viewBox="0 0 760 120" className="w-full min-w-[600px]">
            {/* Time axis */}
            <line x1="20" y1="90" x2="750" y2="90" stroke="#475569" strokeWidth="1.5" />
            <text x="385" y="115" textAnchor="middle" fill="#64748b" fontSize="11">Time →</text>

            {/* Windows */}
            {[0, 1, 2, 3].map((i) => {
              const colors = ['#7b61ff', '#00f0ff', '#00ff94', '#ffb800'];
              const x = 20 + i * 180;
              return (
                <g key={i}>
                  <rect x={x + 2} y={20} width={174} height={60} rx={6}
                    fill={colors[i] + '20'} stroke={colors[i]} strokeWidth="1.5" strokeDasharray={i === 3 ? '5,3' : '0'} />
                  {/* Events */}
                  {Array.from({ length: Math.floor(Math.random() * 5) + 3 }).map((_, j) => (
                    <circle key={j} cx={x + 15 + j * 22} cy={55} r={5}
                      fill={colors[i]} opacity={0.7} />
                  ))}
                  <text x={x + 87} y={35} textAnchor="middle" fill={colors[i]} fontSize="10">
                    {i < 3 ? `Window ${i + 1}` : 'Window 4…'}
                  </text>
                  {i < 3 && (
                    <>
                      <line x1={x + 176} y1={70} x2={x + 176} y2={95} stroke={colors[i]} strokeWidth="1" />
                      <text x={x + 176} y={109} textAnchor="middle" fill={colors[i]} fontSize="9">{`+${i + 1}s`}</text>
                      {/* Emit arrow */}
                      <text x={x + 87} y={16} textAnchor="middle" fill={colors[i]} fontSize="9">→ emit</text>
                    </>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
        <p className="text-slate-500 text-xs mt-3 text-center mono">
          Events accumulate within each 1-second window → window closes → aggregate emitted to Kafka
        </p>
      </div>

      {/* Concept cards */}
      <div className="space-y-3">
        <h2 className="text-white font-semibold text-lg">Core Concepts</h2>
        {concepts.map((c) => {
          const isOpen = active === c.title;
          return (
            <div
              key={c.title}
              className="bg-[#0b0d1a] border rounded-xl overflow-hidden"
              style={{ borderColor: isOpen ? c.color + '60' : 'rgba(255,255,255,0.08)' }}
            >
              <button
                className="w-full flex items-center gap-4 p-4 text-left"
                onClick={() => setActive(isOpen ? null : c.title)}
              >
                <span className="text-2xl w-8 text-center">{c.icon}</span>
                <div className="flex-1">
                  <div className="text-white font-medium">{c.title}</div>
                  <div className="text-slate-500 text-sm mt-0.5">{c.summary}</div>
                </div>
                <span className="text-slate-600 text-lg">{isOpen ? '−' : '+'}</span>
              </button>
              {isOpen && (
                <div className="px-4 pb-4 border-t border-white/5">
                  <pre className="text-slate-300 text-sm leading-relaxed mt-3 whitespace-pre-wrap font-sans">{c.detail}</pre>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Comparison table */}
      <div>
        <h2 className="text-white font-semibold text-lg mb-4">Flink vs Go Processor — Feature Comparison</h2>
        <div className="bg-[#0b0d1a] border border-white/8 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-white/8">
              <tr>
                <th className="text-left px-4 py-3 text-slate-500 font-medium text-xs uppercase tracking-wide">Feature</th>
                <th className="text-left px-4 py-3 text-purple-400 font-medium text-xs uppercase tracking-wide">Apache Flink</th>
                <th className="text-left px-4 py-3 text-green-400 font-medium text-xs uppercase tracking-wide">Go Processor</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map((row, i) => (
                <tr key={row.feature} className={i % 2 === 0 ? 'bg-white/2' : ''}>
                  <td className="px-4 py-3 text-slate-300 font-medium">{row.feature}</td>
                  <td className="px-4 py-3 text-slate-400 text-xs mono">{row.flink}</td>
                  <td className="px-4 py-3 text-slate-400 text-xs mono">{row.go}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Callout */}
      <div className="bg-purple-500/5 border border-purple-500/20 rounded-xl p-5">
        <div className="flex items-start gap-3">
          <span className="text-2xl">🎯</span>
          <div>
            <div className="text-purple-400 font-semibold text-sm">Why keep Flink in the stack?</div>
            <p className="text-slate-400 text-sm mt-1 leading-relaxed">
              Flink is included in docker-compose to demonstrate the cluster topology (JobManager + TaskManager)
              and provide its web UI on <span className="mono text-white">:8081</span>. In a real system you would
              submit Flink SQL jobs to join streams, detect complex event patterns, or run ML inference with
              exactly-once guarantees — things the Go processor cannot do efficiently.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
