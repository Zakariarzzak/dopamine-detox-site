import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Clock, Award, TrendingUp, Play, Pause, Square, Save } from 'lucide-react';
import { api } from '../services/api';
import { StudySession } from '../types';

export const StudyTracker: React.FC = () => {
  const [weekOffset, setWeekOffset] = useState(0);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [weekDates, setWeekDates] = useState<string[]>([]);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  // Timer State
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  // Use ReturnType<typeof setInterval> to be environment agnostic (Node vs Browser)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Helper to get dates for the week
  const getWeekDates = (offset: number) => {
    const curr = new Date();
    // Adjust to Monday
    const first = curr.getDate() - curr.getDay() + 1 + (offset * 7);
    
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(curr.setDate(first + i));
      const yyyy = day.getFullYear();
      const mm = String(day.getMonth() + 1).padStart(2, '0');
      const dd = String(day.getDate()).padStart(2, '0');
      dates.push(`${yyyy}-${mm}-${dd}`);
    }
    return dates;
  };

  const getTodayDate = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  useEffect(() => {
    loadWeekData();
  }, [weekOffset]);

  // Timer Logic
  useEffect(() => {
    if (isTimerRunning) {
      timerRef.current = setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerRunning]);

  const toggleTimer = () => setIsTimerRunning(!isTimerRunning);
  
  const saveTimerSession = async () => {
    setIsTimerRunning(false);
    if (elapsedSeconds < 60) {
      alert("Session too short to save (min 1 minute).");
      return;
    }
    
    const minutesToAdd = elapsedSeconds / 60;
    const today = getTodayDate();
    
    await api.addStudyMinutes(today, minutesToAdd);
    
    setElapsedSeconds(0);
    loadWeekData(); // Refresh data to show new totals
  };

  const formatTime = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h > 0 ? h + ':' : ''}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const loadWeekData = async () => {
    setLoading(true);
    const dates = getWeekDates(weekOffset);
    setWeekDates(dates);
    
    const data = await api.getStudySessions(dates);
    setSessions(data);

    // Initialize inputs from DB
    const inputMap: Record<string, string> = {};
    dates.forEach(date => {
      const found = data.find(s => s.date === date);
      if (found && found.minutes > 0) {
        const h = Math.floor(found.minutes / 60);
        const m = found.minutes % 60;
        if (h > 0 && m > 0) inputMap[date] = `${h}h ${m}m`;
        else if (h > 0) inputMap[date] = `${h}h`;
        else inputMap[date] = `${m}m`;
      } else {
        inputMap[date] = '';
      }
    });
    setInputs(inputMap);
    setLoading(false);
  };

  const handleInputChange = async (date: string, value: string) => {
    setInputs(prev => ({ ...prev, [date]: value }));
  };

  const handleInputBlur = async (date: string, value: string) => {
    await api.saveStudySession(date, value);
    // Refresh to ensure graph updates correctly
    const dates = getWeekDates(weekOffset);
    const data = await api.getStudySessions(dates);
    setSessions(data);
  };

  // Stats Calculation
  const totalMinutes = sessions.reduce((acc, s) => acc + s.minutes, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);
  const avgMinutes = weekDates.length > 0 ? Math.round(totalMinutes / 7) : 0;
  
  const bestDaySession = sessions.reduce((prev, current) => (prev.minutes > current.minutes) ? prev : current, { minutes: 0, date: '' } as StudySession);
  const bestDayDate = bestDaySession.date ? new Date(bestDaySession.date).toLocaleDateString('en-US', { weekday: 'long' }) : 'N/A';
  const bestDayHours = (bestDaySession.minutes / 60).toFixed(1);

  // Graph Scaling
  // Fixed scale steps: 2h, 4h, 6h, 8h. Max height corresponds to max(8h, actualMax)
  const maxSessionMinutes = Math.max(...sessions.map(s => s.minutes), 0);
  const maxScaleHours = Math.max(8, Math.ceil(maxSessionMinutes / 60 / 2) * 2); 
  const maxScaleMinutes = maxScaleHours * 60;

  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-6 space-y-8 animate-fade-in">
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Header & Stats */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-cyber-800/50 p-6 rounded-2xl border border-cyber-700">
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Clock className="text-emerald-400" /> Study Tracker
              </h2>
              <p className="text-slate-400 text-sm">Track your deep work sessions.</p>
            </div>

            <div className="flex items-center gap-4 bg-cyber-900 rounded-xl p-1 border border-cyber-700">
              <button 
                onClick={() => setWeekOffset(weekOffset - 1)}
                className="p-2 hover:bg-cyber-700 rounded-lg text-slate-400 hover:text-white transition"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="font-mono text-sm font-semibold text-cyan-400 min-w-[100px] text-center">
                {weekOffset === 0 ? 'Current Week' : weekOffset === -1 ? 'Last Week' : `${Math.abs(weekOffset)} Weeks Ago`}
              </span>
              <button 
                onClick={() => setWeekOffset(weekOffset + 1)}
                disabled={weekOffset === 0}
                className="p-2 hover:bg-cyber-700 rounded-lg text-slate-400 hover:text-white transition disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-cyber-800 border border-cyber-700 p-6 rounded-xl flex items-center gap-4">
              <div className="p-3 bg-emerald-500/10 rounded-full text-emerald-400">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white">{totalHours} hrs</div>
                <div className="text-xs text-slate-400 uppercase tracking-wider">Total this week</div>
              </div>
            </div>
            <div className="bg-cyber-800 border border-cyber-700 p-6 rounded-xl flex items-center gap-4">
              <div className="p-3 bg-blue-500/10 rounded-full text-blue-400">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white">{avgMinutes} min</div>
                <div className="text-xs text-slate-400 uppercase tracking-wider">Daily Average</div>
              </div>
            </div>
            <div className="bg-cyber-800 border border-cyber-700 p-6 rounded-xl flex items-center gap-4">
              <div className="p-3 bg-purple-500/10 rounded-full text-purple-400">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white">{bestDayDate}</div>
                <div className="text-xs text-slate-400 uppercase tracking-wider">Best Day ({bestDayHours}h)</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Live Timer */}
        <div className="lg:col-span-1">
          <div className="h-full bg-gradient-to-b from-cyber-800 to-cyber-900 border border-cyber-700 rounded-2xl p-6 flex flex-col justify-center items-center text-center shadow-lg relative overflow-hidden">
             {/* Background glow effect */}
             <div className={`absolute inset-0 bg-cyan-500/5 blur-3xl transition-opacity duration-1000 ${isTimerRunning ? 'opacity-100' : 'opacity-0'}`}></div>

             <h3 className="text-lg font-bold text-slate-300 mb-6 uppercase tracking-widest">Live Focus Mode</h3>
             
             <div className={`text-6xl font-mono font-bold mb-8 transition-colors ${isTimerRunning ? 'text-cyan-400 text-shadow-glow' : 'text-slate-500'}`}>
                {formatTime(elapsedSeconds)}
             </div>

             <div className="flex gap-4 w-full relative z-10">
                {!isTimerRunning ? (
                  <button 
                    onClick={toggleTimer}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all transform hover:scale-105"
                  >
                    <Play className="w-5 h-5 fill-current" /> Start
                  </button>
                ) : (
                  <button 
                    onClick={toggleTimer}
                    className="flex-1 bg-amber-600 hover:bg-amber-500 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all"
                  >
                    <Pause className="w-5 h-5 fill-current" /> Pause
                  </button>
                )}

                <button 
                   onClick={saveTimerSession}
                   disabled={elapsedSeconds === 0}
                   className="flex-1 bg-cyber-700 hover:bg-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all"
                >
                   <Save className="w-5 h-5" /> Save
                </button>
             </div>
          </div>
        </div>

      </div>

      {/* Main Graph & Inputs Section */}
      <div className="bg-cyber-800 border border-cyber-700 rounded-xl p-6 md:p-8">
        <h3 className="text-lg font-bold text-white mb-6">Weekly Progress</h3>
        
        <div className="flex flex-col gap-8">
          
          {/* Bar Chart Container */}
          <div className="relative h-64 w-full">
            
            {/* Grid Lines (Background) */}
            <div className="absolute inset-0 flex flex-col justify-between text-xs text-slate-600 font-mono pointer-events-none">
              {[...Array(5)].map((_, i) => {
                 // 4 steps: 100%, 75%, 50%, 25%, 0%
                 // We want labels: Max, 3/4 Max, 1/2 Max, 1/4 Max, 0
                 // But simpler: just show lines every 2 hours if max is small, or adapt.
                 // Let's rely on fixed scale for clarity as requested: "According to number of hours"
                 const hourLabel = maxScaleHours - (i * (maxScaleHours / 4));
                 return (
                   <div key={i} className="flex items-center w-full h-0 border-t border-cyber-700/50">
                      <span className="absolute -left-8 -top-2 w-6 text-right">{hourLabel === 0 ? '0' : hourLabel + 'h'}</span>
                   </div>
                 )
              })}
            </div>

            {/* Bars */}
            <div className="absolute inset-0 flex items-end justify-between pl-2 md:pl-4">
              {weekDates.map((date, idx) => {
                const session = sessions.find(s => s.date === date);
                const minutes = session?.minutes || 0;
                // Calculate height percentage based on maxScaleMinutes
                const heightPercent = Math.min(100, (minutes / maxScaleMinutes) * 100);
                
                return (
                  <div key={date} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end relative mx-1 md:mx-4">
                    {/* Tooltip */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-[100%] mb-2 bg-cyber-900 text-xs text-white px-2 py-1 rounded border border-cyber-600 z-10 whitespace-nowrap">
                      {minutes} min / {(minutes/60).toFixed(1)} hr
                    </div>
                    
                    {/* The Bar */}
                    <div 
                      className={`w-full rounded-t-lg transition-all duration-700 ease-out relative
                        ${minutes > 0 
                          ? 'bg-gradient-to-t from-cyan-600 to-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.2)]' 
                          : 'bg-cyber-700/30'
                        }
                      `}
                      style={{ height: `${heightPercent}%` }}
                    >
                       {/* Optional top highlight */}
                       {minutes > 0 && <div className="absolute top-0 left-0 right-0 h-[2px] bg-cyan-200/50"></div>}
                    </div>
                    
                    {/* Day Label */}
                    <span className="text-xs font-mono text-slate-500 mt-2">{dayNames[idx]}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Daily Inputs */}
          <div className="grid grid-cols-2 md:grid-cols-7 gap-3 md:gap-4 mt-4 pt-4 border-t border-cyber-700/50">
             {weekDates.map((date, idx) => (
               <div key={date} className="flex flex-col gap-1">
                 <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center">{dayNames[idx]}</label>
                 <div className="relative group">
                    <input 
                      type="text" 
                      value={inputs[date] || ''}
                      onChange={(e) => handleInputChange(date, e.target.value)}
                      onBlur={(e) => handleInputBlur(date, e.target.value)}
                      placeholder="--"
                      className="w-full bg-cyber-900/50 border border-cyber-700 rounded-lg p-2 text-sm text-center text-white focus:border-cyan-500 focus:bg-cyber-900 focus:ring-1 focus:ring-cyan-500 outline-none transition-all placeholder-slate-700"
                    />
                 </div>
               </div>
             ))}
          </div>

        </div>
      </div>
      
    </div>
  );
};