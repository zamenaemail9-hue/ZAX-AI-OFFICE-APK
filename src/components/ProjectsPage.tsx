import { useState } from 'react';
import { Briefcase, Calendar, Pencil, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useUi } from '../store/uiStore';
import type { Priority, Project, ProjectStatus } from '../lib/types';
import { Avatar, Modal, Panel, PriorityBadge, ProgressBar, ProjectStatusBadge, SectionHeader } from './ui';

export function ProjectsPage() {
  const projects = useStore((s) => s.projects);
  const tasks = useStore((s) => s.tasks);
  const deleteProject = useStore((s) => s.deleteProject);
  const employees = useStore((s) => s.employees);
  const t = useUi((s) => s.t);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [filter, setFilter] = useState<'all' | ProjectStatus>('all');

  const filtered = projects.filter((p) => filter === 'all' || p.status === filter);

  return (
    <div>
      <SectionHeader
        title={t('proj.title')}
        subtitle={`${projects.length} · ${projects.filter((p) => p.status === 'active').length} ${t('proj.active')}`}
        action={
          <button
            className="btn-primary"
            onClick={() => {
              setEditing(null);
              setEditorOpen(true);
            }}
          >
            <Plus size={16} />
            {t('proj.new')}
          </button>
        }
      />

      <div className="flex gap-2 mb-5">
        {(['all', 'pending', 'active', 'completed'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${filter === f ? 'bg-neon/15 border-neon/50 text-white' : 'bg-night-700/40 border-neon/15 text-slate-400 hover:text-white'}`}
          >
            {f === 'all' ? t('common.all') : t(f === 'pending' ? 'proj.pending' : f === 'active' ? 'proj.active' : 'proj.completed')}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Panel className="p-10 text-center text-slate-500">
          <Briefcase className="mx-auto mb-3 text-slate-600" size={32} />
          {t('proj.empty')}
        </Panel>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((p) => {
            const projTasks = tasks.filter((task) => task.project_id === p.id);
            return (
              <Panel key={p.id} className="panel-hover p-5 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display font-semibold text-white leading-snug">{p.title}</h3>
                  <ProjectStatusBadge status={p.status} />
                </div>
                {p.description && <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{p.description}</p>}
                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  <PriorityBadge priority={p.priority} />
                  {p.deadline && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={11} />
                      {p.deadline}
                    </span>
                  )}
                  <span>
                    {projTasks.length} {t('proj.tasks')}
                  </span>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>{t('proj.progress')}</span>
                    <span className="text-neon-soft font-semibold">{p.progress}%</span>
                  </div>
                  <ProgressBar value={p.progress} />
                </div>
                {p.assignees.length > 0 && (
                  <div className="flex -space-x-2">
                    {p.assignees.map((slug) => {
                      const emp = employees.find((e) => e.slug === slug);
                      return emp ? <Avatar key={slug} employee={emp} size={24} ring={false} /> : null;
                    })}
                  </div>
                )}
                <div className="flex gap-2 mt-auto pt-2">
                  <button
                    className="btn-ghost flex-1 justify-center !py-1.5 text-xs"
                    onClick={() => {
                      setEditing(p);
                      setEditorOpen(true);
                    }}
                  >
                    <Pencil size={13} />
                    {t('proj.edit')}
                  </button>
                  <button
                    className="btn-danger"
                    onClick={() => {
                      if (window.confirm(t('proj.deleteConfirm'))) void deleteProject(p.id);
                    }}
                  >
                    <Trash2 size={13} />
                    {t('proj.delete')}
                  </button>
                </div>
              </Panel>
            );
          })}
        </div>
      )}

      <ProjectEditor open={editorOpen} onClose={() => setEditorOpen(false)} project={editing} />
    </div>
  );
}

function ProjectEditor({ open, onClose, project }: { open: boolean; onClose: () => void; project: Project | null }) {
  const createProject = useStore((s) => s.createProject);
  const updateProject = useStore((s) => s.updateProject);
  const employees = useStore((s) => s.employees);
  const t = useUi((s) => s.t);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('pending');
  const [priority, setPriority] = useState<Priority>('medium');
  const [deadline, setDeadline] = useState('');
  const [assignees, setAssignees] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const [key, setKey] = useState(0);

  // sync form when opening
  if (open && project && title !== project.title && key !== 1) {
    setTitle(project.title);
    setDescription(project.description);
    setStatus(project.status);
    setPriority(project.priority);
    setDeadline(project.deadline ?? '');
    setAssignees(project.assignees);
    setProgress(project.progress);
    setKey(1);
  }
  if (!open && key === 1) setKey(0);

  const submit = async () => {
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      description,
      status,
      priority,
      deadline: deadline || null,
      progress,
      assignees,
    };
    if (project) await updateProject(project.id, payload);
    else await createProject(payload);
    setTitle('');
    setDescription('');
    setAssignees([]);
    setProgress(0);
    setKey(0);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={project ? t('proj.edit') : t('proj.new')}>
      <div className="space-y-4">
        <div>
          <label className="label">{t('proj.titleField')}</label>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="label">{t('proj.desc')}</label>
          <textarea className="input min-h-[70px]" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">{t('proj.status')}</label>
            <select className="input" value={status} onChange={(e) => setStatus(e.target.value as ProjectStatus)}>
              <option value="pending">{t('proj.pending')}</option>
              <option value="active">{t('proj.active')}</option>
              <option value="completed">{t('proj.completed')}</option>
            </select>
          </div>
          <div>
            <label className="label">{t('proj.priority')}</label>
            <select className="input" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
              <option value="low">{t('task.priority.low')}</option>
              <option value="medium">{t('task.priority.medium')}</option>
              <option value="high">{t('task.priority.high')}</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">{t('proj.deadline')}</label>
            <input type="date" className="input" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          </div>
          <div>
            <label className="label">{t('proj.progress')} — {progress}%</label>
            <input type="range" min={0} max={100} value={progress} onChange={(e) => setProgress(Number(e.target.value))} className="w-full accent-purple-500" />
          </div>
        </div>
        <div>
          <label className="label">{t('proj.assignees')}</label>
          <div className="flex flex-wrap gap-2">
            {employees
              .filter((e) => e.slug !== 'ceo')
              .map((e) => {
                const on = assignees.includes(e.slug);
                return (
                  <button
                    key={e.slug}
                    onClick={() => setAssignees(on ? assignees.filter((s) => s !== e.slug) : [...assignees, e.slug])}
                    className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] font-medium border transition-colors ${on ? 'border-neon/60 bg-neon/15 text-white' : 'border-neon/15 bg-night-700/40 text-slate-400 hover:text-white'}`}
                  >
                    <Avatar employee={e} size={16} ring={false} />
                    {e.name}
                  </button>
                );
              })}
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button className="btn-primary flex-1 justify-center" onClick={() => void submit()} disabled={!title.trim()}>
            {t('proj.save')}
          </button>
          <button className="btn-ghost" onClick={onClose}>
            {t('proj.cancel')}
          </button>
        </div>
      </div>
    </Modal>
  );
}
