import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from '../pages/Login';
import MedicosView from '../pages/Dashboard';
import Chat from '../pages/Chat';
import Profile from '../pages/Profile';
import Landing from '../pages/Landing';
import PrivateRoute from './PrivateRoute';

import AdminLayout from '../components/AdminLayout';

import Pacientes from '../pages/Pacientes';
import Citas from '../pages/Citas';
import Recetas from '../pages/Recetas';
import Laboratorios from '../pages/Laboratorios';
import Reportes from '../pages/Reportes';
import Consultorios from '../pages/Consultorios';

import Roles from '../pages/Roles';
import Clinicas from '../pages/Clinicas';
import Usuarios from '../pages/Usuarios';

// === 🔑 CAMBIO 1: IMPORTAR EL COMPONENTE FALTANTE ===
import ExpedientesView from '../pages/ExpedientesView'; 
// ====================================================

export default function AppRoutes() {
  return (
    <Router>
      <Routes>

        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/landing" element={<Landing />} />

        <Route 
          path="/" 
          element={
            <PrivateRoute>
              <AdminLayout />
            </PrivateRoute>
          }
        >
          {/* Rutas Privadas Anidadas */}
          <Route path="roles" element={<Roles />} />
          <Route path="clinicas" element={<Clinicas />} />
          <Route path="usuarios" element={<Usuarios />} />
          <Route path="medicos" element={<MedicosView />} /> 
          <Route path="consultorios" element={<Consultorios />} />
          <Route path="pacientes" element={<Pacientes />} />
          <Route path="citas" element={<Citas />} />
          <Route path="recetas" element={<Recetas />} />
          <Route path="laboratorios" element={<Laboratorios />} />
          <Route path="reportes" element={<Reportes />} />
          <Route path="chat" element={<Chat />} />
          <Route path="perfil" element={<Profile />} />
          
          {/* === 🔑 CAMBIO 2: AÑADIR LA RUTA FALTANTE === */}
          <Route path="expedientes" element={<ExpedientesView />} />
          {/* ============================================= */}

        </Route>

      </Routes>
    </Router>
  );
}