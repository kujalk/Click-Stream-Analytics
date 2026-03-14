import React from 'react';
import { Link } from 'react-router-dom';
import pagesConfig from '../pagesConfig.js';

const stats = [
  { label: 'Services', value: '7', color: '#00f0ff' },
  { label: 'Kafka Topics', value: '4', color: '#ffb800' },
  { label: 'Window Size', value: '1s', color: '#7b61ff' },
  { label: 'Grid Cells', value: '400', color: '#00ff94' },
];

export default function HomePage() {
  return (
    <div className="space-y-12">
      {/* Hero */}
      <div className="text-center space-y-4 pt-4">
        <div className="inline-flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 rounded-full px-4 py-1.5 text-sm text-cyan-400 mono">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          Real-time streaming analytics pipeline
        </div>
        <h1 className="text-4xl lg:text-5xl font-bold text-white leading-tight">
          Clickstream Analytics
          <br />
          <span className="bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Interactive Guide
          </span>
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
          Explore a full-stack real-time data pipeline: browser clicks flow through
          Go microservices, Apache Kafka, stream processing with Flink semantics,
          and a live React dashboard — all containerised with Docker.
        </p>

        {/* Quick action */}
        <div className="flex flex-wrap gap-3 justify-center pt-2">
          <Link
            to="/architecture"
            className="px-5 py-2.5 rounded-lg bg-cyan-500 text-black font-semibold text-sm hover:bg-cyan-400 transition-colors"
          >
            Start Learning →
          </Link>
          <a
            href="https://github.com/kujalk/Stream_Analytics"
            target="_blank"
            rel="noreferrer"
            className="px-5 py-2.5 rounded-lg border border-white/10 text-slate-300 text-sm hover:border-white/30 hover:text-white transition-colors"
          >
            GitHub Repo
          </a>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="bg-white/3 border border-white/8 rounded-xl p-5 text-center"
            style={{ borderColor: s.color + '20' }}
          >
            <div className="text-3xl font-bold mono" style={{ color: s.color }}>
              {s.value}
            </div>
            <div className="text-slate-500 text-sm mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Pipeline overview (inline SVG) */}
      <div className="bg-[#0b0d1a] border border-white/8 rounded-2xl p-6">
        <h2 className="text-white font-semibold mb-6 text-center">Pipeline at a Glance</h2>
        <div className="overflow-x-auto">
          <svg viewBox="0 0 860 120" className="w-full min-w-[600px]" aria-label="Pipeline diagram">
            <defs>
              <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L8,3 z" fill="#4a5568" />
              </marker>
            </defs>
            {/* Boxes */}
            {[
              { x: 10,  label: 'Browser', sub: 'React :3000', color: '#00f0ff' },
              { x: 155, label: 'Go Producer', sub: 'REST :8080', color: '#00ff94' },
              { x: 310, label: 'Kafka', sub: 'raw-clicks', color: '#ffb800' },
              { x: 460, label: 'Go Processor', sub: '1s windows', color: '#7b61ff' },
              { x: 615, label: 'Kafka', sub: 'analytics', color: '#ffb800' },
              { x: 755, label: 'WS Bridge', sub: ':8085', color: '#ff2d6b' },
            ].map(({ x, label, sub, color }, i) => (
              <g key={i}>
                <rect x={x} y={20} width={120} height={60} rx={10} fill={color + '18'} stroke={color} strokeWidth="1.5" />
                <text x={x + 60} y={48} textAnchor="middle" fill="white" fontSize="12" fontWeight="600">{label}</text>
                <text x={x + 60} y={66} textAnchor="middle" fill={color} fontSize="10" fontFamily="monospace">{sub}</text>
              </g>
            ))}
            {/* Arrows */}
            {[130, 285, 440, 590, 740].map((x, i) => (
              <line key={i} x1={x} y1={50} x2={x + 25} y2={50} stroke="#4a5568" strokeWidth="1.5" markerEnd="url(#arrow)" />
            ))}
            {/* WS back arrow (curved) */}
            <path d="M 815,80 Q 860,110 430,110 Q 20,110 70,80" stroke="#ff2d6b" strokeWidth="1.5" fill="none" strokeDasharray="5,3" markerEnd="url(#arrow)" opacity="0.6" />
            <text x={440} y={108} textAnchor="middle" fill="#ff2d6b" fontSize="9" opacity="0.7">WebSocket live updates</text>
          </svg>
        </div>
      </div>

      {/* Page cards */}
      <div>
        <h2 className="text-white font-semibold text-xl mb-5">Explore Topics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pagesConfig.map((page) => (
            <Link
              key={page.id}
              to={page.path}
              className="group bg-[#0b0d1a] border border-white/8 rounded-xl p-5 hover:border-white/20 transition-all hover:-translate-y-0.5"
            >
              <div className="flex items-start gap-4">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0"
                  style={{ backgroundColor: page.color + '20', border: `1px solid ${page.color}40` }}
                >
                  {page.icon}
                </div>
                <div>
                  <div className="text-white font-semibold group-hover:text-cyan-300 transition-colors">
                    {page.title}
                  </div>
                  <div className="text-slate-500 text-sm mt-0.5">{page.subtitle}</div>
                  <div
                    className="text-xs mt-2 mono"
                    style={{ color: page.color + 'cc' }}
                  >
                    {page.category}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
