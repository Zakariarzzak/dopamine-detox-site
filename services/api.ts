
import { tables, initializeDB } from './db';
import { Habit, DayData, HabitType, StudySession, StudyTask, Exam } from '../types';

// Initialize on load
initializeDB();
const USER_ID = 1;

export const api = {
  // --- Habits ---
  getHabits: async (): Promise<Habit[]> => {
    return tables.habits.filter(h => h.user_id === USER_ID);
  },

  addHabit: async (name: string, type: HabitType = 'build'): Promise<Habit> => {
    const newHabit: Habit = {
      id: crypto.randomUUID(),
      user_id: USER_ID,
      name,
      type,
      icon_name: 'Zap', // Default icon for custom habits
      is_custom: true
    };
    tables.habits.insert(newHabit);
    return newHabit;
  },

  deleteHabit: async (habitId: string): Promise<void> => {
    // Delete from habits table
    tables.habits.delete(h => h.id === habitId);
    // Cascade delete from tracking table
    tables.tracking.delete(t => t.habit_id === habitId);
  },

  // --- Tracking ---
  toggleHabitStatus: async (dayNumber: number, habitId: string): Promise<boolean> => {
    const existing = tables.tracking.find(
      t => t.user_id === USER_ID && t.day_number === dayNumber && t.habit_id === habitId
    );

    if (existing) {
      // If exists, delete it (toggle off)
      tables.tracking.delete(t => t.id === existing.id);
      return false;
    } else {
      // Insert (toggle on)
      tables.tracking.insert({
        id: crypto.randomUUID(),
        user_id: USER_ID,
        habit_id: habitId,
        day_number: dayNumber,
        status: true
      });
      return true;
    }
  },

  getTrackingForDay: async (dayNumber: number): Promise<string[]> => {
    const entries = tables.tracking.filter(
      t => t.user_id === USER_ID && t.day_number === dayNumber && t.status === true
    );
    return entries.map(e => e.habit_id);
  },

  getAllTracking: async (): Promise<Record<number, string[]>> => {
    const all = tables.tracking.filter(t => t.user_id === USER_ID && t.status === true);
    const result: Record<number, string[]> = {};
    all.forEach(entry => {
      if (!result[entry.day_number]) result[entry.day_number] = [];
      result[entry.day_number].push(entry.habit_id);
    });
    return result;
  },

  // --- Journal ---
  saveJournal: async (dayNumber: number, field: string, value: string): Promise<void> => {
    let entry = tables.journal.find(j => j.user_id === USER_ID && j.day_number === dayNumber);
    
    if (!entry) {
      entry = {
        id: crypto.randomUUID(),
        user_id: USER_ID,
        day_number: dayNumber,
        mood: '',
        wins: '',
        fails: '',
        ai_feedback: ''
      };
    }

    (entry as any)[field] = value;
    tables.journal.upsert(entry);
  },

  saveAiFeedback: async (dayNumber: number, feedback: string): Promise<void> => {
    let entry = tables.journal.find(j => j.user_id === USER_ID && j.day_number === dayNumber);
    if (!entry) {
      entry = {
        id: crypto.randomUUID(),
        user_id: USER_ID,
        day_number: dayNumber,
        mood: '',
        wins: '',
        fails: '',
        ai_feedback: ''
      };
    }
    entry.ai_feedback = feedback;
    tables.journal.upsert(entry);
  },

  // --- Study Tracker ---
  
  parseStudyDuration: (input: string): number => {
    if (!input) return 0;
    const clean = input.toLowerCase().replace(/\s/g, '');
    
    if (clean.includes('h')) {
      const parts = clean.split('h');
      const hours = parseFloat(parts[0]);
      let minutes = 0;
      if (parts[1] && parts[1].includes('m')) {
        minutes = parseFloat(parts[1].replace('m', ''));
      }
      return (isNaN(hours) ? 0 : Math.round(hours * 60)) + (isNaN(minutes) ? 0 : Math.round(minutes));
    }
    
    const minutes = parseFloat(clean.replace(/[a-z]/g, ''));
    return isNaN(minutes) ? 0 : Math.round(minutes);
  },

  // Overwrite minutes (for manual input)
  saveStudySession: async (date: string, durationStr: string): Promise<StudySession> => {
    const minutes = api.parseStudyDuration(durationStr);
    
    let session = tables.study.find(s => s.user_id === USER_ID && s.date === date);
    
    if (session) {
      session.minutes = minutes;
      tables.study.upsert(session);
    } else {
      session = {
        id: crypto.randomUUID(),
        user_id: USER_ID,
        date: date,
        minutes: minutes
      };
      tables.study.insert(session);
    }
    return session;
  },

  // Add minutes (for timer)
  addStudyMinutes: async (date: string, minutesToAdd: number): Promise<StudySession> => {
    let session = tables.study.find(s => s.user_id === USER_ID && s.date === date);
    
    if (session) {
      session.minutes += Math.round(minutesToAdd);
      tables.study.upsert(session);
    } else {
      session = {
        id: crypto.randomUUID(),
        user_id: USER_ID,
        date: date,
        minutes: Math.round(minutesToAdd)
      };
      tables.study.insert(session);
    }
    return session;
  },

  getStudySessions: async (dates: string[]): Promise<StudySession[]> => {
    return tables.study.filter(s => s.user_id === USER_ID && dates.includes(s.date));
  },

  // --- Tasks (Daily Study Plan) ---
  getTasks: async (): Promise<StudyTask[]> => {
    return tables.tasks.filter(t => t.user_id === USER_ID);
  },

  addTask: async (task: Omit<StudyTask, 'id' | 'user_id' | 'created_at' | 'is_done'>): Promise<StudyTask> => {
    const newTask: StudyTask = {
      id: crypto.randomUUID(),
      user_id: USER_ID,
      title: task.title,
      subject: task.subject,
      priority: task.priority,
      due_date: task.due_date || '',
      is_done: false,
      created_at: new Date().toISOString()
    };
    tables.tasks.insert(newTask);
    return newTask;
  },

  toggleTask: async (taskId: string): Promise<void> => {
    const task = tables.tasks.find(t => t.id === taskId);
    if (task) {
      task.is_done = !task.is_done;
      tables.tasks.upsert(task);
    }
  },

  deleteTask: async (taskId: string): Promise<void> => {
    tables.tasks.delete(t => t.id === taskId);
  },

  // --- Exams Countdown ---
  getExams: async (): Promise<Exam[]> => {
    return tables.exams.filter(e => e.user_id === USER_ID);
  },

  addExam: async (exam: Omit<Exam, 'id' | 'user_id'>): Promise<Exam> => {
    const newExam: Exam = {
      id: crypto.randomUUID(),
      user_id: USER_ID,
      name: exam.name,
      subject: exam.subject,
      date: exam.date
    };
    tables.exams.insert(newExam);
    return newExam;
  },

  deleteExam: async (examId: string): Promise<void> => {
    tables.exams.delete(e => e.id === examId);
  },
  
  // --- Data Loading Helper for App ---
  loadFullState: async (totalDays: number): Promise<DayData[]> => {
    const habits = await api.getHabits();
    const trackingMap = await api.getAllTracking();
    const journals = tables.journal.filter(j => j.user_id === USER_ID);

    return Array.from({ length: totalDays }, (_, i) => {
      const dayNum = i + 1;
      const journalEntry = journals.find(j => j.day_number === dayNum);
      
      return {
        day: dayNum,
        date: new Date(Date.now() + i * 86400000).toISOString(), // Simplified date logic
        completedHabits: trackingMap[dayNum] || [],
        journal: {
          mood: journalEntry?.mood || '',
          wins: journalEntry?.wins || '',
          fails: journalEntry?.fails || ''
        },
        aiFeedback: journalEntry?.ai_feedback || '',
        isDayEnded: !!journalEntry?.ai_feedback // Heuristic: if feedback exists, day ended
      };
    });
  }
};
