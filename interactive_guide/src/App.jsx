import React, { Suspense } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import HomePage from './components/HomePage.jsx';
import pagesConfig from './pagesConfig.js';

function LoadingFallback() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="flex gap-2">
        <div className="w-3 h-3 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '0ms' }} />
        <div className="w-3 h-3 rounded-full bg-pink-500 animate-bounce" style={{ animationDelay: '150ms' }} />
        <div className="w-3 h-3 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          {pagesConfig.map((page) => (
            <Route
              key={page.id}
              path={page.path}
              element={
                <Suspense fallback={<LoadingFallback />}>
                  <page.component />
                </Suspense>
              }
            />
          ))}
        </Route>
      </Routes>
    </HashRouter>
  );
}
