import { useEffect, useState } from 'react';
import api from '../api.js';
import ComplaintCard from '../components/ComplaintCard.jsx';

const TABS = [
  { key: 'resolved', label: 'To verify', params: 'status=resolved' },
  { key: 'escalated', label: 'Escalated by cleaners', params: 'escalated=true' },
  { key: 'active', label: 'Open / in progress', params: 'status=active' },
  { key: 'verified', label: 'Verified', params: 'status=verified' },
];

function Actions({ c, tab, cleaners, reload }) {
  const [cleanerId, setCleanerId] = useState('');
  const [reason, setReason] = useState('');
  const [msg, setMsg] = useState('');

  const act = async (fn) => {
    try { await fn(); setMsg(''); reload(); }
    catch (e) { setMsg(e.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="form">
      {msg && <p className="error">{msg}</p>}
      {c.reportedBy?.name && <div className="muted">Reported by: {c.reportedBy.name}</div>}
      {c.escalation?.note && (
        <div className="error">Escalation from {c.escalation.by?.name}: {c.escalation.note}</div>
      )}

      {c.status === 'resolved' && (
        <>
          <div className="row">
            <button className="btn small" onClick={() => act(() => api.put(`/officer/complaints/${c._id}/verify`))}>Verify work</button>
          </div>
          <input placeholder="Reason if rejecting" value={reason} onChange={(e) => setReason(e.target.value)} />
          <button className="btn small outline" onClick={() => act(() => api.put(`/officer/complaints/${c._id}/reject`, { note: reason }))}>
            Reject proof
          </button>
        </>
      )}

      {(tab === 'escalated' || tab === 'active') && (
        <div className="row">
          <select value={cleanerId} onChange={(e) => setCleanerId(e.target.value)}>
            <option value="">Assign to cleaner...</option>
            {cleaners.map((cl) => <option key={cl._id} value={cl._id}>{cl.name} ({cl.zone?.name})</option>)}
          </select>
          <button className="btn small" onClick={() => act(() => api.put(`/officer/complaints/${c._id}/assign`, { cleanerId }))}>
            Assign
          </button>
        </div>
      )}
    </div>
  );
}

export default function OfficerDashboard() {
  const [tab, setTab] = useState('resolved');
  const [list, setList] = useState([]);
  const [cleaners, setCleaners] = useState([]);
  const [stats, setStats] = useState(null);

  const load = () => {
    const t = TABS.find((x) => x.key === tab);
    api.get(`/officer/complaints?${t.params}`).then((r) => setList(r.data));
    api.get('/dashboard/stats').then((r) => setStats(r.data));
  };

  useEffect(load, [tab]);
  useEffect(() => { api.get('/officer/cleaners').then((r) => setCleaners(r.data)); }, []);

  return (
    <div>
      <h2>Officer dashboard</h2>
      {stats && (
        <div className="stats">
          <div className="card stat"><b>{stats.open}</b><span>Open</span></div>
          <div className="card stat"><b>{stats.inProgress}</b><span>In progress</span></div>
          <div className="card stat"><b>{stats.resolved}</b><span>Awaiting verification</span></div>
          <div className="card stat"><b>{stats.avgResolutionHours} h</b><span>Avg. resolution</span></div>
        </div>
      )}

      <div className="row">
        {TABS.map((t) => (
          <button key={t.key} className={`btn small ${tab === t.key ? '' : 'outline'}`} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {list.length === 0 && <p className="muted">Nothing here.</p>}
      {list.map((c) => (
        <ComplaintCard key={c._id} c={c}>
          <Actions c={c} tab={tab} cleaners={cleaners} reload={load} />
        </ComplaintCard>
      ))}
    </div>
  );
}