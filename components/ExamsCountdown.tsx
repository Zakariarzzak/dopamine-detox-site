
import React, { useState, useEffect } from 'react';
import { Exam } from '../types';
import { api } from '../services/api';
import { Calendar, Clock, GraduationCap, Plus, Trash2, AlertTriangle } from 'lucide-react';

export const ExamsCountdown: React.FC = () => {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Form
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [date, setDate] = useState('');

  const loadExams = async () => {
    setLoading(true);
    const data = await api.getExams();
    // Sort by date (nearest first)
    const sorted = data.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    setExams(sorted);
    setLoading(false);
  };

  useEffect(() => {
    loadExams();
  }, []);

  const handleAddExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !date) return;
    
    await api.addExam({ name, subject, date });
    setName('');
    setSubject('');
    setDate('');
    loadExams();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this exam?')) {
      await api.deleteExam(id);
      loadExams();
    }
  };

  const getDaysRemaining = (examDate: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(examDate);
    target.setHours(0, 0, 0, 0);
    
    const diffTime = target.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getStatusInfo = (days: number) => {
    if (days < 0) return { color: 'text-slate-500', barColor: 'bg-slate-700', label: 'Completed', plan: 'Exam finished.' };
    if (days <= 7) return { color: 'text-red-400', barColor: 'bg-red-500', label: 'Urgent', plan: 'Intensive Mode: Study 1+ hour/day.' };
    if (days <= 14) return { color: 'text-yellow-400', barColor: 'bg-yellow-500', label: 'Approaching', plan: 'Steady Mode: Study 30 min/day.' };
    return { color: 'text-emerald-400', barColor: 'bg-emerald-500', label: 'Safe', plan: 'Maintenance Mode: Light review every 2-3 days.' };
  };

  // Find nearest exam for reminder
  const upcomingExams = exams.filter(e => getDaysRemaining(e.date) >= 0);
  const nearestExam = upcomingExams.length > 0 ? upcomingExams[0] : null;
  const nearestDays = nearestExam ? getDaysRemaining(nearestExam.date) : 0;

  return (
    <div className="w-full max-w-5xl mx-auto p-4 md:p-6 space-y-8 animate-fade-in">
      
      {/* Reminder Box */}
      {nearestExam && (
        <div className="bg-gradient-to-r from-blue-900/40 to-cyan-900/40 border border-blue-500/30 rounded-2xl p-6 flex items-start gap-4">
           <div className="p-3 bg-blue-500/20 rounded-full text-blue-300 shrink-0">
             <Clock className="w-6 h-6" />
           </div>
           <div>
             <h3 className="text-xl font-bold text-white">Exam Reminder</h3>
             <p className="text-slate-300 mt-1">
               You have <strong className="text-cyan-400">{nearestDays} days</strong> left before your <span className="text-white font-semibold">{nearestExam.subject || nearestExam.name}</span> exam.
             </p>
           </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Add Exam Form */}
        <div className="bg-cyber-800 border border-cyber-700 rounded-xl p-6 h-fit">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-cyan-400" /> Add Exam
          </h3>
          <form onSubmit={handleAddExam} className="space-y-4">
             <div>
               <label className="text-xs text-slate-500 uppercase font-bold block mb-1">Exam Name</label>
               <input 
                 type="text" 
                 value={name}
                 onChange={(e) => setName(e.target.value)}
                 placeholder="e.g. Finals"
                 className="w-full bg-cyber-900 border border-cyber-700 rounded-lg p-2 text-white focus:border-cyan-500 outline-none"
               />
             </div>
             <div>
               <label className="text-xs text-slate-500 uppercase font-bold block mb-1">Subject</label>
               <input 
                 type="text" 
                 value={subject}
                 onChange={(e) => setSubject(e.target.value)}
                 placeholder="e.g. Physics"
                 className="w-full bg-cyber-900 border border-cyber-700 rounded-lg p-2 text-white focus:border-cyan-500 outline-none"
               />
             </div>
             <div>
               <label className="text-xs text-slate-500 uppercase font-bold block mb-1">Date</label>
               <input 
                 type="date" 
                 value={date}
                 onChange={(e) => setDate(e.target.value)}
                 className="w-full bg-cyber-900 border border-cyber-700 rounded-lg p-2 text-white focus:border-cyan-500 outline-none"
               />
             </div>
             <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 rounded-lg transition mt-2">
               Track Exam
             </button>
          </form>
        </div>

        {/* Exams List */}
        <div className="lg:col-span-2 space-y-4">
           <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
             <GraduationCap className="w-5 h-5 text-emerald-400" /> Upcoming Exams
           </h3>

           {exams.length === 0 ? (
             <div className="text-center py-10 text-slate-500 border border-dashed border-cyber-700 rounded-xl">
               No exams scheduled. Enjoy the calm.
             </div>
           ) : (
             exams.map(exam => {
               const days = getDaysRemaining(exam.date);
               const info = getStatusInfo(days);
               
               return (
                 <div key={exam.id} className="bg-cyber-800 border border-cyber-700 rounded-xl p-6 relative overflow-hidden group">
                   <div className="flex justify-between items-start z-10 relative">
                     <div>
                       <h4 className="text-xl font-bold text-white">{exam.name}</h4>
                       <div className="text-sm text-slate-400 font-mono mt-1">{exam.subject} &bull; {exam.date}</div>
                       
                       <div className={`mt-4 text-xs font-semibold uppercase tracking-wider flex items-center gap-2 ${info.color}`}>
                         <AlertTriangle className="w-3 h-3" /> {info.plan}
                       </div>
                     </div>

                     <div className="text-right">
                       <div className={`text-3xl font-bold font-mono ${info.color}`}>
                         {days < 0 ? 'Done' : days}
                       </div>
                       <div className="text-xs text-slate-500 uppercase">{days === 1 ? 'Day' : 'Days'} Left</div>
                     </div>
                   </div>

                   {/* Delete Action */}
                   <button 
                     onClick={() => handleDelete(exam.id)}
                     className="absolute top-4 right-4 p-2 text-slate-600 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                   >
                     <Trash2 className="w-4 h-4" />
                   </button>

                   {/* Progress Bar Background */}
                   <div className="absolute bottom-0 left-0 w-full h-1 bg-cyber-900">
                     <div 
                        className={`h-full ${info.barColor}`} 
                        style={{ width: `${Math.max(0, Math.min(100, (30 - days) * 3.33))}%` }} 
                     />
                   </div>
                 </div>
               );
             })
           )}
        </div>

      </div>
    </div>
  );
};
