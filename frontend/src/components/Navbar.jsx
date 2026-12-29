import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <Link to="/" className="brand">Arasal</Link>
      <div className="nav-links">
        <Link to="/">Priority Map</Link>
        {user?.role === 'citizen' && (<><Link to="/report">Report</Link><Link to="/my-complaints">My Complaints</Link></>)}
        {user?.role === 'cleaner' && <Link to="/cleaner">My Tasks</Link>}
        {user?.role === 'officer' && <Link to="/officer">Officer Dashboard</Link>}
        {user ? (
          <>
            <span className="muted">{user.name}</span>
            <button className="btn small" onClick={() => { logout(); navigate('/'); }}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register" className="btn small">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}