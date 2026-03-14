import { lazy } from 'react';

const Architecture     = lazy(() => import('@pages/Architecture.jsx'));
const DataFlow         = lazy(() => import('@pages/DataFlow.jsx'));
const KafkaBasics      = lazy(() => import('@pages/KafkaBasics.jsx'));
const FlinkConcepts    = lazy(() => import('@pages/FlinkConcepts.jsx'));
const GoImplementation = lazy(() => import('@pages/GoImplementation.jsx'));
const GoFundamentals   = lazy(() => import('@pages/GoFundamentals.jsx'));
const Dashboard        = lazy(() => import('@pages/Dashboard.jsx'));

const pagesConfig = [
  {
    id: 'architecture',
    path: '/architecture',
    title: 'System Architecture',
    subtitle: 'Components, ports, and how they connect',
    icon: '🏗️',
    color: '#00f0ff',
    category: 'Overview',
    component: Architecture,
  },
  {
    id: 'data-flow',
    path: '/data-flow',
    title: 'Data Flow & Sequence',
    subtitle: 'End-to-end journey of a single click event',
    icon: '⚡',
    color: '#ff2d6b',
    category: 'Overview',
    component: DataFlow,
  },
  {
    id: 'kafka-basics',
    path: '/kafka-basics',
    title: 'Apache Kafka',
    subtitle: 'Topics, partitions, KRaft mode, consumer groups',
    icon: '📨',
    color: '#ffb800',
    category: 'Core Technologies',
    component: KafkaBasics,
  },
  {
    id: 'flink-concepts',
    path: '/flink-concepts',
    title: 'Apache Flink',
    subtitle: 'Stream processing, tumbling windows, keyed state',
    icon: '🌊',
    color: '#7b61ff',
    category: 'Core Technologies',
    component: FlinkConcepts,
  },
  {
    id: 'go-implementation',
    path: '/go-implementation',
    title: 'Go Implementation',
    subtitle: 'Producer, stream processor, WebSocket bridge',
    icon: '🐹',
    color: '#00ff94',
    category: 'Core Technologies',
    component: GoImplementation,
  },
  {
    id: 'go-fundamentals',
    path: '/go-fundamentals',
    title: 'Go Fundamentals',
    subtitle: 'Packages, vars, types, pointers, functions — from the producer code',
    icon: '📖',
    color: '#00ff94',
    category: 'Core Technologies',
    component: GoFundamentals,
  },
  {
    id: 'dashboard',
    path: '/dashboard',
    title: 'React Dashboard',
    subtitle: 'Live heatmap, charts, WebSocket data flow',
    icon: '📊',
    color: '#ff7c40',
    category: 'Frontend',
    component: Dashboard,
  },
];

export default pagesConfig;
