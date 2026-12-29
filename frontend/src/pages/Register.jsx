import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'citizen', zone: '', officerCode: '' });
  const [zones, setZones] = useState([]);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { api.get('/dashboard/zone-list').then((r) => setZones(r.data)); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/register', form);
      login(data);
      navigate(data.user.role === 'cleaner' ? '/cleaner' : data.user.role === 'officer' ? '/officer' : '/report');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h2>Create account</h2>
      {error && <p className="error">{error}</p>}
      <input placeholder="Full name" value={form.name} onChange={set('name')} required />
      <input placeholder="Email" type="email" value={form.email} onChange={set('email')} required />
      <input placeholder="Password" type="password" value={form.password} onChange={set('password')} required />
      <select value={form.role} onChange={set('role')}>
        <option value="citizen">Citizen</option>
        <option value="cleaner">Cleaner / Sanitary worker</option>
        <option value="officer">Higher official</option>
      </select>
      {form.role === 'cleaner' && (
        <select value={form.zone} onChange={set('zone')} required>
          <option value="">Select your working zone</option>
          {zones.map((z) => <option key={z._id} value={z._id}>{z.name}</option>)}
        </select>
      )}
      {form.role === 'officer' && <input placeholder="Officer code" value={form.officerCode} onChange={set('officerCode')} required />}
      <button className="btn">Register</button>
    </form>
  );
}