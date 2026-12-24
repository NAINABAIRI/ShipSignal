import { useEffect, useMemo, useState } from 'react';
import { Activity, CircleCheck, CircleHelp, LayoutDashboard, Plus, RadioTower, RefreshCw, Rocket, ShieldCheck } from 'lucide-react';
import { api } from './lib/api.js';
import { filterReleases, summarize } from './lib/releases.js';
import ReleaseDetail from './components/ReleaseDetail.jsx';
import ReleaseList, { Stats } from './components/ReleaseList.jsx';
import ReleaseForm from './components/ReleaseForm.jsx';

export default function App() {
  const [releases, setReleases] = useState([]);
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [environment, setEnvironment] = useState('All environments');
  const [mode, setMode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [modalError, setModalError] = useState('');
  const [notice, setNotice] = useState('');
  const [modal, setModal] = useState(null);
  const [help, setHelp] = useState(false);
  const current = releases.find(r => r._id === selected);
  const visible = useMemo(() => filterReleases(releases, query, status, environment), [releases, query, status, environment]);
  useEffect(() => { load(); }, []);
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(''), 3500); return () => clearTimeout(timer); }, [notice]);

  async function load() {
    setLoading(true); setError('');
    try {
      const [data, health] = await Promise.all([api.list(), api.health()]);
      setMode(health.database); setReleases(data);
      setSelected(previous => previous && data.some(r => r._id === previous) ? previous : data.find(r => r.status === 'Blocked')?._id || data[0]?._id || null);
    } catch (err) { setError(err.message); setMode(null); }
    finally { setLoading(false); }
  }
  function upsert(release) {
    setReleases(previous => previous.some(item => item._id === release._id) ? previous.map(item => item._id === release._id ? release : item) : [release, ...previous]);
    setSelected(release._id);
  }
  async function mutate(operation, success, inModal = false) {
    setBusy(true); setError(''); setModalError('');
    try { const result = await operation(); if (result) upsert(result); setNotice(success); return true; }
    catch (err) { (inModal ? setModalError : setError)(err.message); return false; }
    finally { setBusy(false); }
  }
  function openModal(type) { setModalError(''); setModal(type); }
  async function saveRelease(form) {
    const ok = await mutate(() => modal === 'edit' ? api.update(current._id, form) : api.create(form), modal === 'edit' ? 'Release updated' : 'Release created', true);
    if (ok) { setModal(null); setQuery(''); setStatus('All'); setEnvironment('All environments'); }
  }
  async function deleteRelease() {
    if (!window.confirm('Delete this release and all its checklist items? This cannot be undone.')) return;
    const id = current._id;
    const ok = await mutate(() => api.remove(id), 'Release deleted');
    if (ok) { setReleases(previous => previous.filter(r => r._id !== id)); setSelected(null); }
  }
  function resetFilters() { setQuery(''); setStatus('All'); setEnvironment('All environments'); }
  function selectRelease(id) {
    setSelected(id);
    if (window.innerWidth < 1100) requestAnimationFrame(() => document.querySelector('.detail-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><RadioTower size={24}/></div><div><strong>ShipSignal</strong><span>RELEASE READINESS</span></div></div>
      <div className="nav-label">WORKSPACE</div><button className="nav-item active" onClick={resetFilters}><LayoutDashboard size={19}/> Dashboard</button>
      <button className="nav-item" onClick={() => openModal('create')}><Rocket size={19}/> New release</button>
      <div className="nav-separator"/>
      <button className="nav-item" onClick={() => setHelp(previous => !previous)}><CircleHelp size={19}/> How it works</button>
      <div className="sidebar-bottom"><div className="connection"><span className={'live-dot ' + (mode ? 'online' : '')}/><div><strong>{mode === 'demo-memory' ? 'Demo mode' : mode ? 'API connected' : 'API offline'}</strong><span>{mode === 'demo-memory' ? 'Temporary sample data' : mode ? 'MongoDB persistence' : 'Check server connection'}</span></div></div><div className="sidebar-footer"><ShieldCheck size={17}/><span>Ship with confidence.</span></div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="breadcrumbs"><span>Workspace</span><span>/</span><strong>Overview</strong></div><button className="refresh-button" onClick={load} disabled={loading || busy} aria-label="Refresh releases"><RefreshCw size={17} className={loading ? 'spin' : ''}/> Refresh</button></header>
      <div className="main-content">
        <div className="page-heading"><div><p className="eyebrow"><span className="green-dot"/> DEPLOYMENT OVERVIEW</p><h1>Release readiness</h1><p>Know what’s ready to ship, and what’s holding you back.</p></div><button className="primary-button new-button" onClick={() => openModal('create')} disabled={busy}><Plus size={20}/> New release</button></div>
        {mode === 'demo-memory' && <div className="demo-banner"><Activity size={16}/> Demo workspace — changes are temporary. Use MongoDB mode to persist releases.</div>}
        {help && <div className="help-banner"><ShieldCheck size={20}/><div><strong>How readiness works</strong><p>Readiness = completed checks ÷ total checks. A release is blocked while any required check is incomplete, ready when every check is complete, otherwise in progress.</p></div><button className="text-button" onClick={() => setHelp(false)}>Dismiss</button></div>}
        {error && <div className="error-banner" role="alert">{error}<button className="text-button" onClick={load}>Retry</button></div>}
        <Stats summary={summarize(releases)} onFilter={setStatus}/>
        <div className="work-area"><ReleaseList releases={visible} selected={selected} onSelect={selectRelease} status={status} onStatus={setStatus} environment={environment} onEnvironment={setEnvironment} query={query} onQuery={setQuery} loading={loading} onCreate={() => openModal('create')}/>
          <ReleaseDetail key={current?._id || 'none'} release={current} busy={busy} onToggle={(id, taskId, completed) => mutate(() => api.completeTask(id, taskId, completed), 'Checklist updated')} onAdd={(id, values) => mutate(() => api.addTask(id, values), 'Checklist item added')} onRemoveTask={(id, taskId) => mutate(() => api.removeTask(id, taskId), 'Checklist item removed')} onEdit={() => openModal('edit')} onDelete={deleteRelease} onClose={() => setSelected(null)}/>
        </div>
        <footer className="footer"><span>ShipSignal • Release management workspace</span><span>Readiness is calculated from live checklist data.</span></footer>
      </div>
    </main>
    {modal && <ReleaseForm release={modal === 'edit' ? current : null} busy={busy} error={modalError} onClose={() => setModal(null)} onSubmit={saveRelease}/>}
    {notice && <div className="toast" role="status"><CircleCheck size={19}/>{notice}</div>}
  </div>;
}
