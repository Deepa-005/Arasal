import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api.js';
import LocationPicker from '../components/LocationPicker.jsx';

export default function ReportComplaint() {
  const [type, setType] = useState('waste_overflow');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [photo, setPhoto] = useState(null);
  const [pos, setPos] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    if (!pos) return setError('Please mark the location on the map');
    const fd = new FormData();
    fd.append('type', type);
    fd.append('description', description);
    fd.append('address', address);
    fd.append('lat', pos.lat);
    fd.append('lng', pos.lng);
    if (photo) fd.append('photo', photo);

    try {
      setBusy(true);
      await api.post('/complaints', fd);
      navigate('/my-complaints');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit complaint');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h2>Report a waste problem</h2>
      {error && <p className="error">{error}</p>}
      <select value={type} onChange={(e) => setType(e.target.value)}>
        <option value="waste_overflow">Waste overflow / garbage heap</option>
        <option value="bin_not_maintained">Dustbin not maintained</option>
        <option value="drain_blocked">Drain / canal blocked with waste</option>
      </select>
      <textarea placeholder="Describe the problem (optional if you add a photo)" value={description} onChange={(e) => setDescription(e.target.value)} />
      <input placeholder="Street / landmark" value={address} onChange={(e) => setAddress(e.target.value)} />
      <label>Photo
        <input type="file" accept="image/*" capture="environment" onChange={(e) => setPhoto(e.target.files[0])} />
      </label>
      <LocationPicker value={pos} onChange={setPos} />
      <button className="btn" disabled={busy}>{busy ? 'Submitting...' : 'Submit complaint (+10 points)'}</button>
    </form>
  );
}