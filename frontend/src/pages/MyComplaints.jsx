import { useEffect, useState } from 'react';
import api from '../api.js';
import ComplaintCard from '../components/ComplaintCard.jsx';

export default function MyComplaints() {
  const [list, setList] = useState([]);
  const [me, setMe] = useState(null);

  useEffect(() => {
    api.get('/complaints/mine').then((r) => setList(r.data));
    api.get('/auth/me').then((r) => setMe(r.data));
  }, []);

  return (
    <div>
      <h2>My complaints</h2>
      {me && <p>Your reward points: <strong>{me.points}</strong></p>}
      {list.length === 0 && <p className="muted">You have not reported anything yet.</p>}
      {list.map((c) => <ComplaintCard key={c._id} c={c} />)}
    </div>
  );
}