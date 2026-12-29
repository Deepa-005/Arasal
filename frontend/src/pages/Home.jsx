import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import api from '../api.js';
import ComplaintCard, { LEVEL_COLOR, TYPE_LABEL } from '../components/ComplaintCard.jsx';

export default function Home() {
  const [mode, setMode] = useState('normal');
  const [list, setList] = useState([]);
  const [zones, setZones] = useState([]);
  const [stats, setStats] = useState(null);
  const [board, setBoard] = useState({ cleaners: [], citizens: [] });

  useEffect(() => {
    api.get(`/complaints/priority?mode=${mode}`).then((r) => setList(r.data));
    api.get('/dashboard/zones').then((r) => setZones(r.data));
  }, [mode]);

  useEffect(() => {
    api.get('/dashboard/stats').then((r) => setStats(r.data));
    api.get('/dashboard/leaderboard').then((r) => setBoard(r.data));
  }, []);

  return (
    <div>
      <h2>Uncleaned areas by priority</h2>

      {stats && (
        <div className="stats">
          <div className="card stat"><b>{stats.open + stats.inProgress}</b><span>Pending</span></div>
          <div className="card stat"><b>{stats.verified}</b><span>Cleaned & verified</span></div>
          <div className="card stat"><b>{stats.avgResolutionHours} h</b><span>Avg. resolution time</span></div>
        </div>
      )}

      <div className="row">
        <button className={`btn small ${mode === 'normal' ? '' : 'outline'}`} onClick={() => setMode('normal')}>Normal priority</button>
        <button className={`btn small ${mode === 'flood' ? '' : 'outline'}`} onClick={() => setMode('flood')}>Flood-planning mode</button>
      </div>
      <p className="muted">
        {mode === 'flood'
          ? 'Flood mode: blocked drains and flood-prone zones are ranked first so water can flow smoothly.'
          : 'Priority = severity + nearby schools/hospitals + population + waiting time + flood risk.'}
      </p>

      <MapContainer center={[9.9252, 78.1198]} zoom={13} style={{ height: 380, borderRadius: 8 }}>
        <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {list.map((c) => (
          <CircleMarker
            key={c._id}
            center={[c.location.coordinates[1], c.location.coordinates[0]]}
            radius={9}
            pathOptions={{ color: LEVEL_COLOR[c.level], fillColor: LEVEL_COLOR[c.level], fillOpacity: 0.75 }}
          >
            <Popup>
              <b>{TYPE_LABEL[c.type]}</b><br />
              Priority: {c.level} ({c.score})<br />
              {c.address}
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>

      {mode === 'flood' && (
        <>
          <h3>Zones most affected during floods</h3>
          <table className="table">
            <thead><tr><th>Zone</th><th>Flood risk</th><th>Pending</th><th>Blocked drains</th><th>Flood index</th></tr></thead>
            <tbody>
              {zones.map((z) => (
                <tr key={z._id}><td>{z.name}</td><td>{z.floodRisk}/5</td><td>{z.pending}</td><td>{z.blockedDrains}</td><td><b>{z.floodIndex}</b></td></tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      <h3>Priority list</h3>
      {list.length === 0 && <p className="muted">No pending complaints.</p>}
      {list.map((c) => <ComplaintCard key={c._id} c={c} />)}

      <h3>Leaderboard</h3>
      <div className="grid2">
        <div className="card">
          <h4>Top cleaners</h4>
          {board.cleaners.map((u, i) => (
            <div key={u._id}>{i + 1}. {u.name} ({u.zone?.name || '-'}) - <b>{u.score}</b> pts, {u.resolvedCount} cleaned</div>
          ))}
        </div>
        <div className="card">
          <h4>Top citizens</h4>
          {board.citizens.map((u, i) => <div key={u._id}>{i + 1}. {u.name} - <b>{u.points}</b> pts</div>)}
        </div>
      </div>
    </div>
  );
}