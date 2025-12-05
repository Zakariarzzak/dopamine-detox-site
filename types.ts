
export type HabitType = 'avoid' | 'build';

// Configuration Types
export interface HabitDefinition {
  id: string;
  label: string;
  type: HabitType;
  iconName: string;
}

// Relational Table Types
export interface User {
  id: number;
  username: string;
}

export interface Habit {
  id: string; // Using string ID for easier UUID generation in frontend
  user_id: number;
  name: string;
  type: HabitType;
  icon_name: string;
  is_custom: boolean;
}

export interface TrackingEntry {
  id: string;
  user_id: number;
  habit_id: string;
  day_number: number;
  status: boolean; // true = completed
}

export interface JournalEntry {
  id: string;
  user_id: number;
  day_number: number;
  mood: string;
  wins: string;
  fails: string;
  ai_feedback: string;
}

export interface StudySession {
  id: string;
  user_id: number;
  date: string; // YYYY-MM-DD
  minutes: number;
}

export interface StudyTask {
  id: string;
  user_id: number;
  title: string;
  subject: string;
  priority: 'Low' | 'Medium' | 'High';
  due_date: string;
  is_done: boolean;
  created_at: string;
}

export interface Exam {
  id: string;
  user_id: number;
  name: string;
  subject: string;
  date: string;
}

// UI Types
export interface DayData {
  day: number;
  date: string;
  completedHabits: string[]; // List of Habit IDs
  journal: {
    mood: string;
    wins: string;
    fails: string;
  };
  aiFeedback?: string;
  isDayEnded: boolean;
}

export interface HackingModule {
  title: string;
  description: string;
  topics: string[];
  difficulty: 'Beginner' | 'Intermediate';
}

export enum ViewMode {
  DASHBOARD = 'DASHBOARD',
  GRID = 'GRID',
  ROADMAP = 'ROADMAP',
  STUDY = 'STUDY',
  STUDY_PLAN = 'STUDY_PLAN',
  EXAMS = 'EXAMS'
}
