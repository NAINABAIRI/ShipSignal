import { useState } from 'react';
import { AlertTriangle, CalendarDays, Check, CheckCircle2, ClipboardCheck, Edit3, Plus, Trash2, X, UserRound, Server } from 'lucide-react';
import { classNameFor, formatDate } from '../lib/releases.js';

export function Status({ status }) {
  return <span className={'status-badge ' + classNameFor(status)}><span className="status-dot" />{status}</span>;
}
export function Progress({ value, status, label = true }) {
  return <div className="progress-wrap">{label && <span className="progress-number">{value}%</span>}<div className="progress-track" role="progressbar" aria-label="Readiness" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}><div className={'progress-fill ' + classNameFor(status)} style={{ width: value + '%' }}/></div></div>;
}
export default function ReleaseDetail({ release, busy, onToggle, onAdd, onRemoveTask, onEdit, onDelete, onClose }) {
  const [showAdd, setShowAdd] = useState(false);
  const [label, setLabel] = useState('');
  const [blocking, setBlocking] = useState(false);
  if (!release) return <aside className="detail-panel empty-detail"><ClipboardCheck size={42}/><h3>Select a release</h3><p>Open a release to review its checklist and blockers.</p></aside>;
  return <aside className="detail-panel">
    <div className="detail-top"><span className="detail-kicker"><ClipboardCheck size={15}/> Release details</span><button className="icon-button" title="Close details" aria-label="Close details" onClick={onClose}><X size={18}/></button></div>
    <div className="detail-content">
      <Status status={release.status}/>
      <h2>{release.title}</h2><p className="detail-description">{release.description || 'No description added.'}</p>
      <div className="detail-meta">
        <span><Server size={15}/>{release.service}</span>
        <span><UserRound size={15}/>{release.owner}</span>
        <span><CalendarDays size={15}/>{formatDate(release.targetDate)}</span>
        <span className={'priority ' + classNameFor(release.priority)}><span className="priority-dot"/>{release.priority} priority</span>
        <span className="environment-label">{release.environment}</span>
      </div>
      <div className="readiness-card">
        <div className="readiness-top"><div><span className="muted small">Deployment readiness</span><div className="readiness-value">{release.progress}<span>%</span></div></div><div className="readiness-icon">{release.status === 'Ready' ? <CheckCircle2 size={27}/> : <ClipboardCheck size={27}/>}</div></div>
        <Progress value={release.progress} status={release.status} label={false}/>
        <div className="readiness-footer"><span>{release.done} of {release.total} completed</span><span className={release.blockers ? 'danger-text' : 'success-text'}>{release.blockers ? release.blockers + ' open blocker' + (release.blockers === 1 ? '' : 's') : 'No open blockers'}</span></div>
      </div>
      {release.blockers > 0 && <div className="blocker-message"><AlertTriangle size={18}/><div><strong>Deployment blocked</strong><p>Complete the required checks before shipping.</p></div></div>}
      <div className="checklist-heading"><h3>Release checklist</h3><button className="text-button" onClick={() => setShowAdd(v => !v)} disabled={busy}><Plus size={16}/> Add item</button></div>
      {showAdd && <form className="task-form" onSubmit={async event => { event.preventDefault(); if (await onAdd(release._id, { label, blocking })) { setLabel(''); setBlocking(false); setShowAdd(false); } }}>
        <label className="sr-only" htmlFor="task-label">Checklist item</label><input id="task-label" required maxLength={120} value={label} onChange={event => setLabel(event.target.value)} placeholder="What needs to be checked?" />
        <div><label className="checkbox-label"><input type="checkbox" checked={blocking} onChange={event => setBlocking(event.target.checked)}/> Blocking</label><button type="submit" className="primary-button compact" disabled={busy}>Add</button></div>
      </form>}
      <div className="checklist">{release.tasks.map(task => <div className={'check-row ' + (task.completed ? 'checked' : '')} key={task._id}>
        <label className="task-label"><input type="checkbox" checked={task.completed} disabled={busy} onChange={() => onToggle(release._id, task._id, !task.completed)}/><span className="custom-check">{task.completed && <Check size={13}/>}</span><span>{task.label}{task.blocking && !task.completed && <small>Required</small>}</span></label>
        <button className="icon-button task-delete" title="Remove checklist item" aria-label={'Remove ' + task.label} disabled={busy || release.tasks.length <= 1} onClick={() => { if (window.confirm('Remove this checklist item?')) onRemoveTask(release._id, task._id); }}><Trash2 size={14}/></button>
      </div>)}</div>
      <div className="detail-actions"><button className="secondary-button" onClick={onEdit} disabled={busy}><Edit3 size={15}/> Edit release</button><button className="danger-button" disabled={busy} onClick={onDelete}><Trash2 size={15}/> Delete</button></div>
    </div>
  </aside>;
}
