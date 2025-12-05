import React from 'react';

interface HeroProps {
  currentDay: number;
  totalDays: number;
  completionPercentage: number;
}

export const Hero: React.FC<HeroProps> = ({ currentDay, totalDays, completionPercentage }) => {
  const radius = 50;
  const stroke = 8;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (completionPercentage / 100) * circumference;

  return (
    <div className="w-full bg-cyber-800/50 backdrop-blur-md border-b border-cyber-700 p-8 flex flex-col md:flex-row items-center justify-between gap-6">
      <div className="text-center md:text-left">
        <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 mb-2">
          Dopamine Detox & Reboot
        </h1>
        <p className="text-slate-400 text-sm md:text-lg font-mono">
          Build discipline. Reset your brain. Upgrade your life.
        </p>
      </div>

      <div className="relative flex items-center justify-center">
        <svg
          height={radius * 2.5}
          width={radius * 2.5}
          className="rotate-[-90deg] transition-all duration-500"
        >
          <circle
            stroke="currentColor"
            fill="transparent"
            strokeWidth={stroke}
            strokeDasharray={circumference + ' ' + circumference}
            style={{ strokeDashoffset: 0 }}
            r={normalizedRadius}
            cx="50%"
            cy="50%"
            className="text-slate-700"
          />
          <circle
            stroke="currentColor"
            fill="transparent"
            strokeWidth={stroke}
            strokeDasharray={circumference + ' ' + circumference}
            style={{ strokeDashoffset }}
            strokeLinecap="round"
            r={normalizedRadius}
            cx="50%"
            cy="50%"
            className="text-cyan-400 transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="text-2xl font-bold text-white">Day {currentDay}</span>
          <span className="text-xs text-slate-400">of {totalDays}</span>
        </div>
      </div>
    </div>
  );
};