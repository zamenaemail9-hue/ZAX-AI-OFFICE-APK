import { useEffect, useMemo, useRef, useState } from 'react';
import { Send, ShieldAlert, Zap } from 'lucide-react';
import type { Employee, Message } from '../lib/types';
import { useStore, GROUP_CHANNEL, CEO_SLUG } from '../store/useStore';
import { useUi } from '../store/uiStore';
import { Avatar } from './ui';


function timeStr(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function ChatWindow({
  channel,
  title,
  subtitle,
  employee,
  group = false,
  compact = false,
}: {
  channel: string;
  title: string;
  subtitle?: string;
  employee?: Employee;
  group?: boolean;
  compact?: boolean;
}) {
  const messages = useStore((s) => s.messages);
  const sendMessage = useStore((s) => s.sendMessage);
  const employeeReply = useStore((s) => s.employeeReply);
  const managerReply = useStore((s) => s.managerReply);
  const aiLive = useStore((s) => s.aiLive);
  const aiError = useStore((s) => s.aiError);
  const clearAiError = useStore((s) => s.clearAiError);
  const setTyping = useStore((s) => s.setTyping);
  const typing = useStore((s) => s.typing);
  const addActivity = useStore((s) => s.addActivity);
  const employees = useStore((s) => s.employees);
  const tasks = useStore((s) => s.tasks);
  const lang = useUi((s) => s.lang);
  const t = useUi((s) => s.t);
  const [draft, setDraft] = useState('');
  const scroller = useRef<HTMLDivElement>(null);

  const channelMsgs = useMemo(
    () => messages.filter((m) => m.channel === channel).sort((a, b) => a.created_at.localeCompare(b.created_at)),
    [messages, channel]
  );

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' });
  }, [channelMsgs.length, channel]);

  const typingSlugs = Object.entries(typing)
    .filter(([slug, on]) => on && (group || slug === employee?.slug))
    .map(([slug]) => slug);

  const handleSend = async () => {
    const text = draft.trim();
    if (!text || Object.values(useStore.getState().typing).some(Boolean)) return;
    clearAiError();
    setDraft('');
    await sendMessage(channel, CEO_SLUG, text);
    await addActivity({ type: 'message', employee: group ? 'manager' : employee?.slug ?? null, project: null, task: null, message: text.slice(0, 80) });

    if (group) {
      setTyping('manager', true);
      clearAiError();
      try {
        // AI Manager via real Gemini; on failure the actual error is shown,
        // never a fabricated reply.
        await managerReply(text);
      } catch {
        // error state is surfaced through aiError banner
      } finally {
        setTyping('manager', false);
      }
    } else if (employee) {
      setTyping(employee.slug, true);
      try {
        await employeeReply(channel, employee.slug, text);
      } finally {
        setTyping(employee.slug, false);
      }
    }
  };

  const avgProgress = (slug: string): number => {
    const mine = tasks.filter((task) => task.assignee === slug && task.status !== 'completed');
    if (!mine.length) return undefined as unknown as number;
    return Math.round(mine.reduce((s, task) => s + task.progress, 0) / mine.length);
  };

  const quickActions = employee
    ? [
        {
          label: t('chat.instruction'),
          template:
            lang === 'ru'
              ? 'Задача для вас: '
              : lang === 'en'
                ? 'Task for you: '
                : 'Sizga topshiriq: ',
        },
        {
          label: t('chat.askProgress'),
          template:
            lang === 'ru' ? 'Какой у вас прогресс?' : lang === 'en' ? 'What is your progress?' : 'Holatingiz qanday?',
        },
      ]
    : [];

  const senderName = (sender: string): { name: string; color: string } => {
    if (sender === CEO_SLUG) return { name: useStore.getState().ceoName(), color: '#facc15' };
    const emp = employees.find((e) => e.slug === sender);
    return { name: emp?.name ?? sender, color: emp?.color ?? '#a855f7' };
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-neon/15 shrink-0">
        {employee ? (
          <Avatar employee={employee} size={38} />
        ) : (
          <div className="w-9 h-9 rounded-full bg-neon/15 border border-neon/40 flex items-center justify-center">
            <Send size={15} className="text-neon-soft" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="font-display font-semibold text-white text-sm truncate">{title}</div>
          <div className="text-[11px] text-slate-400 truncate">
            {typingSlugs.length > 0
              ? `${typingSlugs.map((s) => employees.find((e) => e.slug === s)?.name ?? s).join(', ')} ${t('chat.typing')}`
              : subtitle}
          </div>
        </div>
        <span className={`badge ${aiLive ? 'bg-emerald-500/10 border-emerald-400/40 text-emerald-300' : 'bg-neon/10 border-neon/30 text-neon-soft'}`}>
          <ShieldAlert size={11} />
          {aiLive ? 'LIVE AI' : t('app.demoBadge')}
        </span>
      </div>

      {/* messages */}
      <div ref={scroller} className={`flex-1 overflow-y-auto px-4 py-4 space-y-3 min-h-0 ${compact ? 'max-h-[46vh]' : ''}`}>
        {channelMsgs.length === 0 && (
          <div className="h-full flex items-center justify-center text-sm text-slate-500">{t('chat.select')}</div>
        )}
        {channelMsgs.map((m: Message) => {
          const mine = m.sender === CEO_SLUG;
          const meta = senderName(m.sender);
          return (
            <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] flex ${mine ? 'flex-row-reverse' : ''} gap-2`}>
                {!mine && <Avatar employee={{ ...(employee ?? employees[1]), slug: m.sender, name: meta.name, color: meta.color }} size={26} ring={false} />}
                <div>
                  {!mine && <div className="text-[10px] font-semibold mb-0.5" style={{ color: meta.color }}>{meta.name}{m.demo ? ' · DEMO' : ' · AI / system'}</div>}
                  <div
                    className={`px-3.5 py-2 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words ${mine ? 'bg-neon text-white rounded-br-md' : 'bg-night-700/80 border border-neon/15 text-slate-200 rounded-bl-md'}`}
                  >
                    {m.body}
                  </div>
                  <div className={`text-[10px] text-slate-500 mt-0.5 ${mine ? 'text-right' : ''}`}>{timeStr(m.created_at)}</div>
                </div>
              </div>
            </div>
          );
        })}
        {typingSlugs.length > 0 && (
          <div className="flex gap-1.5 px-2 py-1.5 w-fit rounded-full bg-night-700/70 border border-neon/15">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="h-1.5 w-1.5 rounded-full bg-neon-soft animate-typing"
                style={{ animationDelay: `${i * 0.18}s` }}
              />
            ))}
          </div>
        )}
      </div>

      {aiError && (
        <div className="px-4 pb-2 shrink-0">
          <div className="rounded-xl bg-red-500/10 border border-red-400/40 text-red-300 text-xs px-3 py-2">
            Gemini API error: {aiError}
          </div>
        </div>
      )}

      {/* quick actions + input */}
      <div className="px-4 pb-3 pt-1 border-t border-neon/15 shrink-0 space-y-2">
        {quickActions.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {quickActions.map((qa) => (
              <button
                key={qa.label}
                onClick={() => setDraft(qa.template)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-night-700/70 border border-neon/20 text-neon-soft hover:border-neon/50 hover:text-white transition-colors"
              >
                <Zap size={10} />
                {qa.label}
              </button>
            ))}
          </div>
        )}
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void handleSend();
          }}
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t('chat.placeholder')}
            className="input flex-1"
          />
          <button type="submit" className="btn-primary" disabled={!draft.trim() || Object.values(typing).some(Boolean)} aria-label={t('chat.send')}>
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}

export function EmployeeChatList({ activeSlug, onSelect }: { activeSlug: string | null; onSelect: (slug: string) => void }) {
  const employees = useStore((s) => s.employees);
  const messages = useStore((s) => s.messages);
  const typing = useStore((s) => s.typing);
  const ceoName = useStore((s) => s.ceoName);
  const t = useUi((s) => s.t);
  const list = employees.filter((e) => e.slug !== 'ceo');

  const lastFor = (slug: string): Message | undefined =>
    messages.filter((m) => m.channel === slug).sort((a, b) => b.created_at.localeCompare(a.created_at))[0];

  const preview = (m: Message | undefined): string => {
    if (!m) return t('emp.noTasks');
    if (m.sender === CEO_SLUG) return `${ceoName()}: ${m.body}`;
    return m.body;
  };

  return (
    <div className="h-full overflow-y-auto divide-y divide-neon/10">
      {list.map((e) => {
        const last = lastFor(e.slug);
        const isTyping = Boolean(typing[e.slug]);
        const active = activeSlug === e.slug;
        return (
          <button
            key={e.slug}
            onClick={() => onSelect(e.slug)}
            className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${active ? 'bg-neon/10 border-l-2 border-neon' : 'hover:bg-night-700/40 border-l-2 border-transparent'}`}
          >
            <Avatar employee={e} size={38} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm text-white truncate">{e.name}</span>
                {last && <span className="text-[10px] text-slate-500 shrink-0">{timeStr(last.created_at)}</span>}
              </div>
              <div className="text-xs text-slate-400 truncate">
                {isTyping ? <span className="text-neon-soft">{t('chat.typing')}</span> : preview(last)}
              </div>
            </div>
            <span className={`h-2 w-2 rounded-full shrink-0 ${e.status === 'working' ? 'bg-green-400 animate-pulse-glow' : e.status === 'idle' ? 'bg-slate-500' : 'bg-amber-400'}`} />
          </button>
        );
      })}
    </div>
  );
}
