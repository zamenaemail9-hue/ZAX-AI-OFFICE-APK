import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Lightbulb, Send } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useUi } from '../store/uiStore';
import { Avatar, Panel, ProgressBar, SectionHeader } from './ui';
import type { Employee, Language } from '../lib/types';

type Range = 'daily' | 'weekly' | 'monthly';

const RANGE_DAYS: Record<Range, number> = { daily: 1, weekly: 7, monthly: 30 };

export function ReportsPage() {
  const tasks = useStore((s) => s.tasks);
  const projects = useStore((s) => s.projects);
  const employees = useStore((s) => s.employees);
  const activities = useStore((s) => s.activities);
  const addActivity = useStore((s) => s.addActivity);
  const lang = useUi((s) => s.lang);
  const t = useUi((s) => s.t);
  const [range, setRange] = useState<Range>('daily');

  const since = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - RANGE_DAYS[range]);
    return d.toISOString();
  }, [range]);

  const inRange = (iso: string) => iso >= since;

  const perEmployee = employees
    .filter((e) => e.slug !== 'ceo')
    .map((e) => {
      const mine = tasks.filter((task) => task.assignee === e.slug);
      return {
        emp: e,
        done: mine.filter((task) => task.status === 'completed').length,
        working: mine.filter((task) => task.status === 'working').length,
        pending: mine.filter((task) => task.status === 'pending').length,
        waiting: mine.filter((task) => task.status === 'waiting_approval').length,
        blocked: mine.filter((task) => task.status === 'blocked').length,
        recentDone: mine.filter((task) => task.status === 'completed' && inRange(task.updated_at)).length,
      };
    });

  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((task) => task.status === 'completed').length;
  const completion = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;
  const activeProjects = projects.filter((p) => p.status === 'active').length;
  const completedProjects = projects.filter((p) => p.status === 'completed').length;
  const problems = tasks.filter((task) => task.status === 'blocked');

  const L = (uz: string, en: string, ru: string) => (lang === 'ru' ? ru : lang === 'en' ? en : uz);

  const recommendations: string[] =
    problems.length > 0
      ? [
          L(
            `${problems.length} ta to‘sqinlik bor — resurs qayta taqsimlang.`,
            `${problems.length} blocked tasks — consider redistributing resources.`,
            `${problems.length} заблокированных задач — перераспределите ресурсы.`
          ),
        ]
      : [
          L(
            'Jamoa barqaror ishlayapti — yangi loyiha boshlash uchun qulay davr.',
            'The team is stable — a good moment to start a new project.',
            'Команда стабильна — хороший момент для нового проекта.'
          ),
        ];
  if (completion < 50 && totalTasks > 0) {
    recommendations.push(
      L(
        'Bajarilish darajasi 50% dan past — muddatlarni qayta ko‘rib chiqing.',
        'Completion rate is below 50% — review deadlines.',
        'Выполнение ниже 50% — пересмотрите сроки.'
      )
    );
  }

  return (
    <div>
      <SectionHeader
        title={t('rep.title')}
        subtitle={`${t('rep.generated')}: ${new Date().toLocaleDateString(lang === 'ru' ? 'ru-RU' : lang === 'en' ? 'en-US' : 'uz-UZ')}`}
        action={
          <div className="flex gap-2">
            {(['daily', 'weekly', 'monthly'] as Range[]).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${range === r ? 'bg-neon/15 border-neon/50 text-white' : 'bg-night-700/40 border-neon/15 text-slate-400 hover:text-white'}`}
              >
                {t(r === 'daily' ? 'rep.daily' : r === 'weekly' ? 'rep.weekly' : 'rep.monthly')}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label={t('rep.totalProjects')} value={String(projects.length)} hint={`${activeProjects} ${t('proj.active')} · ${completedProjects} ${t('proj.completed')}`} />
        <StatCard label={t('rep.completion')} value={`${completion}%`} hint={`${doneTasks}/${totalTasks}`} progress={completion} />
        <StatCard label={t('rep.done')} value={String(perEmployee.reduce((s, p) => s + p.done, 0))} icon={<CheckCircle2 size={16} className="text-emerald-300" />} />
        <StatCard label={t('rep.blocked')} value={String(problems.length)} icon={<AlertTriangle size={16} className="text-red-300" />} />
      </div>

      <Panel className="p-5 mb-6">
        <h3 className="font-display font-semibold text-white mb-3 flex items-center gap-2">
          <Clock size={16} className="text-neon-bright" />
          {t('rep.employees')}
        </h3>
        <div className="space-y-3">
          {perEmployee.map((row) => (
            <div key={row.emp.slug} className="flex flex-wrap items-center gap-3">
              <Avatar employee={row.emp} size={30} ring={false} />
              <span className="text-sm text-white font-medium w-32 truncate">{row.emp.name}</span>
              <div className="flex gap-1.5 flex-wrap text-[10px]">
                <Badge tone="emerald">{t('rep.done')}: {row.done}</Badge>
                <Badge tone="sky">{t('rep.inProgress')}: {row.working}</Badge>
                <Badge tone="slate">{t('rep.pending')}: {row.pending}</Badge>
                <Badge tone="amber">{t('status.waiting')}: {row.waiting}</Badge>
                <Badge tone="red">{t('rep.blocked')}: {row.blocked}</Badge>
              </div>
              <div className="flex-1 min-w-[120px]">
                <ProgressBar value={totalTasks ? Math.round((row.done / Math.max(1, row.done + row.working + row.pending + row.waiting + row.blocked)) * 100) : 0} color={row.emp.color} />
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <Panel className="p-5 border-red-400/20">
          <h3 className="font-display font-semibold text-white mb-3 flex items-center gap-2">
            <AlertTriangle size={16} className="text-red-300" />
            {t('rep.problems')}
          </h3>
          {problems.length === 0 ? (
            <p className="text-xs text-slate-500">{L('Muhim muammo aniqlanmadi.', 'No critical issues detected.', 'Критичных проблем не обнаружено.')}</p>
          ) : (
            <ul className="space-y-2 text-xs text-slate-300">
              {problems.map((p) => (
                <li key={p.id} className="flex gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                  {p.title}
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel className="p-5 border-neon/25">
          <h3 className="font-display font-semibold text-white mb-3 flex items-center gap-2">
            <Lightbulb size={16} className="text-amber-300" />
            {t('rep.recommendations')}
          </h3>
          <ul className="space-y-2 text-xs text-slate-300">
            {recommendations.map((r, i) => (
              <li key={i} className="flex gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-neon mt-1.5 shrink-0" />
                {r}
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel className="p-5">
        <h3 className="font-display font-semibold text-white mb-2 flex items-center gap-2">
          <Send size={16} className="text-neon-bright" />
          {t('rep.telegram')}
        </h3>
        <p className="text-xs text-slate-400">{t('rep.telegramSoon')}</p>
        <button
          className="btn-ghost mt-3"
          onClick={() =>
            void addActivity({ type: 'report', employee: null, project: null, task: null, message: L('Hisobot yaratildi (Telegram arxitekturaga tayyor)', 'Report generated (Telegram-ready architecture)', 'Отчёт сформирован (архитектура готова к Telegram)') })
          }
        >
          {L('Hisobotni yuborishni test qilish', 'Test report dispatch', 'Тестовая отправка отчёта')}
        </button>
      </Panel>
    </div>
  );
}

function StatCard({ label, value, hint, icon, progress }: { label: string; value: string; hint?: string; icon?: React.ReactNode; progress?: number }) {
  return (
    <Panel className="p-4 panel-hover">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">{label}</span>
        {icon}
      </div>
      <div className="font-display text-2xl font-bold text-white">{value}</div>
      {hint && <div className="text-[11px] text-slate-500 mt-0.5">{hint}</div>}
      {progress !== undefined && <div className="mt-2"><ProgressBar value={progress} /></div>}
    </Panel>
  );
}

function Badge({ children, tone }: { children: React.ReactNode; tone: 'emerald' | 'sky' | 'slate' | 'amber' | 'red' }) {
  const tones = {
    emerald: 'bg-emerald-500/10 border-emerald-400/30 text-emerald-300',
    sky: 'bg-sky-500/10 border-sky-400/30 text-sky-300',
    slate: 'bg-night-700 border-slate-500/30 text-slate-300',
    amber: 'bg-amber-500/10 border-amber-400/30 text-amber-300',
    red: 'bg-red-500/10 border-red-400/30 text-red-300',
  };
  return <span className={`badge ${tones[tone]}`}>{children}</span>;
}
