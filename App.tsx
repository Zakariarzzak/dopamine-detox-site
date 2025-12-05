
import React, { useState, useEffect } from 'react';
import { Hero } from './components/Hero';
import { HabitTracker } from './components/HabitTracker';
import { HackingRoadmap } from './components/HackingRoadmap';
import { StudyTracker } from './components/StudyTracker';
import { DailyStudyPlan } from './components/DailyStudyPlan';
import { ExamsCountdown } from './components/ExamsCountdown';
import { TOTAL_DAYS } from './constants';
import { DayData, ViewMode, Habit } from './types';
import { generateImprovementSuggestions } from './services/geminiService';
import { LayoutDashboard, Map, Clock, ListTodo, GraduationCap } from 'lucide-react';
import { api } from './services/api';

const App: React.FC = () => {
  const [daysData, setDaysData] = useState<DayData[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [currentDay, setCurrentDay] = useState(1);
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.DASHBOARD);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load Data from "API"
  const refreshData = async () => {
    const fetchedHabits = await api.getHabits();
    setHabits(fetchedHabits);

    const fullState = await api.loadFullState(TOTAL_DAYS);
    setDaysData(fullState);
    
    // Determine current day (only set on initial load if needed, but safe here)
    const lastActive = fullState.find(d => !d.isDayEnded)?.day || fullState[fullState.length - 1].day;
    setCurrentDay(lastActive);
    setLoading(false);
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleEndDay = async (dayNum: number) => {
    setIsGeneratingAI(true);
    const dayData = daysData.find(d => d.day === dayNum);
    
    if (dayData) {
      const failedHabits = habits
        .filter(h => !dayData.completedHabits.includes(h.id))
        .map(h => h.id);

      const feedback = await generateImprovementSuggestions(failedHabits, habits);
      
      // Save feedback via API
      await api.saveAiFeedback(dayNum, feedback);
      await refreshData();
    }
    setIsGeneratingAI(false);
  };

  const calculateTotalProgress = () => {
    if (daysData.length === 0 || habits.length === 0) return 0;
    const totalHabitSlots = TOTAL_DAYS * habits.length;
    const completed = daysData.reduce((acc, curr) => acc + curr.completedHabits.length, 0);
    return Math.round((completed / totalHabitSlots) * 100);
  };

  if (loading) return <div className="min-h-screen bg-cyber-900 flex items-center justify-center text-cyan-400 animate-pulse font-mono">Initializing Neural Link...</div>;

  return (
    <div className="min-h-screen bg-cyber-900 pb-20">
      <Hero 
        currentDay={currentDay}
        totalDays={TOTAL_DAYS}
        completionPercentage={calculateTotalProgress()}
      />

      {/* Navigation Tabs */}
      <div className="flex flex-wrap justify-center gap-2 md:gap-4 my-6 px-4">
        <button 
          onClick={() => setViewMode(ViewMode.DASHBOARD)}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm md:text-base font-medium transition-all ${viewMode === ViewMode.DASHBOARD ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/25' : 'bg-cyber-800 text-slate-400 hover:text-white'}`}
        >
          <LayoutDashboard className="w-4 h-4" /> Dashboard
        </button>
        <button 
          onClick={() => setViewMode(ViewMode.STUDY)}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm md:text-base font-medium transition-all ${viewMode === ViewMode.STUDY ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25' : 'bg-cyber-800 text-slate-400 hover:text-white'}`}
        >
          <Clock className="w-4 h-4" /> Study Tracker
        </button>
        <button 
          onClick={() => setViewMode(ViewMode.STUDY_PLAN)}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm md:text-base font-medium transition-all ${viewMode === ViewMode.STUDY_PLAN ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/25' : 'bg-cyber-800 text-slate-400 hover:text-white'}`}
        >
          <ListTodo className="w-4 h-4" /> Study Plan
        </button>
        <button 
          onClick={() => setViewMode(ViewMode.EXAMS)}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm md:text-base font-medium transition-all ${viewMode === ViewMode.EXAMS ? 'bg-pink-500 text-white shadow-lg shadow-pink-500/25' : 'bg-cyber-800 text-slate-400 hover:text-white'}`}
        >
          <GraduationCap className="w-4 h-4" /> Exams
        </button>
        <button 
          onClick={() => setViewMode(ViewMode.ROADMAP)}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm md:text-base font-medium transition-all ${viewMode === ViewMode.ROADMAP ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25' : 'bg-cyber-800 text-slate-400 hover:text-white'}`}
        >
          <Map className="w-4 h-4" /> Roadmap
        </button>
      </div>

      <main className="animate-fade-in-up">
        {viewMode === ViewMode.DASHBOARD && (
          <HabitTracker 
            daysData={daysData}
            currentDay={currentDay}
            habits={habits}
            onRefreshData={refreshData}
            onEndDay={handleEndDay}
            isGeneratingAI={isGeneratingAI}
          />
        )}

        {viewMode === ViewMode.STUDY && (
          <StudyTracker />
        )}
        
        {viewMode === ViewMode.STUDY_PLAN && (
          <DailyStudyPlan />
        )}

        {viewMode === ViewMode.EXAMS && (
          <ExamsCountdown />
        )}

        {viewMode === ViewMode.ROADMAP && (
          <HackingRoadmap />
        )}
      </main>

    </div>
  );
};

export default App;
