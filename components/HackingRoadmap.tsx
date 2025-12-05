import React from 'react';
import { HackingModule } from '../types';
import { HACKING_MODULES } from '../constants';
import { Terminal, Shield, Lock, Cpu } from 'lucide-react';

export const HackingRoadmap: React.FC = () => {
  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8 flex items-center gap-3">
        <Terminal className="text-emerald-400 w-8 h-8" />
        <h2 className="text-2xl font-bold text-white">Ethical Hacking Roadmap</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {HACKING_MODULES.map((module, idx) => (
          <div 
            key={idx}
            className="group relative bg-cyber-800 border border-cyber-700 rounded-xl p-6 hover:border-emerald-500/50 transition-all duration-300 hover:shadow-[0_0_20px_rgba(16,185,129,0.1)]"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Cpu className="w-16 h-16 text-emerald-500" />
            </div>

            <div className="flex justify-between items-start mb-4">
              <span className={`px-2 py-1 rounded text-xs font-mono font-bold ${
                module.difficulty === 'Beginner' ? 'bg-blue-500/20 text-blue-300' : 'bg-orange-500/20 text-orange-300'
              }`}>
                {module.difficulty}
              </span>
            </div>

            <h3 className="text-xl font-bold text-white mb-2">{module.title}</h3>
            <p className="text-slate-400 text-sm mb-4 min-h-[40px]">{module.description}</p>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Core Topics</h4>
              <ul className="grid grid-cols-2 gap-2">
                {module.topics.map((topic, tIdx) => (
                  <li key={tIdx} className="flex items-center gap-2 text-xs text-slate-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/50"></span>
                    {topic}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};