import { Routes, Route, Navigate } from 'react-router-dom'; import { Shell } from './components/Layout'; import { Guard } from './auth';
import Home from './pages/Home'; import { Login, Register } from './pages/Auth'; import Dashboard from './pages/Dashboard'; import Request from './pages/Request'; import Results from './pages/Results';
import { Directory, ClinicDetails } from './pages/Clinics'; import { StaffDashboard, AdminDashboard } from './pages/Staff'; import About from './pages/About';
export default function App() {
  return (<Routes><Route element={<Shell />}>
    <Route path="/" element={<Home />} /><Route path="/about" element={<About />} /><Route path="/login" element={<Login />} /><Route path="/register" element={<Register />} />
    <Route path="/clinics" element={<Directory />} /><Route path="/clinics/:id" element={<ClinicDetails />} />
    <Route path="/dashboard" element={<Guard role="patient"><Dashboard /></Guard>} /><Route path="/request" element={<Guard role="patient"><Request /></Guard>} />
    <Route path="/results/:id" element={<Guard role="patient"><Results /></Guard>} />
    <Route path="/staff" element={<Guard role="staff"><StaffDashboard /></Guard>} /><Route path="/admin" element={<Guard role="admin"><AdminDashboard /></Guard>} />
    <Route path="*" element={<Navigate to="/" replace />} /></Route></Routes>);
}
