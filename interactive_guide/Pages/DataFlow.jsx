import React, { useState } from 'react';

const steps = [
  {
    id: 1,
    actor: 'User / Auto-Mode',
    action: 'Click event triggered',
    detail:
      'A user clicks a button in the React playground (or auto-mode generates 1-5 synthetic clicks every 200 ms). The frontend captures X/Y coordinates, viewport size, page path, element name, and assigns a UUID event_id.',
    color: '#00f0ff',
    icon: '🖱️',
    payload: `{ "event_id": "abc-123", "session_id": "sess-42",\n  "page": "/home", "element": "button-cta",\n  "x": 450, "y": 320, "viewport_w": 1920, "viewport_h": 1080 }`,
  },
  {
    id: 2,
    actor: 'React Dashboard',
    action: 'POST /api/click',
    detail:
      'The dashboard fires an HTTP POST to the Go Producer at localhost:8080/api/click. For batches it calls /api/clicks/batch. The body is a JSON ClickEvent object.',
    color: '#00f0ff',
    icon: '⚛️',
    payload: `HTTP POST http://localhost:8080/api/click\nContent-Type: application/json`,
  },
  {
    id: 3,
    actor: 'Go Producer',
    action: 'Validate & produce to Kafka',
    detail:
      'The producer validates required fields (event_id, session_id, page), enforces a 64 KB body limit, stamps a timestamp if missing, then writes a Kafka message using session_id as the partition key — ensuring all clicks from one session land on the same partition.',
    color: '#00ff94',
    icon: '📡',
    payload: `kafka.Message{\n  Key:   []byte("sess-42"),   // partition by session\n  Value: <json payload>,\n  Topic: "raw-clicks"\n}`,
  },
  {
    id: 4,
    actor: 'Apache Kafka',
    action: 'Append to raw-clicks partition',
    detail:
      'Kafka appends the message to the appropriate partition of the raw-clicks topic. With 3 partitions, up to 3 consumers can process in parallel. The offset is durably stored — messages can be replayed from any point.',
    color: '#ffb800',
    icon: '📨',
    payload: `Partition: hash("sess-42") % 3  → partition 1\nOffset: 10041\nRetention: 7 days (default)`,
  },
  {
    id: 5,
    actor: 'Go Stream Processor',
    action: 'Consume & accumulate in window',
    detail:
      'The processor consumer group reads from raw-clicks. Each event is added to the in-memory WindowState under a sync.Mutex. Per-session state (click count, pages, transitions) and a 20×20 heatmap grid are updated atomically.',
    color: '#7b61ff',
    icon: '⚙️',
    payload: `WindowState.AddClick(event)\n→ sessions["sess-42"].clicks++\n→ heatmapGrid["8:11"]++  // row:col`,
  },
  {
    id: 6,
    actor: 'Go Stream Processor',
    action: '1-second tumbling window flush',
    detail:
      'Every second a goroutine ticker calls FlushAndReset(), swapping the current window for a fresh one. It computes three analytics outputs and publishes them to separate Kafka topics in parallel.',
    color: '#7b61ff',
    icon: '⏱️',
    payload: `→ click-analytics   (ClicksPerSecond, top pages/elements)\n→ click-heatmap     (HeatmapBatch, 20x20 grid cells)\n→ session-analytics (SessionAnalytics per session)`,
  },
  {
    id: 7,
    actor: 'WebSocket Bridge',
    action: 'Fan-out to all browsers',
    detail:
      'Three goroutines in the WS Bridge each consume one analytics topic and broadcast typed envelopes to every connected browser via WebSocket. Dead connections are detected by ping/pong; slow clients have a 10 s write deadline.',
    color: '#ff2d6b',
    icon: '🔌',
    payload: `{ "type": "clicks_per_second",\n  "data": { "total_clicks": 42, ... },\n  "timestamp": 1710000001000 }`,
  },
  {
    id: 8,
    actor: 'React Dashboard',
    action: 'Update visualizations',
    detail:
      'The onmessage handler routes by type: clicks_per_second updates the area chart and bar charts; heatmap updates the 20×20 cell grid with intensity-based glow; session updates the session counter. State updates trigger React re-renders.',
    color: '#00f0ff',
    icon: '📊',
    payload: `switch (msg.type) {\n  case "clicks_per_second": setCpsData(...); break;\n  case "heatmap":           setHeatmapCells(...); break;\n  case "session":           setSessions(...); break;\n}`,
  },
];

export default function DataFlow() {
  const [activeStep, setActiveStep] = useState(null);

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-white">Data Flow & Sequence</h1>
        <p className="text-slate-400 mt-2 leading-relaxed">
          Follow a single click event from the moment the user's finger lifts to the instant the
          heatmap cell glows brighter. Click any step for full detail and example payloads.
        </p>
      </div>

      {/* Sequence diagram */}
      <div className="bg-[#0b0d1a] border border-white/8 rounded-2xl p-6 overflow-x-auto">
        <svg viewBox="0 0 860 300" className="w-full min-w-[700px]" aria-label="Sequence diagram">
          <defs>
            <marker id="sarr" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto">
              <path d="M0,0 L0,6 L7,3 z" fill="#64748b" />
            </marker>
            <marker id="sarr-r" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto">
              <path d="M0,0 L0,6 L7,3 z" fill="#ff2d6b" />
            </marker>
          </defs>

          {/* Lifelines */}
          {[
            { x: 70,  label: 'Browser', color: '#00f0ff' },
            { x: 210, label: 'Go Producer', color: '#00ff94' },
            { x: 360, label: 'Kafka', color: '#ffb800' },
            { x: 510, label: 'Go Processor', color: '#7b61ff' },
            { x: 660, label: 'WS Bridge', color: '#ff2d6b' },
            { x: 800, label: 'Browser', color: '#00f0ff' },
          ].map(({ x, label, color }) => (
            <g key={x}>
              <rect x={x - 50} y={5} width={100} height={28} rx={5} fill={color + '20'} stroke={color} strokeWidth="1" />
              <text x={x} y={23} textAnchor="middle" fill={color} fontSize="10" fontWeight="600">{label}</text>
              <line x1={x} y1={33} x2={x} y2={295} stroke={color} strokeWidth="1" strokeDasharray="4,4" opacity="0.3" />
            </g>
          ))}

          {/* Sequence arrows */}
          {[
            { y: 60,  x1: 70,  x2: 210, label: 'POST /api/click',         color: '#64748b' },
            { y: 90,  x1: 210, x2: 360, label: '→ raw-clicks (keyed)',     color: '#ffb800' },
            { y: 120, x1: 360, x2: 510, label: 'consumer read',            color: '#64748b' },
            { y: 150, x1: 510, x2: 510, label: 'accumulate in window',     color: '#7b61ff', selfLoop: true },
            { y: 195, x1: 510, x2: 360, label: '→ click-analytics',        color: '#7b61ff', reverse: true },
            { y: 220, x1: 510, x2: 360, label: '→ click-heatmap',          color: '#7b61ff', reverse: true },
            { y: 245, x1: 510, x2: 360, label: '→ session-analytics',      color: '#7b61ff', reverse: true },
            { y: 265, x1: 660, x2: 360, label: 'consume analytics topics', color: '#ff2d6b', reverse: true },
            { y: 285, x1: 800, x2: 660, label: '← ws envelope',            color: '#ff2d6b', reverse: true },
          ].map(({ y, x1, x2, label, color, reverse, selfLoop }, i) => {
            if (selfLoop) {
              return (
                <g key={i}>
                  <path d={`M${x1},${y} C${x1 + 40},${y} ${x1 + 40},${y + 25} ${x1},${y + 25}`}
                    stroke={color} strokeWidth="1.5" fill="none" markerEnd="url(#sarr)" />
                  <text x={x1 + 45} y={y + 14} fill={color} fontSize="9" fontFamily="monospace">{label}</text>
                </g>
              );
            }
            const [lx, rx] = reverse ? [x2, x1] : [x1, x2];
            return (
              <g key={i}>
                <line x1={lx} y1={y} x2={rx} y2={y} stroke={color} strokeWidth="1.5" markerEnd={`url(#${reverse ? 'sarr' : 'sarr'})`} />
                <text x={(lx + rx) / 2} y={y - 5} textAnchor="middle" fill={color} fontSize="9" fontFamily="monospace">{label}</text>
              </g>
            );
          })}

          {/* 1-second ticker annotation */}
          <rect x="466" y="162" width="88" height="18" rx="4" fill="#7b61ff20" stroke="#7b61ff50" strokeWidth="1" />
          <text x="510" y="175" textAnchor="middle" fill="#7b61ff" fontSize="9">⏱ every 1 second</text>
        </svg>
      </div>

      {/* Step list */}
      <div className="space-y-3">
        <h2 className="text-white font-semibold text-lg">Step-by-Step Breakdown</h2>
        {steps.map((step) => {
          const isOpen = activeStep === step.id;
          return (
            <div
              key={step.id}
              className="bg-[#0b0d1a] border rounded-xl overflow-hidden transition-all"
              style={{ borderColor: isOpen ? step.color + '60' : 'rgba(255,255,255,0.08)' }}
            >
              <button
                className="w-full flex items-center gap-4 p-4 text-left"
                onClick={() => setActiveStep(isOpen ? null : step.id)}
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold mono flex-shrink-0"
                  style={{ backgroundColor: step.color + '20', color: step.color, border: `1px solid ${step.color}40` }}
                >
                  {step.id}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{step.icon}</span>
                    <span className="text-white font-medium text-sm">{step.action}</span>
                  </div>
                  <div className="text-slate-500 text-xs mono mt-0.5">{step.actor}</div>
                </div>
                <span className="text-slate-600 text-lg">{isOpen ? '−' : '+'}</span>
              </button>

              {isOpen && (
                <div className="px-4 pb-4 space-y-3 border-t border-white/5">
                  <p className="text-slate-400 text-sm leading-relaxed mt-3">{step.detail}</p>
                  <div className="bg-black/40 rounded-lg p-3 border border-white/5">
                    <div className="text-slate-600 text-[10px] mono mb-1 uppercase tracking-wide">Example payload</div>
                    <pre className="text-green-400 text-xs mono leading-relaxed whitespace-pre-wrap">{step.payload}</pre>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Latency note */}
      <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-xl p-5">
        <div className="flex items-start gap-3">
          <span className="text-2xl">⚡</span>
          <div>
            <div className="text-cyan-400 font-semibold text-sm">End-to-end latency</div>
            <p className="text-slate-400 text-sm mt-1 leading-relaxed">
              A click event typically appears on the dashboard within <span className="text-white mono">1–2 seconds</span>.
              The dominant delay is the 1-second window boundary: events accumulate for up to
              1 s, are then computed and published to Kafka (≈ 50 ms), consumed by the WS
              Bridge (≈ 50 ms), and rendered by React (≈ 16 ms for the next frame).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
