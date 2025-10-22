import { Link } from 'react-router-dom';

export default function Sidebar() {
  return (
    <aside className="w-64 bg-blue-700 text-white p-6 min-h-screen">
      <h2 className="text-2xl font-bold mb-8">Medical Cleth</h2>
     <nav className="space-y-4">
  <Link to="/dashboard" className="block hover:text-blue-300">Dashboard</Link>
  <Link to="/chat" className="block hover:text-blue-300">Chat</Link>
  <Link to="/perfil" className="block hover:text-blue-300">Perfil</Link>
  <Link to="/pacientes" className="block hover:text-blue-300">Pacientes</Link>
  <Link to="/citas" className="block hover:text-blue-300">Citas</Link>
  <Link to="/recetas" className="block hover:text-blue-300">Recetas</Link>
  <Link to="/laboratorios" className="block hover:text-blue-300">Laboratorios</Link>
  <Link to="/reportes" className="block hover:text-blue-300">Reportes</Link>
  <Link
    to="/login"
    onClick={() => localStorage.removeItem('medisys-session')}
    className="block hover:text-blue-300"
  >
    Cerrar sesión
  </Link>
</nav>

    </aside>
  );
}
