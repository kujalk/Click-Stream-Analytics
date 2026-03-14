import React, { useState } from 'react';

const concepts = [
  {
    title: 'Topics',
    icon: '📁',
    color: '#ffb800',
    simple: 'A named, durable log — like a table in a database but append-only.',
    detail:
      'A topic is a category or feed name to which records are published. Records in a topic are stored in order of arrival and retained for a configurable duration (default 7 days), regardless of whether anyone has consumed them.',
    example: 'raw-clicks, click-analytics, click-heatmap, session-analytics',
  },
  {
    title: 'Partitions',
    icon: '🗂️',
    color: '#00f0ff',
    simple: 'A topic is split into shards called partitions, enabling parallel reads and writes.',
    detail:
      'Each partition is an ordered, immutable sequence of records. Partitions allow Kafka to scale horizontally: producers write to different partitions simultaneously, and multiple consumers each handle a subset of partitions. In this project session_id is the partition key, so all clicks from one session always go to the same partition — preserving per-user order.',
    example: 'raw-clicks has 3 partitions → 3 consumers can process in parallel',
  },
  {
    title: 'Offsets',
    icon: '📍',
    color: '#00ff94',
    simple: 'Each message in a partition gets a unique, ever-increasing offset number.',
    detail:
      'Consumers track their position by committing offsets. If a consumer crashes, it restarts from the last committed offset — no messages are lost. The stream processor uses StartOffset: LastOffset to skip old events on startup, processing only real-time clicks.',
    example: 'Consumer committed offset 10041 → resumes from 10042 after restart',
  },
  {
    title: 'Consumer Groups',
    icon: '👥',
    color: '#7b61ff',
    simple: 'A group of consumers that share the work of reading a topic.',
    detail:
      'Each partition is assigned to exactly one consumer within a group. Two independent groups can each read every message independently. In this project "stream-processor" reads raw-clicks for analytics, and three "ws-bridge-*" groups each read one analytics topic.',
    example: '"stream-processor" group: 3 consumers × 3 partitions = full parallelism',
  },
  {
    title: 'KRaft Mode',
    icon: '🔑',
    color: '#ff2d6b',
    simple: 'Kafka without ZooKeeper — metadata is managed by Kafka itself using the Raft consensus protocol.',
    detail:
      'Before Kafka 3.3, ZooKeeper was required to store cluster metadata (topic configs, ISR, controller election). KRaft replaces ZooKeeper with a built-in quorum controller, removing an entire dependency, cutting startup time, and simplifying deployments. This project runs Kafka in KRaft mode, which is why the docker-compose has no ZooKeeper service.',
    example: 'KAFKA_PROCESS_ROLES=broker,controller — one process does both roles',
  },
  {
    title: 'Producers & Balancers',
    icon: '📤',
    color: '#a855f7',
    simple: 'Producers write records; a balancer decides which partition to send each record to.',
    detail:
      'The Go Producer uses the LeastBytes balancer when no key is provided. However, because click events carry a session_id key, messages are routed to the partition determined by hash(key) % numPartitions — the same key always lands on the same partition, enabling stateful per-session processing downstream.',
    example: 'LeastBytes balancer as default; key-based routing for session ordering',
  },
];

const topicData = [
  { name: 'raw-clicks', partitions: [
    { p: 0, sessions: ['sess-A', 'sess-D'], color: '#00ff94' },
    { p: 1, sessions: ['sess-B', 'sess-E'], color: '#00f0ff' },
    { p: 2, sessions: ['sess-C', 'sess-F'], color: '#ffb800' },
  ]},
];

export default function KafkaBasics() {
  const [active, setActive] = useState(null);

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold text-white">Apache Kafka</h1>
        <p className="text-slate-400 mt-2 leading-relaxed">
          Kafka is the durable, fault-tolerant backbone of this pipeline. It decouples the
          producer (click ingestion) from the consumer (stream processing) so each can scale
          independently and survive the other crashing.
        </p>
      </div>

      {/* Concept cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {concepts.map((c) => {
          const isOpen = active === c.title;
          return (
            <button
              key={c.title}
              onClick={() => setActive(isOpen ? null : c.title)}
              className="text-left bg-[#0b0d1a] border rounded-xl p-5 transition-all hover:border-white/20"
              style={{ borderColor: isOpen ? c.color + '60' : 'rgba(255,255,255,0.08)' }}
            >
              <div className="flex items-center gap-3 mb-2">
                <span className="text-xl">{c.icon}</span>
                <span className="text-white font-semibold">{c.title}</span>
              </div>
              <p className="text-slate-400 text-sm">{c.simple}</p>

              {isOpen && (
                <div className="mt-3 pt-3 border-t border-white/8 space-y-3">
                  <p className="text-slate-300 text-sm leading-relaxed">{c.detail}</p>
                  <div className="bg-black/30 rounded-lg p-3 border border-white/5 mono text-xs" style={{ color: c.color }}>
                    {c.example}
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Partition visual */}
      <div>
        <h2 className="text-white font-semibold text-lg mb-4">How Session-Keyed Partitioning Works</h2>
        <div className="bg-[#0b0d1a] border border-white/8 rounded-2xl p-6 overflow-x-auto">
          <svg viewBox="0 0 760 200" className="w-full min-w-[600px]">
            <defs>
              <marker id="karr" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#64748b" />
              </marker>
            </defs>

            {/* Producer */}
            <rect x="10" y="70" width="110" height="60" rx="10" fill="#00ff9418" stroke="#00ff94" strokeWidth="1.5" />
            <text x="65" y="96" textAnchor="middle" fill="white" fontSize="11" fontWeight="600">Go Producer</text>
            <text x="65" y="114" textAnchor="middle" fill="#00ff94" fontSize="9" fontFamily="monospace">hash(session_id)</text>

            {/* Partitions */}
            {[
              { y: 20,  label: 'Partition 0', sessions: 'sess-A, sess-D', color: '#00ff94' },
              { y: 80,  label: 'Partition 1', sessions: 'sess-B, sess-E', color: '#00f0ff' },
              { y: 140, label: 'Partition 2', sessions: 'sess-C, sess-F', color: '#ffb800' },
            ].map(({ y, label, sessions, color }) => (
              <g key={y}>
                <rect x="200" y={y} width="200" height="50" rx="8" fill={color + '15'} stroke={color} strokeWidth="1.5" />
                <text x="300" y={y + 22} textAnchor="middle" fill={color} fontSize="11" fontWeight="600">{label}</text>
                <text x="300" y={y + 38} textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">{sessions}</text>
                <line x1="120" y1="100" x2="195" y2={y + 25} stroke="#475569" strokeWidth="1.5" markerEnd="url(#karr)" />
              </g>
            ))}

            {/* Consumers */}
            {[
              { y: 20,  color: '#00ff94' },
              { y: 80,  color: '#00f0ff' },
              { y: 140, color: '#ffb800' },
            ].map(({ y, color }) => (
              <g key={y}>
                <rect x="440" y={y} width="140" height="50" rx="8" fill={color + '15'} stroke={color} strokeWidth="1.5" />
                <text x="510" y={y + 22} textAnchor="middle" fill={color} fontSize="11" fontWeight="600">Go Processor</text>
                <text x="510" y={y + 38} textAnchor="middle" fill="#94a3b8" fontSize="9">consumer instance</text>
                <line x1="400" y1={y + 25} x2="435" y2={y + 25} stroke={color} strokeWidth="1.5" markerEnd="url(#karr)" />
              </g>
            ))}

            {/* Group label */}
            <rect x="430" y="5" width="160" height="195" rx="10" fill="none" stroke="#475569" strokeWidth="1" strokeDasharray="5,3" />
            <text x="510" y="196" textAnchor="middle" fill="#475569" fontSize="9">consumer group: stream-processor</text>
          </svg>
        </div>
      </div>

      {/* Why Kafka callout */}
      <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-5">
        <div className="flex items-start gap-3">
          <span className="text-2xl">💡</span>
          <div>
            <div className="text-amber-400 font-semibold text-sm">Why not just call the processor directly over HTTP?</div>
            <p className="text-slate-400 text-sm mt-1 leading-relaxed">
              Kafka provides <span className="text-white">decoupling</span> (producer and processor can restart independently),
              <span className="text-white"> durability</span> (messages survive crashes and can be replayed),
              <span className="text-white"> backpressure</span> (if the processor is slow, messages queue in Kafka rather than dropping),
              and <span className="text-white">fan-out</span> (multiple consumer groups can read the same data independently — the WS Bridge
              and any future analytics service both get every event).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
