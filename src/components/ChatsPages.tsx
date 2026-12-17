import { useState } from 'react';
import { Users } from 'lucide-react';
import { ChatWindow, EmployeeChatList } from './Chat';
import { useStore } from '../store/useStore';
import { useUi } from '../store/uiStore';

export function PrivateChatsPage() {
  const employees = useStore((s) => s.employees);
  const t = useUi((s) => s.t);
  const lang = useUi((s) => s.lang);
  const [activeSlug, setActiveSlug] = useState<string | null>('manager');
  const active = employees.find((e) => e.slug === activeSlug);
  const subtitle = active
    ? useStore.getState().employeeTitle(active, lang)
    : undefined;

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-white tracking-tight">{t('chat.title')}</h1>
        <p className="text-sm text-slate-400 mt-1">{t('emp.subtitle')}</p>
      </div>
      <div className="panel overflow-hidden grid grid-cols-1 md:grid-cols-[300px_1fr] h-[calc(100vh-240px)] min-h-[440px]">
        <div className="border-b md:border-b-0 md:border-r border-neon/15 min-h-0">
          <EmployeeChatList activeSlug={activeSlug} onSelect={setActiveSlug} />
        </div>
        <div className="min-h-0">
          {active ? (
            <ChatWindow channel={active.slug} title={active.name} subtitle={subtitle} employee={active} />
          ) : (
            <div className="h-full flex items-center justify-center text-slate-500 text-sm">{t('chat.select')}</div>
          )}
        </div>
      </div>
    </div>
  );
}

export function GroupChatPage() {
  const employees = useStore((s) => s.employees);
  const t = useUi((s) => s.t);
  const manager = employees.find((e) => e.slug === 'manager');
  const lang = useUi((s) => s.lang);
  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-white tracking-tight">{t('chat.groupTitle')}</h1>
        <p className="text-sm text-slate-400 mt-1 flex items-center gap-2">
          <Users size={14} className="text-neon-bright" />
          10 {t('nav.employees')} · AI Manager {lang === 'ru' ? 'координирует' : lang === 'en' ? 'coordinates the team' : 'koordinatsiya qiladi'}
        </p>
      </div>
      <div className="panel overflow-hidden h-[calc(100vh-240px)] min-h-[440px]">
        <ChatWindow channel="group" title={t('chat.groupTitle')} subtitle={manager?.name ?? 'AI Manager'} group />
      </div>
    </div>
  );
}
