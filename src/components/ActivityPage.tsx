import { AlertTriangle, CheckCircle2, MessageSquare, PlayCircle, ShieldCheck, FileBarChart, Users } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useUi } from '../store/uiStore';
import type { Activity } from '../lib/types';
import { Avatar, Panel, SectionHeader } from './ui';

const ICONS: Record<Activity['type'], typeof AlertTriangle> = {
  task_started: PlayCircle,
  task_completed: CheckCircle2,
  task_waiting_approval: ShieldCheck,
  task_blocked: AlertTriangle,
  message: MessageSquare,
  project: Users,
  assignment: Users,
  report: FileBarChart,
  error: AlertTriangle,
};

const COLORS: Record<Activity['type'], string> = {
  task_started: 'text-sky-300',
  task_completed: 'text-emerald-300',
  task_waiting_approval: 'text-amber-300',
  task_blocked: 'text-red-300',
  message: 'text-neon-soft',
  project: 'text-neon-soft',
  assignment: 'text-neon-soft',
  report: 'text-neon-soft',
  error: 'text-red-300',
};

function ago(iso: string, lang: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return lang === 'ru' ? 'только что' : lang === 'en' ? 'just now' : 'hozir';
  if (m < 60) return lang === 'ru' ? `${m} мин назад` : lang === 'en' ? `${m}m ago` : `${m} daqiqa oldin`;
  const h = Math.floor(m / 60);
  if (h < 24) return lang === 'ru' ? `${h} ч назад` : lang === 'en' ? `${h}h ago` : `${h} soat oldin`;
  const d = Math.floor(h / 24);
  return lang === 'ru' ? `${d} дн назад` : lang === 'en' ? `${d}d ago` : `${d} kun oldin`;
}

export function ActivityPage() {
  const activities = useStore((s) => s.activities);
  const employees = useStore((s) => s.employees);
  const lang = useUi((s) => s.lang);
  const t = useUi((s) => s.t);

  const waiting = activities.filter((a) => a.type === 'task_waiting_approval');
  const problems = activities.filter((a) => a.type === 'task_blocked' || a.type === 'error');

  return (
    <div>
      <SectionHeader
        title={t('act.title')}
        subtitle={t('act.subtitle')}
        action={
          <span className="badge bg-green-500/10 border-green-400/40 text-green-300 px-3 py-1.5">
            <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse-glow" />
            {t('act.live')}
          </span>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <Panel className="p-4 border-amber-400/25">
          <div className="flex items-center gap-2 text-amber-300 text-sm font-semibold mb-2">
            <ShieldCheck size={15} />
            {t('act.needsApproval')}
          </div>
          {waiting.length === 0 ? (
            <p className="text-xs text-slate-500">{t('act.empty')}</p>
          ) : (
            <ul className="space-y-1.5">
              {waiting.slice(0, 4).map((a) => (
                <li key={a.id} className="text-xs text-slate-300 flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
                  {a.task ?? a.message}
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel className="p-4 border-red-400/25">
          <div className="flex items-center gap-2 text-red-300 text-sm font-semibold mb-2">
            <AlertTriangle size={15} />
            {t('status.blocked')}
          </div>
          {problems.length === 0 ? (
            <p className="text-xs text-slate-500">{t('act.empty')}</p>
          ) : (
            <ul className="space-y-1.5">
              {problems.slice(0, 4).map((a) => (
                <li key={a.id} className="text-xs text-slate-300 flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-400 shrink-0" />
                  {a.task ?? a.message}
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel className="p-4 border-neon/25">
          <div className="flex items-center gap-2 text-neon-soft text-sm font-semibold mb-2">
            <Users size={15} />
            {t('nav.employees')}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {employees.filter((e) => e.slug !== 'ceo').map((e) => (
              <span key={e.slug} className="flex items-center gap-1 text-[10px] text-slate-400 bg-night-700/60 rounded-full px-2 py-0.5">
                <span className={`h-1.5 w-1.5 rounded-full ${e.status === 'working' ? 'bg-green-400' : e.status === 'blocked' ? 'bg-red-400' : e.status === 'waiting_approval' ? 'bg-amber-400' : 'bg-slate-500'}`} />
                {e.name.replace('AI ', '')}
              </span>
            ))}
          </div>
        </Panel>
      </div>

      <Panel className="divide-y divide-neon/10">
        {activities.length === 0 && <div className="p-8 text-center text-sm text-slate-500">{t('act.empty')}</div>}
        {activities.map((a) => {
          const Icon = ICONS[a.type] ?? MessageSquare;
          const emp = employees.find((e) => e.slug === a.employee);
          return (
            <div key={a.id} className="flex items-center gap-3 px-4 py-3">
              {emp ? <Avatar employee={emp} size={30} ring={false} /> : <Icon size={16} className={COLORS[a.type]} />}
              <div className="min-w-0 flex-1">
                <p className="text-sm text-slate-200 truncate">
                  {emp && <span className="font-semibold" style={{ color: emp.color }}>{emp.name}</span>} {a.message}
                  {a.project && <span className="text-slate-500"> · {a.project}</span>}
                </p>
              </div>
              <span className="text-[10px] text-slate-500 shrink-0">{ago(a.created_at, lang)}</span>
            </div>
          );
        })}
      </Panel>
    </div>
  );
}
