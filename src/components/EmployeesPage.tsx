import { Briefcase, MessageSquare, Upload } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useUi } from '../store/uiStore';
import { Avatar, Panel, ProgressBar, SectionHeader, StatusBadge, TaskStatusBadge, PriorityBadge } from './ui';

export function EmployeesPage() {
  const employees = useStore((s) => s.employees);
  const tasks = useStore((s) => s.tasks);
  const projects = useStore((s) => s.projects);
  const openProfile = useUi((s) => s.openProfile);
  const openChat = useUi((s) => s.openChat);
  const lang = useUi((s) => s.lang);
  const t = useUi((s) => s.t);
  const employeeTitle = useStore((s) => s.employeeTitle);
  const employeeRole = useStore((s) => s.employeeRole);

  const ceo = employees.find((e) => e.slug === 'ceo');
  const staff = employees.filter((e) => e.slug !== 'ceo');

  return (
    <div>
      <SectionHeader title={t('emp.title')} subtitle={t('emp.subtitle')} />

      {ceo && (
        <Panel className="p-5 mb-6 border-yellow-400/30 flex flex-wrap items-center gap-4">
          <Avatar employee={ceo} size={56} />
          <div className="flex-1 min-w-[180px]">
            <div className="font-display font-bold text-white">{useStore.getState().settings.ceo_name}</div>
            <div className="text-xs text-yellow-300/90 font-semibold tracking-wider uppercase">{employeeTitle(ceo, lang)}</div>
          </div>
          <div className="flex gap-2">
            <button className="btn-ghost !text-xs" onClick={() => openProfile('ceo')}>
              <Briefcase size={13} />
              {t('emp.viewProfile')}
            </button>
          </div>
        </Panel>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5 gap-4">
        {staff.map((e) => {
          const myTasks = tasks.filter((task) => task.assignee === e.slug);
          const done = myTasks.filter((task) => task.status === 'completed').length;
          const activeProjects = projects.filter((p) => p.assignees.includes(e.slug));
          return (
            <Panel key={e.slug} className="panel-hover p-5 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <Avatar employee={e} size={46} />
                <div className="min-w-0">
                  <div className="font-display font-semibold text-white truncate">{e.name}</div>
                  <div className="text-[11px] font-medium truncate" style={{ color: e.color }}>
                    {employeeTitle(e, lang)}
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{employeeRole(e, lang)}</p>
              <div className="flex items-center justify-between">
                <StatusBadge status={e.status} />
                <span className="text-[11px] text-slate-500">
                  {done}/{myTasks.length} {t('nav.tasks').toLowerCase()}
                </span>
              </div>
              <ProgressBar
                value={myTasks.length ? Math.round((done / myTasks.length) * 100) : 0}
                color={e.color}
              />
              {activeProjects.length > 0 && (
                <div className="text-[10px] text-slate-500 truncate">
                  {activeProjects.slice(0, 2).map((p) => p.title).join(' · ')}
                </div>
              )}
              <div className="flex gap-2 mt-auto pt-1">
                <button className="btn-ghost flex-1 justify-center !py-1.5 !text-xs" onClick={() => openProfile(e.slug)}>
                  <Briefcase size={12} />
                  {t('emp.viewProfile')}
                </button>
                <button className="btn-primary flex-1 justify-center !py-1.5 !text-xs" onClick={() => openChat(e.slug)}>
                  <MessageSquare size={12} />
                  {t('emp.openChat')}
                </button>
              </div>
            </Panel>
          );
        })}
      </div>
    </div>
  );
}

export function EmployeeProfileModal() {
  const profileEmployee = useUi((s) => s.profileEmployee);
  const closeProfile = useUi((s) => s.closeProfile);
  const openChat = useUi((s) => s.openChat);
  const employees = useStore((s) => s.employees);
  const tasks = useStore((s) => s.tasks);
  const projects = useStore((s) => s.projects);
  const updateEmployee = useStore((s) => s.updateEmployee);
  const lang = useUi((s) => s.lang);
  const t = useUi((s) => s.t);
  const employeeTitle = useStore((s) => s.employeeTitle);
  const employeeRole = useStore((s) => s.employeeRole);

  const e = employees.find((x) => x.slug === profileEmployee);
  if (!e) return null;

  const myTasks = tasks.filter((task) => task.assignee === e.slug);
  const myProjects = projects.filter((p) => p.assignees.includes(e.slug));
  const isCeo = e.slug === 'ceo';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={closeProfile} />
      <div className="relative panel glass-strong w-full max-w-2xl max-h-[88vh] overflow-y-auto p-6 border-neon/30 shadow-neon-lg">
        <button onClick={closeProfile} className="absolute top-4 right-4 p-2 rounded-lg hover:bg-night-700 text-slate-400 hover:text-white transition-colors" aria-label={t('common.close')}>
          ✕
        </button>

        <div className="flex items-center gap-4 mb-5">
          <Avatar employee={e} size={72} />
          <div>
            <h2 className="font-display text-xl font-bold text-white">{e.name}</h2>
            <div className="text-sm font-semibold" style={{ color: e.color }}>
              {employeeTitle(e, lang)}
            </div>
            <div className="mt-1.5">
              <StatusBadge status={e.status} />
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed mb-5">{employeeRole(e, lang)}</p>

        {!isCeo && (
          <div className="flex flex-wrap gap-2 mb-5">
            {(['idle', 'working', 'thinking', 'waiting_approval', 'completed', 'blocked'] as const).map((s) => (
              <button
                key={s}
                onClick={() => void updateEmployee(e.slug, { status: s })}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border transition-colors ${e.status === s ? 'bg-neon/20 border-neon/60 text-white' : 'border-neon/15 text-slate-400 hover:text-white'}`}
              >
                {t(s === 'waiting_approval' ? 'status.waiting' : `status.${s}`)}
              </button>
            ))}
          </div>
        )}

        {isCeo && (
          <div className="mb-5">
            <label className="label">{t('set.ceoPhoto')}</label>
            <label className="btn-ghost cursor-pointer gap-2">
              <Upload size={14} />
              {e.avatar_url ? t('set.uploaded') : t('set.ceoPhotoHint')}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(ev) => {
                  const file = ev.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    void updateEmployee('ceo', { avatar_url: String(reader.result) });
                    void useStore.getState().updateSettings({ ceo_photo_url: String(reader.result) });
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </label>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">{t('emp.tasks')}</h3>
            {myTasks.length === 0 ? (
              <p className="text-xs text-slate-500">{t('emp.noTasks')}</p>
            ) : (
              <div className="space-y-2">
                {myTasks.slice(0, 6).map((task) => (
                  <div key={task.id} className="rounded-xl bg-night-900/70 border border-neon/10 px-3 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-white truncate">{task.title}</span>
                      <TaskStatusBadge status={task.status} />
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <PriorityBadge priority={task.priority} />
                      {task.deadline && <span className="text-[10px] text-slate-500">{task.deadline}</span>}
                    </div>
                    <div className="mt-1.5">
                      <ProgressBar value={task.progress} color={e.color} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">{t('emp.history')}</h3>
            {myProjects.length === 0 ? (
              <p className="text-xs text-slate-500">{t('proj.empty')}</p>
            ) : (
              <div className="space-y-2">
                {myProjects.slice(0, 6).map((p) => (
                  <div key={p.id} className="rounded-xl bg-night-900/70 border border-neon/10 px-3 py-2">
                    <div className="text-xs text-white truncate">{p.title}</div>
                    <div className="text-[10px] text-slate-500">{p.progress}%</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {!isCeo && (
          <button className="btn-primary w-full justify-center mt-5" onClick={() => openChat(e.slug)}>
            <MessageSquare size={15} />
            {t('emp.openChat')}
          </button>
        )}
      </div>
    </div>
  );
}
