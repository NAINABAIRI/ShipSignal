import { ArrowUpRight, CalendarDays, CheckCircle2, CircleAlert, Clock3, Layers3, PackageOpen, Search } from 'lucide-react';
import { Status, Progress } from './ReleaseDetail.jsx';
import { classNameFor, formatDate } from '../lib/releases.js';

const stats = [
  { key: 'total', title: 'Total releases', icon: Layers3, color: 'blue', filter: 'All' },
  { key: 'ready', title: 'Ready to ship', icon: CheckCircle2, color: 'green', filter: 'Ready' },
  { key: 'blocked', title: 'Blocked', icon: CircleAlert, color: 'red', filter: 'Blocked' },
  { key: 'progress', title: 'In progress', icon: Clock3, color: 'amber', filter: 'In progress' }
];
export function Stats({ summary, onFilter }) {
  return <div className="stats-grid">{stats.map(({ key, title, icon: Icon, color, filter }) => <button key={key} className="stat-card" onClick={() => onFilter(filter)}>
    <div className={'stat-icon ' + color}><Icon size={20}/></div><div><p>{title}</p><strong>{summary[key]}</strong></div><ArrowUpRight size={15} className="stat-arrow"/>
  </button>)}</div>;
}
const filters = ['All', 'Ready', 'Blocked', 'In progress'];
export default function ReleaseList({ releases, selected, onSelect, status, onStatus, environment, onEnvironment, query, onQuery, loading, onCreate }) {
  return <section className="release-section">
    <div className="section-heading"><div><h2>Release board</h2><p>Manage releases from preflight to deployment.</p></div><span className="result-count">{releases.length} release{releases.length === 1 ? '' : 's'}</span></div>
    <div className="toolbar"><div className="search-box"><Search size={18}/><input aria-label="Search releases" placeholder="Search releases, services, owners…" value={query} onChange={event => onQuery(event.target.value)}/></div>
      <select className="filter-select" aria-label="Filter environment" value={environment} onChange={event => onEnvironment(event.target.value)}><option>All environments</option><option>Development</option><option>Staging</option><option>Production</option></select>
    </div>
    <div className="filter-tabs" aria-label="Filter by status">{filters.map(value => <button key={value} className={value === status ? 'active' : ''} aria-pressed={value === status} onClick={() => onStatus(value)}>{value === 'All' ? 'All releases' : value}</button>)}</div>
    <div className="board-header"><span>Release / service</span><span>Readiness</span><span>Status</span></div>
    {loading ? <div className="empty-list">Loading releases…</div> : releases.length ? <div className="release-list">{releases.map(release => <button key={release._id} className={'release-row ' + (selected === release._id ? 'selected' : '')} onClick={() => onSelect(release._id)} aria-pressed={selected === release._id}>
      <div className="release-info"><span className={'release-icon ' + classNameFor(release.environment)}><Layers3 size={20}/></span><div className="release-text"><strong>{release.title}</strong><span>{release.service}</span><div className="release-tags"><span>{release.environment}</span><span className="release-date"><CalendarDays size={12}/>{formatDate(release.targetDate)}</span></div></div></div>
      <Progress value={release.progress} status={release.status}/><div className="row-status"><Status status={release.status}/><span className={'priority ' + classNameFor(release.priority)}><span className="priority-dot" />{release.priority}</span></div>
    </button>)}</div> : <div className="empty-list"><PackageOpen size={35}/><h3>No matching releases</h3><p>Create a release or change your filters.</p><button className="secondary-button" onClick={onCreate}>New release</button></div>}
  </section>;
}
