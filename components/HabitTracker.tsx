
import React, { useState, useEffect } from 'react';
import { 
  Tv, Ban, Smartphone, Bot, Moon, Terminal, Brain, Book, Dumbbell, 
  CheckCircle2, XCircle, AlertTriangle, ChevronRight, ChevronLeft, Save, Sparkles,
  Plus, Trash2, Zap
} from 'lucide-react';
import { DayData, Habit, HabitType } from '../types';
import { TOTAL_DAYS } from '../constants';
import { api } from '../services/api';

const iconMap: Record<string, React.FC<any>> = {
  Tv, Ban, Smartphone, Bot, Moon, Terminal, Brain, Book, Dumbbell, Zap
};

interface HabitTrackerProps {
  daysData: DayData[];
  currentDay: number;
  habits: Habit[];
  onRefreshData: () => void;
  onEndDay: (day: number) => void;
  isGeneratingAI: boolean;
}

export const HabitTracker: React.FC<HabitTrackerProps> = ({
  daysData,
  currentDay,
  habits,
  onRefreshData,
  onEndDay,
  isGeneratingAI
}) => {
  const [selectedDay, setSelectedDay] = useState(currentDay);
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitType, setNewHabitType] = useState<HabitType>('build');
  const [isAdding, setIsAdding] = useState(false);

  const activeDayData = daysData.find(d => d.day === selectedDay) || daysData[0];
  
  const getIcon = (iconName: string) => {
    const Icon = iconMap[iconName] || Zap;
    return <Icon className="w-5 h-5" />;
  };

  const calculateDailyProgress = (day: DayData) => {
    if (habits.length === 0) return 0;
    return Math.round((day.completedHabits.length / habits.length) * 100);
  };

  const handleToggle = async (habitId: string) => {
    await api.toggleHabitStatus(selectedDay, habitId);
    onRefreshData();
  };

  const handleJournalUpdate = async (field: string, value: string) => {
    await api.saveJournal(selectedDay, field, value);
    onRefreshData(); // In a real app we might optimize this to not re-fetch everything
  };

  const handleAddHabit = async () => {
    if (!newHabitName.trim()) return;
    await api.addHabit(newHabitName, newHabitType);
    setNewHabitName('');
    setIsAdding(false);
    onRefreshData();
  };

  const handleDeleteHabit = async (e: React.MouseEvent, habitId: string) => {
    e.stopPropagation(); // Stops the row click
    e.preventDefault();
    if (window.confirm('Are you sure you want to permanently delete this habit? History will be lost.')) {
      await api.deleteHabit(habitId);
      onRefreshData();
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-4 md:p-6 space-y-8">
      
      {/* --- Day Navigator --- */}
      <div className="flex items-center justify-between bg-cyber-800/50 p-4 rounded-xl border border-cyber-700">
        <button 
          onClick={() => setSelectedDay(Math.max(1, selectedDay - 1))}
          className="p-2 hover:bg-cyber-700 rounded-full text-cyan-400 disabled:opacity-30 transition"
          disabled={selectedDay === 1}
        >
          <ChevronLeft />
        </button>
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white">Day {selectedDay}</h2>
          <div className="text-sm text-slate-400">{calculateDailyProgress(activeDayData)}% Discipline</div>
        </div>
        <button 
          onClick={() => setSelectedDay(Math.min(TOTAL_DAYS, selectedDay + 1))}
          className="p-2 hover:bg-cyber-700 rounded-full text-cyan-400 disabled:opacity-30 transition"
          disabled={selectedDay === TOTAL_DAYS}
        >
          <ChevronRight />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* --- Habits Checklist --- */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-slate-200 mb-4 flex items-center gap-2">
            <CheckCircle2 className="text-emerald-400" /> Daily Protocols
          </h3>
          <div className="space-y-3">
            {habits.map((habit) => {
              const isCompleted = activeDayData.completedHabits.includes(habit.id);
              
              return (
                <div 
                  key={habit.id}
                  onClick={() => handleToggle(habit.id)}
                  className={`
                    group relative flex items-center justify-between p-4 rounded-xl border transition-all duration-200 cursor-pointer
                    ${isCompleted 
                      ? 'bg-emerald-900/20 border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.1)]' 
                      : 'bg-cyber-800 border-cyber-700 hover:border-cyber-600'
                    }
                  `}
                >
                  <div className="flex-1 flex items-center gap-4">
                    <div className={`p-2 rounded-lg ${isCompleted ? 'text-emerald-400' : 'text-slate-500'}`}>
                      {getIcon(habit.icon_name)}
                    </div>
                    <div>
                      <h4 className={`font-medium ${isCompleted ? 'text-white' : 'text-slate-300'}`}>{habit.name}</h4>
                      <span className="text-xs text-slate-500 uppercase tracking-wider">{habit.type}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 z-10">
                    <div 
                      className={`
                        w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors
                        ${isCompleted 
                          ? 'bg-emerald-500 border-emerald-500 text-black' 
                          : 'border-slate-600 group-hover:border-slate-400'
                        }
                      `}
                    >
                      {isCompleted && <CheckCircle2 className="w-4 h-4" />}
                    </div>
                    
                    {/* Delete Button - Fixed accessibility */}
                    <button 
                      type="button"
                      onClick={(e) => handleDeleteHabit(e, habit.id)}
                      className="p-2 text-slate-600 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors z-20 relative"
                      title="Delete Habit"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add New Habit Button */}
          {isAdding ? (
            <div className="bg-cyber-800 border border-cyber-600 p-4 rounded-xl animate-fade-in">
              <div className="flex gap-2 mb-2">
                <input 
                  type="text" 
                  value={newHabitName}
                  onChange={(e) => setNewHabitName(e.target.value)}
                  placeholder="Habit name..."
                  className="flex-1 bg-cyber-900 border border-cyber-700 rounded-lg p-2 text-white focus:outline-none focus:border-cyan-500"
                />
                <select 
                  value={newHabitType}
                  onChange={(e) => setNewHabitType(e.target.value as HabitType)}
                  className="bg-cyber-900 border border-cyber-700 rounded-lg p-2 text-slate-300 focus:outline-none focus:border-cyan-500"
                >
                  <option value="build">Build</option>
                  <option value="avoid">Avoid</option>
                </select>
              </div>
              <div className="flex gap-2 justify-end">
                <button 
                  onClick={() => setIsAdding(false)}
                  className="px-3 py-1 text-slate-400 text-sm hover:text-white"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleAddHabit}
                  className="bg-cyan-600 hover:bg-cyan-500 text-white px-3 py-1 rounded-lg text-sm font-semibold"
                >
                  Add Habit
                </button>
              </div>
            </div>
          ) : (
            <button 
              onClick={() => setIsAdding(true)}
              className="w-full py-3 border border-dashed border-cyber-700 rounded-xl text-slate-500 hover:text-cyan-400 hover:border-cyan-500/50 hover:bg-cyber-800/50 transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Custom Habit
            </button>
          )}

           {/* End Day Button */}
           <div className="mt-8">
            <button
              onClick={() => onEndDay(selectedDay)}
              disabled={isGeneratingAI}
              className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-2 transition-all
                ${isGeneratingAI 
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] transform hover:-translate-y-1'
                }
              `}
            >
              {isGeneratingAI ? (
                <>
                  <Sparkles className="animate-spin" /> Analyzing Discipline...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" /> Check Finished Tasks
                </>
              )}
            </button>
          </div>
        </div>

        {/* --- Journal & AI Feedback --- */}
        <div className="space-y-6">
          
          {/* AI Suggestions Card (Only shows if there is feedback) */}
          {activeDayData.aiFeedback && (
            <div className="bg-gradient-to-br from-indigo-900/40 to-purple-900/40 border border-indigo-500/30 p-6 rounded-xl animate-fade-in relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Bot className="w-24 h-24 text-indigo-400" />
               </div>
               <h4 className="text-lg font-bold text-indigo-200 flex items-center gap-2 mb-3">
                 <Sparkles className="w-4 h-4 text-indigo-400" /> AI Coach Suggestions
               </h4>
               <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap font-mono">
                 {activeDayData.aiFeedback}
               </div>
            </div>
          )}

          {/* Reflection Journal */}
          <div className="bg-cyber-800 border border-cyber-700 rounded-xl p-6">
             <h3 className="text-xl font-bold text-slate-200 mb-6 flex items-center gap-2">
                <Book className="text-cyan-400" /> Daily Reflection
             </h3>
             
             <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Mood / Energy</label>
                  <input 
                    type="text" 
                    value={activeDayData.journal.mood}
                    onChange={(e) => handleJournalUpdate('mood', e.target.value)}
                    placeholder="e.g., High energy, slightly distracted..."
                    className="w-full bg-cyber-900 border border-cyber-700 rounded-lg p-3 text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-emerald-500 uppercase tracking-wider mb-2">Wins</label>
                  <textarea 
                    value={activeDayData.journal.wins}
                    onChange={(e) => handleJournalUpdate('wins', e.target.value)}
                    placeholder="What went well today?"
                    rows={2}
                    className="w-full bg-cyber-900 border border-cyber-700 rounded-lg p-3 text-slate-200 focus:outline-none focus:border-emerald-500 transition-colors resize-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-red-500 uppercase tracking-wider mb-2">Fails / Lessons</label>
                  <textarea 
                     value={activeDayData.journal.fails}
                     onChange={(e) => handleJournalUpdate('fails', e.target.value)}
                    placeholder="What held you back?"
                    rows={2}
                    className="w-full bg-cyber-900 border border-cyber-700 rounded-lg p-3 text-slate-200 focus:outline-none focus:border-red-500 transition-colors resize-none"
                  />
                </div>
             </div>
          </div>
        </div>
      </div>

      {/* --- 30 Day Grid Overview --- */}
      <div className="mt-12 pt-8 border-t border-cyber-700">
        <h3 className="text-xl font-bold text-white mb-6">30-Day Matrix</h3>
        <div className="w-full overflow-x-auto pb-4">
           <div className="min-w-[800px]">
             {/* Header Row */}
             <div className="flex mb-2">
               <div className="w-32 flex-shrink-0"></div> {/* Spacer for habit labels */}
               {Array.from({ length: TOTAL_DAYS }).map((_, i) => (
                 <div key={i} className={`w-8 flex-shrink-0 text-center text-xs font-mono ${i + 1 === currentDay ? 'text-cyan-400 font-bold' : 'text-slate-600'}`}>
                    {i + 1}
                 </div>
               ))}
             </div>
             
             {/* Habit Rows */}
             {habits.map(habit => (
               <div key={habit.id} className="flex items-center mb-2 hover:bg-cyber-800/30 p-1 rounded transition">
                 <div className="w-32 flex-shrink-0 text-xs text-slate-400 font-medium truncate pr-2" title={habit.name}>
                   {habit.name}
                 </div>
                 {daysData.map(day => {
                   const completed = day.completedHabits.includes(habit.id);
                   const isCurrent = day.day === selectedDay;
                   return (
                     <div 
                        key={day.day} 
                        className="w-8 flex-shrink-0 flex justify-center"
                     >
                       <div className={`
                          w-4 h-4 rounded-sm transition-all duration-300
                          ${completed ? 'bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]' : 'bg-cyber-700'}
                          ${isCurrent ? 'ring-1 ring-cyan-400' : ''}
                       `}></div>
                     </div>
                   );
                 })}
               </div>
             ))}
           </div>
        </div>
      </div>
    </div>
  );
};
