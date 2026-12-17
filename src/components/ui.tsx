import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import type { Employee, EmployeeStatus, Priority, ProjectStatus, TaskStatus } from '../lib/types';
import { STATUS_META } from '../lib/types';
import { useUi } from '../store/uiStore';
import { useStore } from '../store/useStore';

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`panel ${className}`}>{children}</div>;
}

export function SectionHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-white tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-slate-400 mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative panel glass-strong w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} max-h-[90vh] overflow-y-auto p-6 shadow-neon-lg border-neon/30`}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-lg font-bold text-white">{title}</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-night-700 text-slate-400 hover:text-white transition-colors" aria-label="close">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ProgressBar({ value, color = '#a855f7' }: { value: number; color?: string }) {
  return (
    <div className="h-2 w-full rounded-full bg-night-700 overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: `linear-gradient(90deg, ${color}, #d8b4fe)`, boxShadow: `0 0 8px ${color}66` }}
      />
    </div>
  );
}

export function StatusBadge({ status, size = 'sm' }: { status: EmployeeStatus; size?: 'sm' | 'xs' }) {
  const t = useUi((s) => s.t);
  const meta = STATUS_META[status];
  return (
    <span className={`badge ${meta.bg} ${meta.text} ${size === 'xs' ? 'px-1.5 py-0 text-[10px]' : ''}`}>
      <span className={`relative flex h-1.5 w-1.5`}>
        <span className={`absolute inline-flex h-full w-full rounded-full ${meta.dot} opacity-75 animate-ping`} />
        <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${meta.dot}`} />
      </span>
      {t(meta.key)}
    </span>
  );
}

const PROJECT_STATUS_STYLE: Record<ProjectStatus, string> = {
  pending: 'bg-slate-500/10 border-slate-400/30 text-slate-300',
  active: 'bg-neon/10 border-neon/40 text-neon-soft',
  completed: 'bg-emerald-500/10 border-emerald-400/30 text-emerald-300',
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const t = useUi((s) => s.t);
  const key = status === 'pending' ? 'proj.pending' : status === 'active' ? 'proj.active' : 'proj.completed';
  return <span className={`badge ${PROJECT_STATUS_STYLE[status]}`}>{t(key)}</span>;
}

const TASK_STATUS_STYLE: Record<TaskStatus, string> = {
  pending: 'bg-slate-500/10 border-slate-400/30 text-slate-300',
  working: 'bg-sky-500/10 border-sky-400/30 text-sky-300',
  waiting_approval: 'bg-amber-500/10 border-amber-400/30 text-amber-300',
  completed: 'bg-emerald-500/10 border-emerald-400/30 text-emerald-300',
  blocked: 'bg-red-500/10 border-red-400/30 text-red-300',
};

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const t = useUi((s) => s.t);
  const keys: Record<TaskStatus, string> = {
    pending: 'status.idle',
    working: 'status.working',
    waiting_approval: 'status.waiting',
    completed: 'status.completed',
    blocked: 'status.blocked',
  };
  return <span className={`badge ${TASK_STATUS_STYLE[status]}`}>{t(keys[status])}</span>;
}

const PRIORITY_STYLE: Record<Priority, { cls: string; key: string }> = {
  low: { cls: 'bg-night-700 border-slate-500/30 text-slate-300', key: 'task.priority.low' },
  medium: { cls: 'bg-amber-500/10 border-amber-400/30 text-amber-300', key: 'task.priority.medium' },
  high: { cls: 'bg-red-500/10 border-red-400/30 text-red-300', key: 'task.priority.high' },
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  const t = useUi((s) => s.t);
  const meta = PRIORITY_STYLE[priority];
  return <span className={`badge ${meta.cls}`}>{t(meta.key)}</span>;
}

export function Avatar({ employee, size = 40, ring = true }: { employee: Employee; size?: number; ring?: boolean }) {
  const ceoName = useStore((s) => s.settings.ceo_name);
  const ceoPhoto = useStore((s) => s.settings.ceo_photo_url);
  const isCeo = employee.slug === 'ceo';
  const name = isCeo ? ceoName : employee.name;
  const photo = isCeo ? ceoPhoto : employee.avatar_url;
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <div
      className={`relative rounded-full flex items-center justify-center font-display font-bold overflow-hidden shrink-0 ${ring ? 'ring-2' : ''}`}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        background: photo ? '#150f28' : `linear-gradient(135deg, ${employee.color}33, ${employee.color}11)`,
        color: employee.color,
        boxShadow: ring ? `0 0 12px ${employee.color}44` : undefined,
        // @ts-expect-error css var for tailwind ring color
        '--tw-ring-color': `${employee.color}55`,
      }}
    >
      {photo ? (
        <img src={photo} alt={name} className="w-full h-full object-cover" />
      ) : (
        initials
      )}
      {isCeo && (
        <span className="absolute -top-1 -right-1 text-[10px]" title="CEO">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#facc15" stroke="#b45309" strokeWidth="1">
            <path d="M3 8l4 4 5-6 5 6 4-4v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8z" />
          </svg>
        </span>
      )}
    </div>
  );
}
