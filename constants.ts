
import { HabitDefinition, HackingModule } from './types';

export const TOTAL_DAYS = 30;

export const DEFAULT_HABITS: HabitDefinition[] = [
  { id: 'no-media', label: 'No Movies / TV Series', type: 'avoid', iconName: 'Tv' },
  { id: 'no-porn', label: 'No Pornography', type: 'avoid', iconName: 'Ban' },
  { id: 'no-social', label: 'No Social Media', type: 'avoid', iconName: 'Smartphone' },
  { id: 'no-chatgpt-ent', label: 'No Entertainment AI', type: 'avoid', iconName: 'Bot' },
  { id: 'sleep-1030', label: 'Sleep before 10:30 PM', type: 'build', iconName: 'Moon' },
  { id: 'ethical-hacking', label: 'Learn Ethical Hacking', type: 'build', iconName: 'Terminal' },
  { id: 'deep-work', label: 'Deep Work (1 hr)', type: 'build', iconName: 'Brain' },
  { id: 'reading', label: 'Read 10-20 Pages', type: 'build', iconName: 'Book' },
  { id: 'workout', label: 'Workout 15 mins', type: 'build', iconName: 'Dumbbell' },
];

export const HACKING_MODULES: HackingModule[] = [
  {
    title: "Networking Basics",
    description: "Understanding how data moves is the first step to securing it.",
    topics: ["OSI Model", "TCP/IP Handshake", "Subnetting", "DNS & HTTP/S"],
    difficulty: "Beginner"
  },
  {
    title: "Linux Fundamentals",
    description: "Master the command line. The hacker's primary weapon.",
    topics: ["File System Hierarchy", "Permissions (chmod/chown)", "Process Management", "SSH"],
    difficulty: "Beginner"
  },
  {
    title: "Bash Scripting",
    description: "Automate boring tasks and build simple tools.",
    topics: ["Variables & Loops", "Input/Output Redirection", "Cron Jobs", "Automated Recon"],
    difficulty: "Intermediate"
  },
  {
    title: "Python for Security",
    description: "Write custom exploits and analyzers.",
    topics: ["Socket Programming", "Requests Library", "Scapy", "Port Scanner Construction"],
    difficulty: "Intermediate"
  },
  {
    title: "Web Security (OWASP)",
    description: "Understand the most common web vulnerabilities.",
    topics: ["SQL Injection", "XSS (Cross-Site Scripting)", "CSRF", "Broken Auth"],
    difficulty: "Beginner"
  },
  {
    title: "CTF Practice",
    description: "Gamified security challenges to test your skills.",
    topics: ["PicoCTF", "TryHackMe Basics", "Bandit (OverTheWire)", "Steganography"],
    difficulty: "Beginner"
  }
];

export const INITIAL_JOURNAL = {
  mood: '',
  wins: '',
  fails: ''
};
