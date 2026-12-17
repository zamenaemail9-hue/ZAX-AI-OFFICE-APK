import { useEffect } from 'react';
import { Activity, Briefcase, Building2, LayoutGrid, ListTodo, MessageSquare, Settings as SettingsIcon, Users } from 'lucide-react';
import { useUi } from './store/uiStore';
import { useStore } from './store/useStore';
import { OfficeScene } from './components/office/OfficeScene';
import { CommandCenter } from './components/CommandCenter';
import { EmployeesPage, EmployeeProfileModal } from './components/EmployeesPage';
import { PrivateChatsPage, GroupChatPage } from './components/ChatsPages';
import { ProjectsPage } from './components/ProjectsPage';
import { TasksPage } from './components/TasksPage';
import { ActivityPage } from './components/ActivityPage';
import { ReportsPage } from './components/ReportsPage';
import { AutoWork } from './components/AutoWork';
import { SettingsPage } from './components/SettingsPage';

const NAV = [
  { id: 'office', icon: Building2, key: 'nav.office' },
  { id: 'employees', icon: Users, key: 'nav.employees' },
  { id: 'chats', icon: MessageSquare, key: 'nav.chats' },
  { id: 'group', icon: LayoutGrid, key: 'nav.group' },
  { id: 'projects', icon: Briefcase, key: 'nav.projects' },
  { id: 'tasks', icon: ListTodo, key: 'nav.tasks' },
  { id: 'activity', icon: Activity, key: 'nav.activity' },
  { id: 'reports', icon: null, key: 'nav.reports' },
  { id: 'settings', icon: SettingsIcon, key: 'nav.settings' },
] as const;

function NavIcon({ id, icon }: { id: string; icon: typeof Building2 | null }) {
  if (id === 'reports') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 3v18h18" />
        <rect x="7" y="12" width="3" height="6" />
        <rect x="12" y="8" width="3" height="10" />
        <rect x="17" y="4" width="3" height="14" />
      </svg>
    );
  }
  const Icon = icon ?? Building2;
  return <Icon size={16} />;
}

export default function App() {
  const page = useUi((s) => s.page);
  const setPage = useUi((s) => s.setPage);
  const t = useUi((s) => s.t);
  const lang = useUi((s) => s.lang);
  const load = useStore((s) => s.load);
  const aiLive = useStore((s) => s.aiLive);
  const aiChecking = useStore((s) => s.aiChecking);
  const settings = useStore((s) => s.settings);
  const profileEmployee = useUi((s) => s.profileEmployee);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    useUi.getState().setLang(settings.language);
  }, [settings.language]);

  return (
    <div className="min-h-screen bg-night-950 relative">
      {/* ambient background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-neon/8 blur-[140px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full bg-neon-dim/10 blur-[120px]" />
      </div>

      {/* header */}
      <header className="sticky top-0 z-40 glass-strong border-b border-neon/15">
        <div className="max-w-[1600px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
          <button className="flex items-center gap-3" onClick={() => setPage('office')}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-neon to-neon-dim flex items-center justify-center shadow-neon-sm">
              <span className="font-display font-bold text-white text-sm">Z</span>
            </div>
            <div className="text-left">
              <div className="font-display font-bold text-white tracking-wide leading-none">{t('app.name')}</div>
              <div className="text-[10px] text-slate-400 mt-0.5">{t('app.tagline')}</div>
            </div>
          </button>
          <div className="flex items-center gap-3">
            <span
              className={`hidden sm:inline-flex badge ${aiChecking ? 'bg-night-700 border-slate-500/40 text-slate-300' : aiLive ? 'bg-emerald-500/10 border-emerald-400/40 text-emerald-300' : 'bg-amber-500/10 border-amber-400/40 text-amber-300'}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${aiChecking ? 'bg-slate-400' : aiLive ? 'bg-emerald-400' : 'bg-amber-400'} ${aiChecking ? '' : 'animate-pulse-glow'}`} />
              {aiChecking ? '...' : aiLive ? 'LIVE AI' : t('app.demoBadge')}
            </span>
            <div className="flex gap-1">
              {(['uz', 'en', 'ru'] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => void useStore.getState().updateSettings({ language: l })}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors ${lang === l ? 'bg-neon/20 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* nav */}
      <nav className="sticky top-16 z-30 glass-strong border-b border-neon/10">
        <div className="max-w-[1600px] mx-auto px-4 lg:px-6 flex gap-1 overflow-x-auto">
          {NAV.map((item) => (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors ${
                page === item.id
                  ? 'border-neon text-white'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <NavIcon id={item.id} icon={item.icon} />
              {t(item.key)}
            </button>
          ))}
        </div>
      </nav>

      <main className="max-w-[1600px] mx-auto px-4 lg:px-6 py-6 relative z-10">
        <AutoWork visible={['office','tasks','reports'].includes(page)} />
        {page === 'office' && (
          <div className="space-y-6">
            <div>
              <h1 className="font-display text-2xl md:text-3xl font-bold text-white tracking-tight">{t('office.title')}</h1>
              <p className="text-sm text-slate-400 mt-1">{t('office.subtitle')}</p>
            </div>
            <OfficeScene />
            <CommandCenter />
          </div>
        )}
        {page === 'employees' && <EmployeesPage />}
        {page === 'chats' && <PrivateChatsPage />}
        {page === 'group' && <GroupChatPage />}
        {page === 'projects' && <ProjectsPage />}
        {page === 'tasks' && <TasksPage />}
        {page === 'activity' && <ActivityPage />}
        {page === 'reports' && <ReportsPage />}
        {page === 'settings' && <SettingsPage />}
      </main>

      {profileEmployee && <EmployeeProfileModal />}
    </div>
  );
}
