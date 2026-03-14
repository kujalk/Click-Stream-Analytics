import React, { useState } from 'react';

const services = [
  {
    name: 'React Dashboard',
    port: ':3000',
    icon: '⚛️',
    color: '#00f0ff',
    role: 'Frontend UI',
    description:
      'Interactive web app that renders live charts, a 20×20 click heatmap, top-pages bar charts, and a scrolling event log. Users can send synthetic clicks via a playground panel.',
    tech: ['React 18', 'Recharts', 'WebSocket API', 'UUID'],
    sends: 'POST /api/click → Go Producer',
    receives: 'WebSocket frames from WS Bridge',
  },
  {
    name: 'Go Click Producer',
    port: ':8080',
    icon: '📡',
    color: '#00ff94',
    role: 'REST Ingestor',
    description:
      'Lightweight HTTP server that validates incoming click events and writes them to the Kafka raw-clicks topic. Supports single and batch ingestion with input validation and atomic metrics.',
    tech: ['Go 1.21', 'segmentio/kafka-go', 'net/http'],
    sends: 'Kafka → raw-clicks',
    receives: 'POST /api/click, /api/clicks/batch',
  },
  {
    name: 'Apache Kafka',
    port: ':9092',
    icon: '📨',
    color: '#ffb800',
    role: 'Message Broker',
    description:
      'Durable, ordered, partitioned log. Events are partitioned by session_id ensuring all clicks from one session go to the same partition. Runs in KRaft mode — no Zookeeper needed.',
    tech: ['Kafka 3.x', 'KRaft mode', '3 partitions/topic'],
    sends: 'Messages to consumer groups',
    receives: 'Messages from producers',
  },
  {
    name: 'Go Stream Processor',
    port: '(internal)',
    icon: '⚙️',
    color: '#7b61ff',
    role: 'Window Aggregator',
    description:
      'Consumes raw-clicks and applies 1-second tumbling window aggregation in memory. Computes clicks-per-second, heatmap grid, session analytics, and page-transition funnels — mirroring Apache Flink semantics.',
    tech: ['Go 1.21', 'sync.Mutex', 'goroutines', 'tumbling windows'],
    sends: 'click-analytics, click-heatmap, session-analytics topics',
    receives: 'raw-clicks topic',
  },
  {
    name: 'WebSocket Bridge',
    port: ':8085',
    icon: '🔌',
    color: '#ff2d6b',
    role: 'Realtime Relay',
    description:
      'Subscribes to all three analytics Kafka topics and multiplexes their messages over a single WebSocket connection to every connected browser. Sends typed envelopes so the frontend can route messages to the correct chart.',
    tech: ['Go 1.21', 'gorilla/websocket', 'Kafka consumer groups', 'ping/pong keepalive'],
    sends: 'ws:// typed messages to browsers',
    receives: 'click-analytics, click-heatmap, session-analytics',
  },
  {
    name: 'Flink JobManager',
    port: ':8081',
    icon: '🌊',
    color: '#a855f7',
    role: 'Flink Web UI',
    description:
      'Apache Flink cluster is included for its industry-standard monitoring UI and to demonstrate where Flink SQL / DataStream jobs would run in a production system alongside the Go processor.',
    tech: ['Apache Flink 1.18', 'JobManager', 'TaskManager'],
    sends: '—',
    receives: '—',
  },
];

const topics = [
  { name: 'raw-clicks', producer: 'Go Producer', consumer: 'Go Processor', partitions: 3, color: '#00ff94' },
  { name: 'click-analytics', producer: 'Go Processor', consumer: 'WS Bridge', partitions: 3, color: '#00f0ff' },
  { name: 'click-heatmap', producer: 'Go Processor', consumer: 'WS Bridge', partitions: 3, color: '#ffb800' },
  { name: 'session-analytics', producer: 'Go Processor', consumer: 'WS Bridge', partitions: 3, color: '#7b61ff' },
];

export default function Architecture() {
  const [selected, setSelected] = useState(null);

  return (
    <div className="space-y-10">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">System Architecture</h1>
        <p className="text-slate-400 mt-2 leading-relaxed">
          Seven containerised services connected by Kafka topics form a complete real-time
          analytics pipeline. Click any service card to learn more.
        </p>
      </div>

      {/* Pipeline SVG */}
      <div className="bg-[#0b0d1a] border border-white/8 rounded-2xl p-6 overflow-x-auto">
        <svg viewBox="0 0 900 200" className="w-full min-w-[700px]" aria-label="Architecture diagram">
          <defs>
            <marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L8,3 z" fill="#475569" />
            </marker>
          </defs>

          {/* Service boxes */}
          {[
            { x: 10,  y: 60, w: 120, h: 55, label: 'React\nDashboard', sub: ':3000', color: '#00f0ff' },
            { x: 175, y: 60, w: 120, h: 55, label: 'Go\nProducer', sub: ':8080', color: '#00ff94' },
            { x: 340, y: 10, w: 120, h: 55, label: 'Apache\nKafka', sub: ':9092 KRaft', color: '#ffb800' },
            { x: 340, y: 110, w: 120, h: 55, label: 'Flink\nJobManager', sub: ':8081', color: '#a855f7' },
            { x: 510, y: 60, w: 130, h: 55, label: 'Go Stream\nProcessor', sub: 'tumbling windows', color: '#7b61ff' },
            { x: 690, y: 10, w: 120, h: 55, label: 'Apache\nKafka', sub: 'analytics topics', color: '#ffb800' },
            { x: 690, y: 110, w: 120, h: 55, label: 'WS\nBridge', sub: ':8085', color: '#ff2d6b' },
          ].map(({ x, y, w, h, label, sub, color }, i) => (
            <g key={i}>
              <rect x={x} y={y} width={w} height={h} rx={10} fill={color + '18'} stroke={color} strokeWidth="1.5" />
              {label.split('\n').map((line, li) => (
                <text key={li} x={x + w / 2} y={y + 22 + li * 16} textAnchor="middle" fill="white" fontSize="11" fontWeight="600">{line}</text>
              ))}
              <text x={x + w / 2} y={y + h - 9} textAnchor="middle" fill={color} fontSize="9" fontFamily="monospace">{sub}</text>
            </g>
          ))}

          {/* Arrows */}
          <line x1="130" y1="87" x2="170" y2="87" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arr)" />
          <line x1="295" y1="87" x2="335" y2="37" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arr)" />
          <line x1="460" y1="37" x2="505" y2="70" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arr)" />
          <line x1="640" y1="87" x2="685" y2="37" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arr)" />
          {/* Analytics Kafka → WS Bridge */}
          <line x1="750" y1="65" x2="750" y2="110" stroke="#475569" strokeWidth="1.5" markerEnd="url(#arr)" />
          {/* WS back to React */}
          <path d="M 750,165 Q 750,185 400,185 Q 70,185 70,115" stroke="#ff2d6b" strokeWidth="1.5" fill="none" strokeDasharray="5,3" markerEnd="url(#arr)" opacity="0.7" />
          <text x="410" y="183" textAnchor="middle" fill="#ff2d6b" fontSize="9" opacity="0.8">WebSocket</text>
          {/* Label: HTTP */}
          <text x="153" y="80" textAnchor="middle" fill="#94a3b8" fontSize="9">HTTP</text>
          {/* Label: raw-clicks */}
          <text x="320" y="58" textAnchor="middle" fill="#ffb800" fontSize="8">raw-clicks</text>
        </svg>
      </div>

      {/* Service cards */}
      <div>
        <h2 className="text-white font-semibold text-lg mb-4">Services</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((svc) => (
            <button
              key={svc.name}
              onClick={() => setSelected(selected?.name === svc.name ? null : svc)}
              className="text-left bg-[#0b0d1a] border rounded-xl p-5 transition-all hover:border-white/20"
              style={{ borderColor: selected?.name === svc.name ? svc.color : 'rgba(255,255,255,0.08)' }}
            >
              <div className="flex items-center gap-3 mb-2">
                <span className="text-xl">{svc.icon}</span>
                <div>
                  <div className="text-white font-semibold text-sm">{svc.name}</div>
                  <div className="mono text-xs" style={{ color: svc.color }}>{svc.port} · {svc.role}</div>
                </div>
              </div>

              {selected?.name === svc.name && (
                <div className="mt-3 space-y-3 border-t border-white/8 pt-3">
                  <p className="text-slate-400 text-sm leading-relaxed">{svc.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {svc.tech.map((t) => (
                      <span key={t} className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 text-slate-400 border border-white/10 mono">{t}</span>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 gap-1 text-xs">
                    <div className="flex gap-2"><span className="text-slate-600 w-16 flex-shrink-0">Sends →</span><span className="text-slate-300 mono">{svc.sends}</span></div>
                    <div className="flex gap-2"><span className="text-slate-600 w-16 flex-shrink-0">← Receives</span><span className="text-slate-300 mono">{svc.receives}</span></div>
                  </div>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Kafka topics table */}
      <div>
        <h2 className="text-white font-semibold text-lg mb-4">Kafka Topics</h2>
        <div className="bg-[#0b0d1a] border border-white/8 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-white/8">
              <tr>
                {['Topic', 'Producer', 'Consumer', 'Partitions'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-slate-500 font-medium text-xs uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {topics.map((t, i) => (
                <tr key={t.name} className={i % 2 === 0 ? 'bg-white/2' : ''}>
                  <td className="px-4 py-3 mono font-semibold" style={{ color: t.color }}>{t.name}</td>
                  <td className="px-4 py-3 text-slate-300">{t.producer}</td>
                  <td className="px-4 py-3 text-slate-300">{t.consumer}</td>
                  <td className="px-4 py-3 text-slate-400">{t.partitions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
