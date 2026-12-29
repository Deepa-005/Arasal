import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ReportComplaint from './pages/ReportComplaint.jsx';
import MyComplaints from './pages/MyComplaints.jsx';
import CleanerDashboard from './pages/CleanerDashboard.jsx';
import OfficerDashboard from './pages/OfficerDashboard.jsx';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/report" element={<ProtectedRoute roles={['citizen']}><ReportComplaint /></ProtectedRoute>} />
          <Route path="/my-complaints" element={<ProtectedRoute roles={['citizen']}><MyComplaints /></ProtectedRoute>} />
          <Route path="/cleaner" element={<ProtectedRoute roles={['cleaner']}><CleanerDashboard /></ProtectedRoute>} />
          <Route path="/officer" element={<ProtectedRoute roles={['officer']}><OfficerDashboard /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </>
  );
}