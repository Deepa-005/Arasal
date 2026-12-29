import { useEffect, useState } from 'react';
import api from '../api.js';
import ComplaintCard from '../components/ComplaintCard.jsx';

function Task({ c, reload }) {
  const [note, setNote] = useState('');
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState('');

  const act = async (fn) => {
    try { await fn(); setMsg(''); reload(); }
    catch (e) { setMsg(e.response?.data?.message || 'Something went wrong'); }
  };

  const accept = () => act(() => api.put(`/cleaner/tasks/${c._id}/accept`));

  const resolve = () => {
    if (!file) return setMsg('Attach the after-cleaning photo as proof');
    const fd = new FormData();
    fd.append('afterPhoto', file);
    fd.append('note', note);
    act(() => api.put(`/cleaner/tasks/${c._id}/resolve`, fd));
  };

  const escalate = () => {
    if (!note.trim()) return setMsg('Write the problem in the note box first');
    act(() => api.put(`/cleaner/tasks/${c._id}/escalate`, { note }));
  };

  return (
    <ComplaintCard c={c}>
      {c.escalation?.note && <div className="muted">Escalated to officer: {c.escalation.note}</div>}
      {msg && <p className="error">{msg}</p>}
      {c.status === 'open' && <button className="btn small" onClick={accept}>Accept task</button>}
      {c.status === 'in_progress' && (
        <div className="form">
          <input type="file" accept="image/*" capture="environment" onChange={(e) => setFile(e.target.files[0])} />
          <input placeholder="Note (or problem to report to officer)" value={note} onChange={(e) => setNote(e.target.value)} />
          <div className="row">
            <button className="btn small" onClick={resolve}>Mark as cleaned</button>
            <button className="btn small outline" onClick={escalate}>Inform officer</button>
          </div>
        </div>
      )}
    </ComplaintCard>
  );
}

export default function CleanerDashboard() {
  const [tasks, setTasks] = useState([]);
  const [me, setMe] = useState(null);

  const load = () => {
    api.get('/cleaner/tasks').then((r) => setTasks(r.data));
    api.get('/auth/me').then((r) => setMe(r.data));
  };
  useEffect(load, []);

  return (
    <div>
      <h2>My area tasks</h2>
      {me && (
        <div className="stats">
          <div className="card stat"><b>{me.score}</b><span>My score</span></div>
          <div className="card stat"><b>{me.resolvedCount}</b><span>Places cleaned</span></div>
        </div>
      )}
      <p className="muted">Highest priority first. Mark a place as cleaned only with an after-cleaning photo.</p>
      {tasks.length === 0 && <p className="muted">No pending tasks in your area.</p>}
      {tasks.map((c) => <Task key={c._id} c={c} reload={load} />)}
    </div>
  );
}