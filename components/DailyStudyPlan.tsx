
import React, { useState, useEffect } from 'react';
import { StudyTask } from '../types';
import { api } from '../services/api';
import { Plus, CheckCircle2, Circle, Trash2, ListTodo, AlertCircle, BookOpen } from 'lucide-react';

export const DailyStudyPlan: React.FC = () => {
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [dueDate, setDueDate] = useState('');

  const loadTasks = async () => {
    setLoading(true);
    const data = await api.getTasks();
    // Sort: Uncompleted first, then by priority (High > Medium > Low)
    const priorityMap = { High: 0, Medium: 1, Low: 2 };
    const sorted = data.sort((a, b) => {
      if (a.is_done === b.is_done) {
        return priorityMap[a.priority] - priorityMap[b.priority];
      }
      return a.is_done ? 1 : -1;
    });
    setTasks(sorted);
    setLoading(false);
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !subject.trim()) return;
    
    await api.addTask({ title, subject, priority, due_date: dueDate });
    setTitle('');
    setSubject('');
    setDueDate('');
    loadTasks();
  };

  const handleToggle = async (id: string) => {
    await api.toggleTask(id);
    loadTasks();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this task?')) {
      await api.deleteTask(id);
      loadTasks();
    }
  };

  // Summary Logic
  const total = tasks.length;
  const completed = tasks.filter(t => t.is_done).length;
  const remaining = total - completed;
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);
  
  let progressColor = 'text-slate-400';
  let barColor = 'bg-slate-700';
  if (total > 0) {
    if (progress < 40) { progressColor = 'text-red-400'; barColor = 'bg-red-500'; }
    else if (progress < 70) { progressColor = 'text-yellow-400'; barColor = 'bg-yellow-500'; }
    else { progressColor = 'text-emerald-400'; barColor = 'bg-emerald-500'; }
  }

  const getPriorityColor = (p: string) => {
    switch(p) {
      case 'High': return 'text-red-400 bg-red-400/10 border-red-400/20';
      case 'Medium': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
      case 'Low': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-4 md:p-6 space-y-8 animate-fade-in">
      
      {/* Header & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-cyber-800 border border-cyber-700 rounded-2xl p-6 relative overflow-hidden">
          <div className="relative z-10 flex flex-col justify-between h-full">
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-2 mb-1">
                <ListTodo className="text-cyan-400" /> Daily Study Plan
              </h2>
              <p className="text-slate-400 text-sm">Organize homework, assignments, and study goals.</p>
            </div>
            
            <div className="mt-6">
               <div className="flex justify-between items-end mb-2">
                 <span className="text-slate-400 font-mono text-xs uppercase tracking-wider">Completion Rate</span>
                 <span className={`text-2xl font-bold font-mono ${progressColor}`}>{progress}%</span>
               </div>
               <div className="w-full bg-cyber-900 rounded-full h-2 overflow-hidden">
                 <div className={`h-full transition-all duration-700 ${barColor}`} style={{ width: `${progress}%` }}></div>
               </div>
            </div>
          </div>
        </div>

        {/* Daily Summary Box */}
        <div className={`rounded-2xl p-6 border flex flex-col justify-center gap-2 relative overflow-hidden
          ${progress >= 70 ? 'bg-emerald-900/20 border-emerald-500/30' : 
            progress >= 40 ? 'bg-yellow-900/10 border-yellow-500/30' : 
            'bg-cyber-800 border-cyber-700'}
        `}>
          <h3 className="text-lg font-bold text-white mb-2">Summary</h3>
          <div className="flex justify-between text-sm">
             <span className="text-slate-400">Total Tasks:</span>
             <span className="text-white font-mono">{total}</span>
          </div>
          <div className="flex justify-between text-sm">
             <span className="text-emerald-400">Completed:</span>
             <span className="text-emerald-400 font-mono font-bold">{completed}</span>
          </div>
          <div className="flex justify-between text-sm">
             <span className="text-red-400">Remaining:</span>
             <span className="text-red-400 font-mono font-bold">{remaining}</span>
          </div>
          
          {remaining > 0 && progress < 100 && (
             <div className="mt-4 pt-4 border-t border-white/10 text-xs italic text-slate-300 flex gap-2">
               <AlertCircle className="w-4 h-4 flex-shrink-0" />
               "Try breaking tasks into smaller steps for faster progress."
             </div>
          )}
        </div>
      </div>

      {/* Main Content: Add Form & Task List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Add Task Form */}
        <div className="bg-cyber-800 border border-cyber-700 rounded-xl p-6 h-fit">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-cyan-400" /> New Task
          </h3>
          <form onSubmit={handleAddTask} className="space-y-4">
             <div>
               <label className="text-xs text-slate-500 uppercase font-bold block mb-1">Title</label>
               <input 
                 type="text" 
                 value={title}
                 onChange={(e) => setTitle(e.target.value)}
                 placeholder="e.g. Math Chapter 4"
                 className="w-full bg-cyber-900 border border-cyber-700 rounded-lg p-2 text-white focus:border-cyan-500 outline-none"
               />
             </div>
             <div>
               <label className="text-xs text-slate-500 uppercase font-bold block mb-1">Subject</label>
               <input 
                 type="text" 
                 value={subject}
                 onChange={(e) => setSubject(e.target.value)}
                 placeholder="e.g. Calculus"
                 className="w-full bg-cyber-900 border border-cyber-700 rounded-lg p-2 text-white focus:border-cyan-500 outline-none"
               />
             </div>
             <div className="grid grid-cols-2 gap-2">
               <div>
                  <label className="text-xs text-slate-500 uppercase font-bold block mb-1">Priority</label>
                  <select 
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full bg-cyber-900 border border-cyber-700 rounded-lg p-2 text-white focus:border-cyan-500 outline-none"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
               </div>
               <div>
                  <label className="text-xs text-slate-500 uppercase font-bold block mb-1">Due Date</label>
                  <input 
                    type="date" 
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-cyber-900 border border-cyber-700 rounded-lg p-2 text-white focus:border-cyan-500 outline-none"
                  />
               </div>
             </div>
             <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 rounded-lg transition mt-2">
               Add Task
             </button>
          </form>
        </div>

        {/* Tasks List */}
        <div className="lg:col-span-2 space-y-3">
           <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
             <BookOpen className="w-5 h-5 text-purple-400" /> Current Tasks
           </h3>
           
           {tasks.length === 0 ? (
             <div className="text-center py-10 text-slate-500 border border-dashed border-cyber-700 rounded-xl">
               No tasks yet. Plan your victory.
             </div>
           ) : (
             tasks.map(task => (
               <div 
                 key={task.id} 
                 className={`group flex items-center justify-between p-4 rounded-xl border transition-all ${
                   task.is_done 
                   ? 'bg-cyber-900/50 border-cyber-800' // Removed opacity-60 to keep buttons clickable
                   : 'bg-cyber-800 border-cyber-700 hover:border-cyan-500/50'
                 }`}
               >
                 <div className={`flex items-center gap-4 ${task.is_done ? 'opacity-50' : ''}`}> {/* Applied opacity here to content only */}
                   <button 
                     onClick={() => handleToggle(task.id)}
                     className={`p-1 rounded-full transition-colors ${
                       task.is_done ? 'text-emerald-500' : 'text-slate-600 hover:text-cyan-400'
                     }`}
                   >
                     {task.is_done ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                   </button>
                   <div>
                     <h4 className={`font-semibold ${task.is_done ? 'line-through text-slate-500' : 'text-white'}`}>
                       {task.title}
                     </h4>
                     <div className="flex items-center gap-2 mt-1">
                       <span className="text-xs text-slate-400 bg-cyber-900 px-2 py-0.5 rounded border border-cyber-700">
                         {task.subject}
                       </span>
                       <span className={`text-[10px] px-2 py-0.5 rounded border uppercase font-bold ${getPriorityColor(task.priority)}`}>
                         {task.priority}
                       </span>
                       {task.due_date && (
                         <span className="text-xs text-slate-500">Due: {task.due_date}</span>
                       )}
                     </div>
                   </div>
                 </div>
                 
                 <button 
                   onClick={(e) => {
                     e.stopPropagation();
                     handleDelete(task.id);
                   }}
                   className="p-2 text-slate-600 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors"
                   title="Delete Task"
                 >
                   <Trash2 className="w-4 h-4" />
                 </button>
               </div>
             ))
           )}
        </div>
      </div>
    </div>
  );
};
