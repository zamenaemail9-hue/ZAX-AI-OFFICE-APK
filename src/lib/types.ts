export type EmployeeStatus =
  | 'idle'
  | 'working'
  | 'thinking'
  | 'waiting_approval'
  | 'completed'
  | 'blocked';

export type ProjectStatus = 'pending' | 'active' | 'completed';
export type TaskStatus = 'pending' | 'working' | 'waiting_approval' | 'completed' | 'blocked';
export type Priority = 'low' | 'medium' | 'high';
export type Language = 'uz' | 'en' | 'ru';

export interface Employee {
  id: string;
  slug: string;
  name: string;
  title_en: string;
  title_uz: string;
  title_ru: string;
  role: string;
  role_uz: string | null;
  role_ru: string | null;
  color: string;
  avatar_url: string | null;
  status: EmployeeStatus;
  x: number;
  y: number;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  status: ProjectStatus;
  priority: Priority;
  deadline: string | null;
  progress: number;
  assignees: string[];
  created_at: string;
  updated_at: string;
}

export interface TaskHistoryEntry {
  at: string;
  label: string;
}

export interface Task {
  id: string;
  project_id: string | null;
  title: string;
  description: string;
  assignee: string;
  status: TaskStatus;
  priority: Priority;
  deadline: string | null;
  progress: number;
  notes: string;
  history: TaskHistoryEntry[];
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  channel: string; // 'group' | employee slug
  sender: string; // 'ceo' | employee slug
  body: string;
  demo: boolean;
  created_at: string;
}

export interface Activity {
  id: string;
  type: 'task_started' | 'task_completed' | 'task_waiting_approval' | 'task_blocked' | 'message' | 'project' | 'assignment' | 'report' | 'error';
  employee: string | null;
  project: string | null;
  task: string | null;
  message: string;
  created_at: string;
}

export interface Settings {
  id: number;
  language: Language;
  demo_mode: boolean;
  ceo_name: string;
  ceo_photo_url: string | null;
  updated_at: string;
}

export const DEMO_EMPLOYEE_SLUGS = [
  'manager',
  'researcher',
  'pm',
  'developer',
  'automation',
  'designer',
  'creator',
  'marketer',
  'sales',
  'analyst',
] as const;

export const STATUS_META: Record<EmployeeStatus, { dot: string; text: string; bg: string; key: string }> = {
  idle: { dot: 'bg-slate-400', text: 'text-slate-300', bg: 'bg-slate-500/10 border-slate-400/30', key: 'status.idle' },
  working: { dot: 'bg-green-400', text: 'text-green-300', bg: 'bg-green-500/10 border-green-400/30', key: 'status.working' },
  thinking: { dot: 'bg-sky-400', text: 'text-sky-300', bg: 'bg-sky-500/10 border-sky-400/30', key: 'status.thinking' },
  waiting_approval: { dot: 'bg-amber-400', text: 'text-amber-300', bg: 'bg-amber-500/10 border-amber-400/30', key: 'status.waiting' },
  completed: { dot: 'bg-emerald-400', text: 'text-emerald-300', bg: 'bg-emerald-500/10 border-emerald-400/30', key: 'status.completed' },
  blocked: { dot: 'bg-red-400', text: 'text-red-300', bg: 'bg-red-500/10 border-red-400/30', key: 'status.blocked' },
};
