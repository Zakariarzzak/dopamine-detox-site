
import { Habit, TrackingEntry, JournalEntry, User, StudySession, StudyTask, Exam } from '../types';
import { DEFAULT_HABITS } from '../constants';

// Simulated SQL Table Class
class Table<T extends { id: any }> {
  private tableName: string;

  constructor(tableName: string) {
    this.tableName = `dopamine_db_${tableName}`;
  }

  getAll(): T[] {
    try {
      return JSON.parse(localStorage.getItem(this.tableName) || '[]');
    } catch {
      return [];
    }
  }

  saveAll(data: T[]) {
    localStorage.setItem(this.tableName, JSON.stringify(data));
  }

  insert(item: T) {
    const data = this.getAll();
    data.push(item);
    this.saveAll(data);
    return item;
  }

  delete(predicate: (item: T) => boolean) {
    let data = this.getAll();
    const initialLength = data.length;
    data = data.filter(item => !predicate(item));
    this.saveAll(data);
    return initialLength !== data.length;
  }

  find(predicate: (item: T) => boolean): T | undefined {
    return this.getAll().find(predicate);
  }

  filter(predicate: (item: T) => boolean): T[] {
    return this.getAll().filter(predicate);
  }

  upsert(item: T, idField: keyof T = 'id') {
    const data = this.getAll();
    const index = data.findIndex(d => d[idField] === item[idField]);
    if (index >= 0) {
      data[index] = item;
    } else {
      data.push(item);
    }
    this.saveAll(data);
  }
}

// Initialize DB Tables
export const tables = {
  users: new Table<User>('users'),
  habits: new Table<Habit>('habits'),
  tracking: new Table<TrackingEntry>('tracking'),
  journal: new Table<JournalEntry>('journal'),
  study: new Table<StudySession>('study_sessions'),
  tasks: new Table<StudyTask>('tasks'),
  exams: new Table<Exam>('exams'),
};

// Seed Database if empty
export const initializeDB = () => {
  const users = tables.users.getAll();
  if (users.length === 0) {
    tables.users.insert({ id: 1, username: 'User' });
    
    // Seed default habits
    DEFAULT_HABITS.forEach(h => {
      tables.habits.insert({
        id: h.id,
        user_id: 1,
        name: h.label,
        type: h.type,
        icon_name: h.iconName,
        is_custom: false
      });
    });
  }
};
