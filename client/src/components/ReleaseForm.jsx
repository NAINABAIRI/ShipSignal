import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

const initial = { title: '', service: '', owner: '', environment: 'Staging', priority: 'Medium', description: '', targetDate: '' };

export default function ReleaseForm({ release, onClose, onSubmit, busy, error }) {
  const [form, setForm] = useState(() => release ? Object.fromEntries(Object.keys(initial).map(key => [key, release[key] ?? initial[key]])) : initial);
  const dialog = useRef(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  function change(event) { setForm(old => ({ ...old, [event.target.name]: event.target.value })); }
  return (
    <dialog className="release-modal" ref={dialog} onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}>
      <form onSubmit={event => { event.preventDefault(); onSubmit(form); }}>
        <div className="modal-header"><div><h2>{release ? 'Edit release' : 'New release'}</h2><p>{release ? 'Update release information.' : 'Start with a standard readiness checklist.'}</p></div><button type="button" className="icon-button" aria-label="Close dialog" onClick={onClose} disabled={busy}><X size={20}/></button></div>
        <div className="form-body">
          {error && <div className="error-banner" role="alert">{error}</div>}
          <label>Release name <span>*</span><input autoFocus required name="title" value={form.title} onChange={change} maxLength={100} placeholder="e.g. Payment API v2.0" /></label>
          <div className="form-grid">
            <label>Service <span>*</span><input required name="service" value={form.service} onChange={change} maxLength={60} placeholder="e.g. payments-api" /></label>
            <label>Owner <span>*</span><input required name="owner" value={form.owner} onChange={change} maxLength={60} placeholder="e.g. Naina Bairi" /></label>
            <label>Environment<select name="environment" value={form.environment} onChange={change}><option>Development</option><option>Staging</option><option>Production</option></select></label>
            <label>Priority<select name="priority" value={form.priority} onChange={change}><option>Low</option><option>Medium</option><option>High</option></select></label>
            <label>Target date<input type="date" name="targetDate" value={form.targetDate} onChange={change}/></label>
          </div>
          <label>Description<textarea name="description" value={form.description} onChange={change} maxLength={500} rows={3} placeholder="What is changing in this release?" /></label>
        </div>
        <div className="modal-footer"><button type="button" className="secondary-button" onClick={onClose} disabled={busy}>Cancel</button><button className="primary-button" type="submit" disabled={busy}>{busy ? 'Saving…' : release ? 'Save changes' : 'Create release'}</button></div>
      </form>
    </dialog>
  );
}
