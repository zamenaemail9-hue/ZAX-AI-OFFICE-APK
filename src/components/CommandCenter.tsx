import { useState } from 'react';
import { Command, Rocket, ShieldCheck, Users } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useUi } from '../store/uiStore';
import { Panel, SectionHeader, Avatar } from './ui';
import { classifyInstruction, intentFor, localizedProjectName, localizedTask } from '../lib/demoAI';

const EXAMPLE_KEYS = ['cmd.ex1', 'cmd.ex2', 'cmd.ex3', 'cmd.ex4', 'cmd.ex5', 'cmd.ex6'];

export function CommandCenter() {
  const dispatchInstruction = useStore((s) => s.dispatchInstruction);
  const tasks = useStore((s) => s.tasks);
  const employees = useStore((s) => s.employees);
  const updateTask = useStore((s) => s.updateTask);
  const approveTask = useStore((s) => s.approveTask);
  const lang = useUi((s) => s.lang);
  const t = useUi((s) => s.t);
  const [instruction, setInstruction] = useState('');
  const [sent, setSent] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const plan = instruction.trim().length > 3 ? classifyInstruction(instruction) : null;
  const intent = instruction.trim().length > 3 ? intentFor(instruction) : null;

  const waiting = tasks.filter((task) => task.status === 'waiting_approval');

  const dispatch = async () => {
    const text = instruction.trim();
    if (text.length < 3 || busy) return;
    setBusy(true); setError('');
    try { await dispatchInstruction(text); } catch (e) { setError(e instanceof Error ? e.message : 'AI error'); return; } finally { setBusy(false); }
    setSent(text);
    setInstruction('');
    window.setTimeout(() => setSent(''), 6000);
  };

  return (
    <div className="space-y-6">
      <Panel className="p-6 border-neon/30 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-neon/10 blur-3xl pointer-events-none" />
        <div className="flex items-center gap-3 mb-1">
          <div className="p-2.5 rounded-xl bg-neon/15 border border-neon/40">
            <Command size={20} className="text-neon-bright" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-white">{t('cmd.title')}</h2>
            <p className="text-xs text-slate-400">{t('cmd.subtitle')}</p>
          </div>
        </div>

        <div className="mt-4 flex flex-col md:flex-row gap-3">
          <textarea
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            placeholder={t('cmd.placeholder')}
            className="input min-h-[64px] flex-1 resize-none"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void dispatch();
              }
            }}
          />
          <button className="btn-primary self-end" onClick={() => void dispatch()} disabled={busy || instruction.trim().length < 3}>
            <Rocket size={16} />
            {t('cmd.dispatch')}
          </button>
        </div>

        {error && <p className="text-xs text-red-300 mt-2">{error}</p>}
        {sent && (
          <div className="mt-3 flex items-center gap-2 text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 rounded-xl px-3 py-2">
            <ShieldCheck size={14} />
            {lang === 'ru'
              ? `Ko'rsatma yuborildi: "${sent}" — AI Menejer vazifalarni taqsimladi.`
              : lang === 'en'
                ? `Instruction dispatched: "${sent}" — AI Manager distributed the tasks.`
                : `Ko‘rsatma yuborildi: "${sent}" — AI Menejer vazifalarni taqsimladi.`}
          </div>
        )}

        {plan && intent && (
          <div className="mt-4 rounded-xl border border-neon/20 bg-night-900/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-neon-soft mb-3">
              <Users size={13} />
              {t('cmd.recommend')} (demo): {localizedProjectName(intent, lang)}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {plan.assignments.map((a) => {
                const emp = employees.find((e) => e.slug === a.slug);
                if (!emp) return null;
                return (
                  <div key={a.slug} className="flex items-center gap-2 rounded-lg bg-night-700/60 border border-neon/10 px-2.5 py-2">
                    <Avatar employee={emp} size={24} ring={false} />
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-white truncate">{emp.name}</div>
                      <div className="text-[10px] text-slate-400 truncate">{localizedTask(intent, a.slug, lang)}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold mb-2">{t('cmd.examples')}</div>
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_KEYS.map((key) => (
              <button
                key={key}
                onClick={() => setInstruction(t(key))}
                className="px-3 py-1.5 rounded-xl text-[11px] font-medium bg-night-700/60 border border-neon/15 text-slate-300 hover:border-neon/50 hover:text-white transition-colors"
              >
                {t(key)}
              </button>
            ))}
          </div>
        </div>
      </Panel>

      <Panel className="p-5 border-amber-400/25">
        <h3 className="font-display font-semibold text-white mb-3 flex items-center gap-2">
          <ShieldCheck size={16} className="text-amber-300" />
          {t('cmd.needsApproval')} ({waiting.length})
        </h3>
        {waiting.length === 0 ? (
          <p className="text-xs text-slate-500">{t('act.empty')}</p>
        ) : (
          <div className="space-y-2">
            {waiting.map((task) => {
              const emp = employees.find((e) => e.slug === task.assignee);
              return (
                <div key={task.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-night-900/60 border border-neon/10 px-3 py-2.5">
                  {emp && <Avatar employee={emp} size={26} ring={false} />}
                  <div className="min-w-0 flex-1">
                    <div className="text-sm text-white truncate">{task.title}</div>
                    <div className="text-[11px] text-slate-500">{emp?.name} · {task.progress}%</div>
                  </div>
                  <button className="btn-primary !px-3 !py-1.5 !text-xs" onClick={() => void approveTask(task.id)}>
                    {t('task.approve')}
                  </button>
                  <button
                    className="btn-ghost !px-3 !py-1.5 !text-xs"
                    onClick={() => void updateTask(task.id, { status: 'pending' })}
                  >
                    {t('task.reject')}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </Panel>
    </div>
  );
}
