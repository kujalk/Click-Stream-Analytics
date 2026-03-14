import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import pagesConfig from '../pagesConfig.js';

const categories = ['Overview', 'Core Technologies', 'Frontend'];

export default function Sidebar({ onClose }) {
  const grouped = categories.map((cat) => ({
    category: cat,
    pages: pagesConfig.filter((p) => p.category === cat),
  }));

  return (
    <div className="h-full bg-[#0b0d1a] border-r border-white/5 flex flex-col overflow-y-auto">
      {/* Logo */}
      <div className="p-5 border-b border-white/5">
        <Link to="/" onClick={onClose} className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center text-sm font-bold text-black">
            SA
          </div>
          <div>
            <div className="text-white font-semibold text-sm leading-tight">Stream Analytics</div>
            <div className="text-slate-500 text-xs">Interactive Guide</div>
          </div>
        </Link>
      </div>

      {/* Stack badges */}
      <div className="px-5 py-3 border-b border-white/5 flex flex-wrap gap-1.5">
        {['Kafka', 'Go', 'Flink', 'React', 'Docker'].map((tag) => (
          <span
            key={tag}
            className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-slate-400 border border-white/10 mono"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-6">
        <div>
          <NavLink
            to="/"
            end
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-white/10 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`
            }
          >
            <span>🏠</span>
            <span>Home</span>
          </NavLink>
        </div>

        {grouped.map(({ category, pages }) => (
          <div key={category}>
            <p className="text-[11px] font-semibold text-slate-600 uppercase tracking-widest px-3 mb-2">
              {category}
            </p>
            <ul className="space-y-1">
              {pages.map((page) => (
                <li key={page.id}>
                  <NavLink
                    to={page.path}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                        isActive
                          ? 'text-white bg-white/10'
                          : 'text-slate-400 hover:text-white hover:bg-white/5'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className="w-6 h-6 flex items-center justify-center rounded text-xs"
                          style={{
                            backgroundColor: isActive ? page.color + '20' : 'transparent',
                            color: isActive ? page.color : 'inherit',
                          }}
                        >
                          {page.icon}
                        </span>
                        <span className="leading-tight">{page.title}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-white/5 text-xs text-slate-600 mono">
        Real-time clickstream pipeline
      </div>
    </div>
  );
}
