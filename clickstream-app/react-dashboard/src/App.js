import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { v4 as uuidv4 } from 'uuid';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';
const WS_URL = process.env.REACT_APP_WS_URL || 'ws://localhost:8085/ws';

// Generate session/user IDs
const SESSION_ID = uuidv4();
const USER_ID = `user-${Math.random().toString(36).slice(2, 8)}`;

// Demo pages & elements for the click playground
const DEMO_PAGES = ['/home', '/products', '/pricing', '/about', '/docs', '/blog', '/contact'];
const DEMO_ELEMENTS = ['button-cta', 'nav-link', 'card', 'hero-image', 'footer-link', 'sidebar-item', 'search-box', 'dropdown-menu', 'modal-open', 'tab-switch'];

const NEON_COLORS = ['#00f0ff', '#ff2d6b', '#7b61ff', '#00ff94', '#ffb800', '#ff6b35'];

function App() {
  const [cpsData, setCpsData] = useState([]);
  const [topPages, setTopPages] = useState([]);
  const [topElements, setTopElements] = useState([]);
  const [heatmapCells, setHeatmapCells] = useState([]);
  const [sessions, setSessions] = useState({});
  const [totalClicks, setTotalClicks] = useState(0);
  const [currentCPS, setCurrentCPS] = useState(0);
  const [wsStatus, setWsStatus] = useState('connecting');
  const [clickLog, setClickLog] = useState([]);
  const [autoMode, setAutoMode] = useState(false);
  const wsRef = useRef(null);
  const autoIntervalRef = useRef(null);

  // Send a click event to the Go producer API
  const sendClick = useCallback(async (page, element, x, y) => {
    const event = {
      event_id: uuidv4(),
      session_id: SESSION_ID,
      user_id: USER_ID,
      page: page || DEMO_PAGES[Math.floor(Math.random() * DEMO_PAGES.length)],
      element: element || DEMO_ELEMENTS[Math.floor(Math.random() * DEMO_ELEMENTS.length)],
      x: x || Math.random() * 1920,
      y: y || Math.random() * 1080,
      viewport_w: 1920,
      viewport_h: 1080,
      timestamp: Date.now(),
    };

    try {
      await fetch(`${API_URL}/api/click`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
      });
      setClickLog(prev => [{ ...event, time: new Date().toLocaleTimeString() }, ...prev].slice(0, 50));
    } catch (err) {
      console.error('Click send failed:', err);
    }
  }, []);

  // WebSocket connection to analytics bridge
  useEffect(() => {
    let reconnectTimeout;
    const connect = () => {
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        setWsStatus('connected');
        console.log('WS connected');
      };

      ws.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data);
          const data = typeof msg.data === 'string' ? JSON.parse(msg.data) : msg.data;

          switch (msg.type) {
            case 'clicks_per_second':
              setCurrentCPS(data.total_clicks || 0);
              setTotalClicks(prev => prev + (data.total_clicks || 0));
              setCpsData(prev => {
                const next = [...prev, {
                  time: new Date(data.window_end).toLocaleTimeString(),
                  clicks: data.total_clicks || 0,
                }];
                return next.slice(-60); // keep last 60 seconds
              });
              if (data.top_pages) setTopPages(data.top_pages.slice(0, 8));
              if (data.top_elements) setTopElements(data.top_elements.slice(0, 8));
              break;

            case 'heatmap':
              if (data.grid_cells) {
                setHeatmapCells(prev => {
                  const map = {};
                  prev.forEach(c => { map[`${c.row}:${c.col}`] = c.intensity; });
                  data.grid_cells.forEach(c => {
                    const key = `${c.row}:${c.col}`;
                    map[key] = (map[key] || 0) + c.intensity;
                  });
                  return Object.entries(map).map(([key, intensity]) => {
                    const [row, col] = key.split(':').map(Number);
                    return { row, col, intensity };
                  });
                });
              }
              break;

            case 'session':
              setSessions(prev => ({
                ...prev,
                [data.session_id]: data,
              }));
              break;

            default:
              break;
          }
        } catch (err) {
          console.error('WS parse error:', err);
        }
      };

      ws.onclose = () => {
        setWsStatus('disconnected');
        reconnectTimeout = setTimeout(connect, 2000);
      };

      ws.onerror = () => {
        ws.close();
      };
    };

    connect();
    return () => {
      if (wsRef.current) wsRef.current.close();
      clearTimeout(reconnectTimeout);
    };
  }, []);

  // Auto-click mode
  useEffect(() => {
    if (autoMode) {
      autoIntervalRef.current = setInterval(() => {
        const batchSize = Math.floor(Math.random() * 5) + 1;
        for (let i = 0; i < batchSize; i++) {
          sendClick();
        }
      }, 200);
    } else {
      clearInterval(autoIntervalRef.current);
    }
    return () => clearInterval(autoIntervalRef.current);
  }, [autoMode, sendClick]);

  const maxHeat = Math.max(...heatmapCells.map(c => c.intensity), 1);

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <div className="logo-mark" />
          <div>
            <h1 className="logo-text">CLICKSTREAM</h1>
            <p className="logo-sub">Real-time Analytics Pipeline</p>
          </div>
        </div>
        <div className="header-right">
          <div className="arch-badges">
            <span className="badge kafka">Kafka</span>
            <span className="badge-arrow">→</span>
            <span className="badge flink">Go Processor</span>
            <span className="badge-arrow">→</span>
            <span className="badge react">React</span>
          </div>
          <div className={`ws-indicator ${wsStatus}`}>
            <span className="ws-dot" />
            {wsStatus}
          </div>
        </div>
      </header>

      {/* KPI Strip */}
      <div className="kpi-strip">
        <KPICard label="Clicks/sec" value={currentCPS} color="#00f0ff" />
        <KPICard label="Total Clicks" value={totalClicks} color="#ff2d6b" />
        <KPICard label="Active Sessions" value={Object.keys(sessions).length} color="#7b61ff" />
        <KPICard label="Unique Pages" value={topPages.length} color="#00ff94" />
      </div>

      {/* Main Grid */}
      <div className="dashboard-grid">
        {/* Clicks Per Second Chart */}
        <div className="panel panel-wide">
          <div className="panel-header">
            <h2>Clicks Per Second</h2>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className="panel-badge" style={{ background: 'rgba(255,184,0,0.15)', color: '#ffb800', border: '1px solid rgba(255,184,0,0.3)', fontSize: 11 }}>1s tumbling window</span>
              <span className="panel-badge live">LIVE</span>
            </div>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={cpsData}>
                <defs>
                  <linearGradient id="cpsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00f0ff" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#00f0ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="time" stroke="#555" tick={{ fontSize: 10 }} />
                <YAxis stroke="#555" tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ background: '#1a1a2e', border: '1px solid #333', borderRadius: 8 }}
                  labelStyle={{ color: '#888' }}
                />
                <Area type="monotone" dataKey="clicks" stroke="#00f0ff" fill="url(#cpsGradient)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Pages */}
        <div className="panel">
          <div className="panel-header">
            <h2>Top Pages</h2>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={topPages} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis type="number" stroke="#555" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" width={100} stroke="#555" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #333', borderRadius: 8 }} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {topPages.map((_, i) => (
                    <Cell key={i} fill={NEON_COLORS[i % NEON_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Elements */}
        <div className="panel">
          <div className="panel-header">
            <h2>Top Elements</h2>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={topElements} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis type="number" stroke="#555" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" width={110} stroke="#555" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #333', borderRadius: 8 }} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {topElements.map((_, i) => (
                    <Cell key={i} fill={NEON_COLORS[(i + 2) % NEON_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Heatmap */}
        <div className="panel panel-wide">
          <div className="panel-header">
            <h2>Click Heatmap</h2>
            <span className="panel-badge">20×20 Grid</span>
          </div>
          <div className="heatmap-container">
            <div className="heatmap-grid">
              {Array.from({ length: 20 }, (_, row) =>
                Array.from({ length: 20 }, (_, col) => {
                  const cell = heatmapCells.find(c => c.row === row && c.col === col);
                  const intensity = cell ? cell.intensity / maxHeat : 0;
                  return (
                    <div
                      key={`${row}-${col}`}
                      className="heatmap-cell"
                      style={{
                        backgroundColor: intensity > 0
                          ? `rgba(255, 45, 107, ${Math.min(intensity * 0.9 + 0.1, 1)})`
                          : 'rgba(255,255,255,0.02)',
                        boxShadow: intensity > 0.5 ? `0 0 ${intensity * 12}px rgba(255,45,107,${intensity * 0.5})` : 'none',
                      }}
                      title={`[${row},${col}] clicks: ${cell?.intensity || 0}`}
                    />
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Tumbling Window Explainer */}
        <TumblingWindowExplainer currentCPS={currentCPS} cpsData={cpsData} />

        {/* Click Playground */}
        <div className="panel panel-full">
          <div className="panel-header">
            <h2>Click Playground</h2>
            <div className="playground-controls">
              <button
                className={`auto-btn ${autoMode ? 'active' : ''}`}
                onClick={() => setAutoMode(!autoMode)}
              >
                {autoMode ? '⏸ Stop Auto-Click' : '▶ Start Auto-Click'}
              </button>
            </div>
          </div>
          <div className="playground">
            <p className="playground-hint">Click the buttons below to generate streaming events through Kafka → Go Processor → Dashboard</p>
            <div className="playground-grid">
              {DEMO_PAGES.map(page => (
                <div key={page} className="playground-page">
                  <h3>{page}</h3>
                  <div className="element-buttons">
                    {DEMO_ELEMENTS.slice(0, 4).map(el => (
                      <button
                        key={el}
                        className="click-btn"
                        onClick={(e) => {
                          const rect = e.target.getBoundingClientRect();
                          sendClick(page, el, rect.x + rect.width / 2, rect.y + rect.height / 2);
                        }}
                      >
                        {el}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Live Event Log */}
        <div className="panel panel-full">
          <div className="panel-header">
            <h2>Live Event Stream</h2>
            <span className="panel-badge">{clickLog.length} events</span>
          </div>
          <div className="event-log">
            {clickLog.length === 0 ? (
              <p className="empty-state">No events yet. Click some buttons above or enable auto-click!</p>
            ) : (
              clickLog.map((evt, i) => (
                <div key={evt.event_id} className="log-entry" style={{ opacity: Math.max(1 - i * 0.015, 0.3) }}>
                  <span className="log-time">{evt.time}</span>
                  <span className="log-page">{evt.page}</span>
                  <span className="log-element">{evt.element}</span>
                  <span className="log-coords">({Math.round(evt.x)}, {Math.round(evt.y)})</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="footer">
        <span>Kafka + Go + Flink + React</span>
        <span>Session: {SESSION_ID.slice(0, 8)}…</span>
      </footer>
    </div>
  );
}

function TumblingWindowExplainer({ currentCPS, cpsData }) {
  const last5 = cpsData.slice(-5);

  return (
    <div className="panel panel-full">
      <div className="panel-header">
        <h2>How Tumbling Windows Work</h2>
        <span className="panel-badge" style={{ background: 'rgba(123,97,255,0.15)', color: '#7b61ff', border: '1px solid rgba(123,97,255,0.3)' }}>1-second window</span>
      </div>
      <div style={{ padding: '16px 20px' }}>
        {/* Visual timeline */}
        <div style={{ marginBottom: 16 }}>
          <p style={{ color: '#888', fontSize: 13, marginBottom: 12 }}>
            Time is divided into <strong style={{ color: '#00f0ff' }}>fixed, non-overlapping 1-second buckets</strong>. Every click that arrives during a bucket is counted together. When the bucket closes, the total is emitted as one analytics message to Kafka.
          </p>
          <div style={{ display: 'flex', gap: 4, alignItems: 'stretch', overflowX: 'auto', paddingBottom: 8 }}>
            {last5.length > 0 ? last5.map((w, i) => (
              <div key={i} style={{ flex: 1, minWidth: 80, background: 'rgba(0,240,255,0.07)', border: '1px solid rgba(0,240,255,0.2)', borderRadius: 8, padding: '10px 8px', textAlign: 'center' }}>
                <div style={{ fontSize: 10, color: '#555', marginBottom: 4 }}>window</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: w.clicks > 0 ? '#00f0ff' : '#333', lineHeight: 1 }}>{w.clicks}</div>
                <div style={{ fontSize: 10, color: '#555', marginTop: 4 }}>clicks</div>
                <div style={{ fontSize: 9, color: '#444', marginTop: 6 }}>{w.time}</div>
              </div>
            )) : (
              [0,1,2,3,4].map(i => (
                <div key={i} style={{ flex: 1, minWidth: 80, background: 'rgba(255,255,255,0.03)', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: 8, padding: '10px 8px', textAlign: 'center' }}>
                  <div style={{ fontSize: 10, color: '#444', marginBottom: 4 }}>window {i+1}</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: '#333', lineHeight: 1 }}>—</div>
                  <div style={{ fontSize: 10, color: '#444', marginTop: 4 }}>waiting…</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Explanation boxes */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginTop: 8 }}>
          <div style={{ background: 'rgba(255,45,107,0.08)', border: '1px solid rgba(255,45,107,0.2)', borderRadius: 8, padding: 14 }}>
            <div style={{ color: '#ff2d6b', fontWeight: 600, marginBottom: 6, fontSize: 13 }}>Why do slow clicks show 1 each?</div>
            <p style={{ color: '#888', fontSize: 12, lineHeight: 1.6, margin: 0 }}>
              If you click 3 times with <strong style={{ color: '#ccc' }}>1–2 second gaps</strong>, each click lands in a different window bucket. Window 1 = 1 click, Window 2 = 1 click, Window 3 = 1 click. That's correct — use <strong style={{ color: '#ccc' }}>Auto-Click</strong> below to generate many clicks per second.
            </p>
          </div>
          <div style={{ background: 'rgba(0,255,148,0.08)', border: '1px solid rgba(0,255,148,0.2)', borderRadius: 8, padding: 14 }}>
            <div style={{ color: '#00ff94', fontWeight: 600, marginBottom: 6, fontSize: 13 }}>Why tumbling (not sliding)?</div>
            <p style={{ color: '#888', fontSize: 12, lineHeight: 1.6, margin: 0 }}>
              Tumbling windows never overlap — each event belongs to exactly one bucket. Sliding windows would count the same event multiple times. For throughput metrics like CPS, tumbling windows give <strong style={{ color: '#ccc' }}>accurate, non-duplicated counts</strong>.
            </p>
          </div>
          <div style={{ background: 'rgba(255,184,0,0.08)', border: '1px solid rgba(255,184,0,0.2)', borderRadius: 8, padding: 14 }}>
            <div style={{ color: '#ffb800', fontWeight: 600, marginBottom: 6, fontSize: 13 }}>What happens at flush?</div>
            <p style={{ color: '#888', fontSize: 12, lineHeight: 1.6, margin: 0 }}>
              Every second the Go Processor calls <code style={{ color: '#ffb800', background: 'rgba(0,0,0,0.3)', padding: '1px 4px', borderRadius: 3 }}>FlushAndReset()</code>, computes top pages, heatmap cells, and session velocity for that bucket, then writes 3 Kafka messages — one per output topic.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function KPICard({ label, value, color }) {
  return (
    <div className="kpi-card">
      <div className="kpi-value" style={{ color }}>{typeof value === 'number' ? value.toLocaleString() : value}</div>
      <div className="kpi-label">{label}</div>
      <div className="kpi-glow" style={{ backgroundColor: color }} />
    </div>
  );
}

export default App;
