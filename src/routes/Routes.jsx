import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from '../pages/Login';
// Importación actualizada: DashboardView se renombra a MedicosView
import MedicosView from '../pages/Dashboard'; // Asumo que renombrarás el archivo Dashboard.jsx a Medicos.jsx, o al menos el componente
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

// --- NUEVAS IMPORTACIONES ---
import Roles from '../pages/Roles';
import Clinicas from '../pages/Clinicas';
import Usuarios from '../pages/Usuarios';
// ----------------------------

export default function AppRoutes() {
  return (
    <Router>
      <Routes>

        {/* Redirigir automáticamente la raíz a /login */}
        <Route path="/" element={<Navigate to="/login" />} />

        {/* Rutas Públicas */}
        <Route path="/login" element={<Login />} />
        <Route path="/landing" element={<Landing />} />

        {/* Rutas privadas */}
        <Route 
          path="/" 
          element={
            <PrivateRoute>
              <AdminLayout />
            </PrivateRoute>
          }
        >
          {/* --- NUEVAS RUTAS Y REORDENAMIENTO --- */}
          {/* Nuevas páginas agregadas primero */}
          <Route path="roles" element={<Roles />} />
          <Route path="clinicas" element={<Clinicas />} />
          <Route path="usuarios" element={<Usuarios />} />

          {/* Dashboard/Médicos - Se cambia el path y el componente importado */}
          <Route path="medicos" element={<MedicosView />} /> 
          
          {/* Las rutas restantes siguen el nuevo orden */}
          <Route path="consultorios" element={<Consultorios />} />
          <Route path="pacientes" element={<Pacientes />} />
          <Route path="citas" element={<Citas />} />
          <Route path="recetas" element={<Recetas />} />
          <Route path="laboratorios" element={<Laboratorios />} />
          <Route path="reportes" element={<Reportes />} />
          <Route path="chat" element={<Chat />} />
          <Route path="perfil" element={<Profile />} />
          {/* -------------------------------------- */}
        </Route>

      </Routes>
    </Router>
  );
}