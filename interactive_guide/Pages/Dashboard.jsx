import React, { useState } from 'react';

const panels = [
  {
    title: 'KPI Strip',
    icon: '📊',
    color: '#00f0ff',
    description:
      'Four metric cards at the top: Current CPS (clicks per second), Total Clicks (cumulative), Active Sessions (unique session IDs in the last window), and Unique Pages. Each updates every time a clicks_per_second WebSocket message arrives.',
    wsType: 'clicks_per_second',
    stateKeys: ['currentCPS', 'totalClicks', 'sessions', 'topPages'],
  },
  {
    title: 'Area Chart — CPS History',
    icon: '📈',
    color: '#7b61ff',
    description:
      'A 60-second rolling window area chart rendered with Recharts. Each WebSocket message appends a new data point and trims the array to 60 entries. The gradient fill makes spikes visually prominent.',
    wsType: 'clicks_per_second',
    stateKeys: ['cpsData'],
  },
  {
    title: 'Top Pages & Elements',
    icon: '🏆',
    color: '#00ff94',
    description:
      'Horizontal bar charts showing the top 8 pages and top 8 elements by click count within the latest 1-second window. The data comes from the top_pages and top_elements arrays in the clicks_per_second message.',
    wsType: 'clicks_per_second',
    stateKeys: ['topPages', 'topElements'],
  },
  {
    title: 'Click Heatmap',
    icon: '🌡️',
    color: '#ffb800',
    description:
      'A 20×20 CSS grid that visualises where users click on the page. Each GridCell from the heatmap Kafka topic maps to a cell; its background is a neon color at opacity proportional to intensity / maxIntensity. Cells accumulate across windows.',
    wsType: 'heatmap',
    stateKeys: ['heatmapCells'],
  },
  {
    title: 'Session Panel',
    icon: '👤',
    color: '#ff2d6b',
    description:
      'Shows the count of active sessions and highlights anomalous sessions (is_anomalous: true from the processor\'s velocity check). Session analytics messages arrive keyed by session_id so the dashboard merges them into a sessions map.',
    wsType: 'session',
    stateKeys: ['sessions'],
  },
  {
    title: 'Live Event Log',
    icon: '📜',
    color: '#a855f7',
    description:
      'A scrolling log of the last 50 raw click events sent to the producer. Each row shows timestamp, page, element, and X/Y coordinates. Older entries fade out with decreasing opacity — achieved by mapping index to opacity.',
    wsType: '(local state)',
    stateKeys: ['clickLog'],
  },
];

const wsMessageTypes = [
  {
    type: 'clicks_per_second',
    color: '#00f0ff',
    fields: [
      { name: 'window_start / window_end', desc: 'Unix ms timestamps bounding this 1-second window' },
      { name: 'total_clicks', desc: 'Number of events in this window' },
      { name: 'by_page / by_element', desc: 'Full map of click counts per page/element' },
      { name: 'top_pages / top_elements', desc: 'Top 10 ranked items as [{name, count}] arrays' },
      { name: 'active_sessions', desc: 'Number of distinct sessions in this window' },
      { name: 'spike_detected', desc: 'true if this window is 3× the previous window' },
    ],
  },
  {
    type: 'heatmap',
    color: '#ffb800',
    fields: [
      { name: 'window_start', desc: 'Unix ms timestamp' },
      { name: 'grid_cells', desc: 'Array of {row, col, intensity} for cells with > 0 clicks' },
      { name: 'max_intensity', desc: 'Highest intensity value — used to normalise cell opacity' },
      { name: 'points', desc: 'Raw HeatmapPoint array with normalised norm_x, norm_y coords' },
    ],
  },
  {
    type: 'session',
    color: '#ff2d6b',
    fields: [
      { name: 'session_id / user_id', desc: 'Identity fields' },
      { name: 'click_count / unique_pages', desc: 'Aggregates for this session across all windows' },
      { name: 'pages_visited', desc: 'Ordered array of page paths visited' },
      { name: 'page_transitions', desc: 'Array of {from, to, count} funnel edges' },
      { name: 'click_velocity', desc: 'Clicks per second averaged over session duration' },
      { name: 'is_anomalous', desc: 'true if velocity > 50 clicks/sec' },
    ],
  },
];

export default function Dashboard() {
  const [activePanel, setActivePanel] = useState(null);
  const [activeMsgType, setActiveMsgType] = useState('clicks_per_second');

  const msgData = wsMessageTypes.find((m) => m.type === activeMsgType);

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-white">React Dashboard</h1>
        <p className="text-slate-400 mt-2 leading-relaxed">
          The live dashboard uses a single WebSocket connection that receives three types
          of analytics messages and routes them to six visualisation panels.
        </p>
      </div>

      {/* WebSocket connection flow */}
      <div className="bg-[#0b0d1a] border border-white/8 rounded-2xl p-6">
        <h2 className="text-white font-semibold mb-4">WebSocket Connection State Machine</h2>
        <div className="overflow-x-auto">
          <svg viewBox="0 0 700 100" className="w-full min-w-[500px]">
            <defs>
              <marker id="darr" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#64748b" />
              </marker>
            </defs>
            {[
              { x: 10,  label: 'connecting', color: '#ffb800' },
              { x: 185, label: 'open', color: '#00ff94' },
              { x: 360, label: 'message', color: '#00f0ff' },
              { x: 535, label: 'closed', color: '#ff2d6b' },
            ].map(({ x, label, color }) => (
              <g key={x}>
                <rect x={x} y={30} width={130} height={40} rx={8} fill={color + '20'} stroke={color} strokeWidth="1.5" />
                <text x={x + 65} y={55} textAnchor="middle" fill={color} fontSize="11" fontFamily="monospace">{label}</text>
              </g>
            ))}
            {/* Arrows */}
            {[[140, 180], [315, 355], [490, 530]].map(([x1, x2], i) => (
              <line key={i} x1={x1} y1={50} x2={x2} y2={50} stroke="#475569" strokeWidth="1.5" markerEnd="url(#darr)" />
            ))}
            {/* Reconnect arc */}
            <path d="M 600,70 Q 640,90 640,95 Q 640,100 330,100 Q 20,100 20,70"
              stroke="#ffb800" strokeWidth="1.5" fill="none" strokeDasharray="5,3" markerEnd="url(#darr)" opacity="0.6" />
            <text x="330" y="100" textAnchor="middle" fill="#ffb800" fontSize="9" opacity="0.8">auto-reconnect after 2s</text>
            {/* Labels */}
            <text x="160" y="42" textAnchor="middle" fill="#64748b" fontSize="9">onopen</text>
            <text x="335" y="42" textAnchor="middle" fill="#64748b" fontSize="9">onmessage</text>
            <text x="510" y="42" textAnchor="middle" fill="#64748b" fontSize="9">onclose</text>
          </svg>
        </div>
      </div>

      {/* Dashboard panels */}
      <div>
        <h2 className="text-white font-semibold text-lg mb-4">Dashboard Panels</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {panels.map((panel) => {
            const isOpen = activePanel === panel.title;
            return (
              <button
                key={panel.title}
                onClick={() => setActivePanel(isOpen ? null : panel.title)}
                className="text-left bg-[#0b0d1a] border rounded-xl p-5 transition-all hover:border-white/20"
                style={{ borderColor: isOpen ? panel.color + '60' : 'rgba(255,255,255,0.08)' }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xl">{panel.icon}</span>
                  <div>
                    <div className="text-white font-semibold text-sm">{panel.title}</div>
                    <div className="mono text-xs" style={{ color: panel.color }}>type: {panel.wsType}</div>
                  </div>
                </div>
                {isOpen && (
                  <div className="mt-3 pt-3 border-t border-white/8 space-y-2">
                    <p className="text-slate-400 text-sm leading-relaxed">{panel.description}</p>
                    <div className="flex flex-wrap gap-1">
                      {panel.stateKeys.map((k) => (
                        <span key={k} className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-400 mono border border-white/8">{k}</span>
                      ))}
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Message schema explorer */}
      <div>
        <h2 className="text-white font-semibold text-lg mb-4">WebSocket Message Schema</h2>
        <div className="flex gap-2 mb-4">
          {wsMessageTypes.map((m) => (
            <button
              key={m.type}
              onClick={() => setActiveMsgType(m.type)}
              className="px-3 py-1.5 rounded-lg text-sm mono transition-colors"
              style={{
                backgroundColor: activeMsgType === m.type ? m.color + '20' : 'rgba(255,255,255,0.04)',
                color: activeMsgType === m.type ? m.color : '#94a3b8',
                border: `1px solid ${activeMsgType === m.type ? m.color + '60' : 'rgba(255,255,255,0.08)'}`,
              }}
            >
              {m.type}
            </button>
          ))}
        </div>

        <div className="bg-[#0b0d1a] border border-white/8 rounded-xl overflow-hidden">
          {/* Envelope wrapper */}
          <div className="p-4 border-b border-white/5 mono text-xs" style={{ color: msgData.color }}>
            {'{ "type": "'}
            <span className="text-white">{activeMsgType}</span>
            {'", "data": { ... }, "timestamp": 1710000000000 }'}
          </div>
          <table className="w-full text-sm">
            <thead className="border-b border-white/8">
              <tr>
                <th className="text-left px-4 py-3 text-slate-500 font-medium text-xs uppercase tracking-wide">Field</th>
                <th className="text-left px-4 py-3 text-slate-500 font-medium text-xs uppercase tracking-wide">Description</th>
              </tr>
            </thead>
            <tbody>
              {msgData.fields.map((f, i) => (
                <tr key={f.name} className={i % 2 === 0 ? 'bg-white/2' : ''}>
                  <td className="px-4 py-3 mono text-xs" style={{ color: msgData.color }}>{f.name}</td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{f.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Heatmap algorithm */}
      <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-5">
        <div className="flex items-start gap-3">
          <span className="text-2xl">🌡️</span>
          <div>
            <div className="text-amber-400 font-semibold text-sm">How the heatmap is computed</div>
            <p className="text-slate-400 text-sm mt-1 leading-relaxed">
              Click coordinates (X, Y) are normalised to the viewport: <span className="mono text-white">row = Y / viewport_h × 20</span>,
              <span className="mono text-white"> col = X / viewport_w × 20</span>. This maps any screen resolution to a
              20×20 grid. The processor accumulates counts in a <span className="mono text-white">map[string]int</span> keyed by
              <span className="mono text-white"> "row:col"</span>. On flush, each cell's intensity is sent alongside the
              window's <span className="mono text-white">max_intensity</span>. The React dashboard uses
              <span className="mono text-white"> intensity / max_intensity</span> as the cell's opacity — hotter cells glow brighter.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
