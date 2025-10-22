import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import Chat from '../pages/Chat';
import Profile from '../pages/Profile';
import Landing from '../pages/Landing';
import PrivateRoute from './PrivateRoute';
import Pacientes from '../pages/Pacientes';
import Citas from '../pages/Citas';
import Recetas from '../pages/Recetas';
import Laboratorios from '../pages/Laboratorios';
import Reportes from '../pages/Reportes';





export default function AppRoutes() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/perfil" element={<Profile />} />
        <Route path="/" element={<Landing />} />
        <Route path="/pacientes" element={<PrivateRoute><Pacientes /></PrivateRoute>} />
<Route path="/citas" element={<PrivateRoute><Citas /></PrivateRoute>} />
<Route path="/recetas" element={<PrivateRoute><Recetas /></PrivateRoute>} />
<Route path="/laboratorios" element={<PrivateRoute><Laboratorios /></PrivateRoute>} />
<Route path="/reportes" element={<PrivateRoute><Reportes /></PrivateRoute>} />

<Route path="/login" element={<Login />} />
<Route
  path="/dashboard"
  element={
    <PrivateRoute>
      <Dashboard />
    </PrivateRoute>
  }
/>
<Route
  path="/chat"
  element={
    <PrivateRoute>
      <Chat />
    </PrivateRoute>
  }
/>
<Route
  path="/perfil"
  element={
    <PrivateRoute>
      <Profile />
    </PrivateRoute>
  }
/>


      </Routes>
    </Router>
  );
}
