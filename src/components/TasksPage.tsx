import { saveText } from '../lib/nativeBridge';
import { useState } from 'react';
import { Check, Clock, Flag, Plus, StickyNote, Trash2, Undo2, Ban } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useUi } from '../store/uiStore';
import type { Priority, Task, TaskStatus } from '../lib/types';
import { Avatar, Modal, Panel, PriorityBadge, ProgressBar, SectionHeader, TaskStatusBadge } from './ui';

const COLUMNS: TaskStatus[] = ['pending', 'working', 'waiting_approval', 'completed', 'blocked'];

export function TasksPage() {
  const tasks = useStore((s) => s.tasks);
  const runTask = useStore((s) => s.runTask);
  const runningTask = useStore((s) => s.runningTask);
  const aiError = useStore((s) => s.aiError);
  const lang = useUi((s) => s.lang);
  const employees = useStore((s) => s.employees);
  const projects = useStore((s) => s.projects);
  const updateTask = useStore((s) => s.updateTask);
  const approveTask = useStore((s) => s.approveTask);
  const sendBackTask = useStore((s) => s.sendBackTask);
  const deleteTask = useStore((s) => s.deleteTask);
  const addNote = useStore((s) => s.updateTask);
  const t = useUi((s) => s.t);
  const [editorOpen, setEditorOpen] = useState(false);
  const [filterAssignee, setFilterAssignee] = useState<string>('all');
  const [noteFor, setNoteFor] = useState<Task | null>(null);
  const [noteText, setNoteText] = useState('');

  const filtered = tasks.filter((task) => filterAssignee === 'all' || task.assignee === filterAssignee);

  return (
    <div>
      <SectionHeader
        title={t('task.title')}
        action={
          <div className="flex items-center gap-3">
            <select className="input !w-auto text-xs" value={filterAssignee} onChange={(e) => setFilterAssignee(e.target.value)}>
              <option value="all">{t('common.all')}</option>
              {employees.filter((e) => e.slug !== 'ceo').map((e) => (
                <option key={e.slug} value={e.slug}>
                  {e.name}
                </option>
              ))}
            </select>
            <button className="btn-primary" onClick={() => setEditorOpen(true)}>
              <Plus size={16} />
              {t('task.new')}
            </button>
          </div>
        }
      />

      {aiError && <p className="text-red-300 text-xs mb-3">{aiError}</p>}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        {COLUMNS.map((col) => {
          const colTasks = filtered.filter((task) => task.status === col);
          return (
            <div key={col} className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <TaskStatusBadge status={col} />
                <span className="text-xs text-slate-500 font-semibold">{colTasks.length}</span>
              </div>
              {colTasks.map((task) => {
                const emp = employees.find((e) => e.slug === task.assignee);
                const project = projects.find((p) => p.id === task.project_id);
                return (
                  <Panel key={task.id} className="panel-hover p-4 space-y-2.5">
                    <h4 className="text-sm font-semibold text-white leading-snug">{task.title}</h4>
                    <div className="flex items-center gap-2">
                      {emp && <Avatar employee={emp} size={20} ring={false} />}
                      <span className="text-[11px] text-slate-400">{emp?.name}</span>
                      <PriorityBadge priority={task.priority} />
                    </div>
                    {project && <div className="text-[10px] text-neon-soft/80 flex items-center gap-1"><Flag size={9} />{project.title}</div>}
                    {task.deadline && (
                      <div className="text-[10px] text-slate-500 flex items-center gap-1">
                        <Clock size={9} />
                        {task.deadline}
                      </div>
                    )}
                    {task.progress > 0 && task.status !== 'completed' && (
                      <ProgressBar value={task.progress} color={emp?.color} />
                    )}
                    {task.notes && (
                      <div className="text-[10px] text-slate-400 bg-night-900/70 rounded-lg px-2 py-1.5 border border-neon/10 whitespace-pre-wrap break-words max-h-72 overflow-y-auto">{task.notes}</div>
                    )}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {task.notes && <button className="btn-ghost !px-2 !py-1 !text-[11px]" onClick={()=>{saveText(`ZAX-task-${task.id}.md`,`# ${task.title}\n\n${task.notes}`,'text/markdown;charset=utf-8');}}>↓ {lang==='ru'?'Скачать результат':lang==='en'?'Download result':'Natijani yuklash'}</button>}
                      {task.status === 'waiting_approval' && (
                        <>
                          <button className="btn-primary !px-2 !py-1 !text-[11px]" onClick={() => void approveTask(task.id)}>
                            <Check size={11} />
                            {t('task.approve')}
                          </button>
                          <button className="btn-ghost !px-2 !py-1 !text-[11px]" onClick={() => void sendBackTask(task.id)}>
                            <Undo2 size={11} />
                            {t('task.reject')}
                          </button>
                        </>
                      )}
                      {['pending','working','blocked'].includes(task.status) && (
                        <button className="btn-primary !px-2 !py-1 !text-[11px]" disabled={runningTask !== null} onClick={() => void runTask(task.id)}>
                          {runningTask === task.id ? 'AI…' : lang === 'en' ? 'Run AI draft' : lang === 'ru' ? 'Запустить AI' : 'AI bilan bajarish'}
                        </button>
                      )}
                      {task.status !== 'blocked' && task.status !== 'completed' && task.status !== 'waiting_approval' && runningTask !== task.id && (
                        <button
                          className="btn-ghost !px-2 !py-1 !text-[11px]"
                          onClick={() => void updateTask(task.id, { status: 'blocked' as TaskStatus })}
                        >
                          <Ban size={11} />
                          {t('task.block')}
                        </button>
                      )}
                      {task.status === 'blocked' && (
                        <button
                          className="btn-ghost !px-2 !py-1 !text-[11px]"
                          onClick={() => void updateTask(task.id, { status: 'pending' as TaskStatus })}
                        >
                          <Undo2 size={11} />
                          {t('task.unblock')}
                        </button>
                      )}
                      <button
                        className="btn-ghost !px-2 !py-1 !text-[11px]"
                        onClick={() => {
                          setNoteFor(task);
                          setNoteText(task.notes);
                        }}
                      >
                        <StickyNote size={11} />
                        {t('task.addNote')}
                      </button>
                      <button className="btn-danger !px-2 !py-1" disabled={runningTask === task.id} onClick={() => void deleteTask(task.id)}>
                        <Trash2 size={11} />
                      </button>
                    </div>
                    {task.history.length > 1 && (
                      <div className="text-[10px] text-slate-500 border-t border-neon/10 pt-2 space-y-0.5">
                        {task.history.slice(-3).map((h, i) => (
                          <div key={i} className="flex justify-between gap-2">
                            <span>{h.label}</span>
                            <span>{new Date(h.at).toLocaleDateString()}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </Panel>
                );
              })}
              {colTasks.length === 0 && (
                <div className="panel p-4 text-center text-[11px] text-slate-600">{t('task.empty')}</div>
              )}
            </div>
          );
        })}
      </div>

      <TaskEditor open={editorOpen} onClose={() => setEditorOpen(false)} />

      <Modal open={Boolean(noteFor)} onClose={() => setNoteFor(null)} title={t('task.notes')}>
        <textarea className="input min-h-[100px]" value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder={t('task.addNote')} />
        <div className="flex gap-3 pt-4">
          <button
            className="btn-primary flex-1 justify-center"
            onClick={async () => {
              if (noteFor) await addNote(noteFor.id, { notes: noteText });
              setNoteFor(null);
            }}
          >
            {t('common.save')}
          </button>
          <button className="btn-ghost" onClick={() => setNoteFor(null)}>
            {t('common.cancel')}
          </button>
        </div>
      </Modal>
    </div>
  );
}

function TaskEditor({ open, onClose }: { open: boolean; onClose: () => void }) {
  const createTask = useStore((s) => s.createTask);
  const employees = useStore((s) => s.employees);
  const projects = useStore((s) => s.projects);
  const t = useUi((s) => s.t);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignee, setAssignee] = useState('manager');
  const [projectId, setProjectId] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [deadline, setDeadline] = useState('');
  const [status, setStatus] = useState<TaskStatus>('pending');

  const submit = async () => {
    if (!title.trim()) return;
    await createTask({
      title: title.trim(),
      description,
      assignee,
      project_id: projectId || null,
      priority,
      deadline: deadline || null,
      status,
    });
    setTitle('');
    setDescription('');
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={t('task.new')}>
      <div className="space-y-4">
        <div>
          <label className="label">{t('task.titleField')}</label>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="label">{t('task.desc')}</label>
          <textarea className="input min-h-[70px]" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">{t('task.assignee')}</label>
            <select className="input" value={assignee} onChange={(e) => setAssignee(e.target.value)}>
              {employees.filter((e) => e.slug !== 'ceo').map((e) => (
                <option key={e.slug} value={e.slug}>
                  {e.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">{t('task.project')}</label>
            <select className="input" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
              <option value="">{t('task.none')}</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="label">{t('task.priority')}</label>
            <select className="input" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
              <option value="low">{t('task.priority.low')}</option>
              <option value="medium">{t('task.priority.medium')}</option>
              <option value="high">{t('task.priority.high')}</option>
            </select>
          </div>
          <div>
            <label className="label">{t('task.deadline')}</label>
            <input type="date" className="input" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          </div>
          <div>
            <label className="label">{t('proj.status')}</label>
            <select className="input" value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
              {COLUMNS.map((s) => (
                <option key={s} value={s}>
                  {s === 'pending' ? t('status.idle') : s === 'working' ? t('status.working') : s === 'waiting_approval' ? t('status.waiting') : s === 'completed' ? t('status.completed') : t('status.blocked')}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button className="btn-primary flex-1 justify-center" onClick={() => void submit()} disabled={!title.trim()}>
            {t('common.save')}
          </button>
          <button className="btn-ghost" onClick={onClose}>
            {t('common.cancel')}
          </button>
        </div>
      </div>
    </Modal>
  );
}
