import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

// ***************************************************************
// MODIFICACIÓN: Lista de enlaces de navegación ACTUALIZADA con Expedientes
// ***************************************************************
const navLinks = [
    // 1. Nuevos Elementos de Administración
    { to: '/roles', icon: 'key', label: 'Roles' }, 
    { to: '/clinicas', icon: 'building', label: 'Clinicas' },
    { to: '/usuarios', icon: 'users', label: 'Usuarios' },
    
    // 2. Dashboard cambiado a Médicos
    { to: '/medicos', icon: 'stethoscope', label: 'Médicos' }, // CAMBIO: path a /medicos y label a Médicos
    
    // 3. Elementos Originales con Expedientes insertado
    { to: '/consultorios', icon: 'hospital', label: 'Consultorios' },
    { to: '/pacientes', icon: 'user', label: 'Pacientes' },
    
    // ** NUEVO ENLACE: EXPEDIENTES **
    { to: '/expedientes', icon: 'folder', label: 'Expedientes' },
    
    { to: '/citas', icon: 'calendar', label: 'Citas' },
    { to: '/recetas', icon: 'clipboard', label: 'Recetas' },
    { to: '/laboratorios', icon: 'flask', label: 'Laboratorios' },
    { to: '/reportes', icon: 'bar-chart', label: 'Reportes' },
    
    // 4. Chat y Perfil (al final, cerca de Cerrar Sesión)
    { to: '/chat', icon: 'message-circle', label: 'Chat' },
    { to: '/perfil', icon: 'user-circle', label: 'Perfil' },
];

/**
 * Componente de la barra lateral de navegación (Sidebar).
 */
export default function Sidebar() {
    const navigate = useNavigate();

    // ***************************************************************
    // MODIFICACIÓN: Actualización de IconPlaceholder para incluir 'folder'
    // ***************************************************************
    const IconPlaceholder = ({ name, className }) => {
        let display = name.charAt(0).toUpperCase();

        // Iconos nuevos
        if (name === 'key') display = '🔑';
        if (name === 'building') display = '🏢';
        if (name === 'users') display = '👥';
        if (name === 'folder') display = '📁'; // <-- NUEVO ICONO para Expedientes

        // Iconos existentes
        if (name === 'stethoscope') display = '🩺';
        if (name === 'hospital') display = '🏥';
        if (name === 'user') display = '🧑';
        if (name === 'calendar') display = '📅';
        if (name === 'clipboard') display = '📋';
        if (name === 'flask') display = '🧪';
        if (name === 'bar-chart') display = '📊';
        if (name === 'message-circle') display = '💬';
        if (name === 'user-circle') display = '👤';
        
        return <span className={`mr-3 text-xl ${className}`}>{display}</span>;
    };

    const handleLogout = () => {
        // En una aplicación real, usarías un servicio de autenticación (como Firebase Auth)
        // para manejar el cierre de sesión de forma segura.
        localStorage.removeItem('authToken');
        console.log('Sesión cerrada. Token eliminado.');
        navigate('/login'); 
    };


    return (
        <div className="flex flex-col h-full bg-gray-800 text-white w-64 fixed top-0 left-0 shadow-xl z-10">
            
            {/* Encabezado/Logo */}
            <div className="p-4 text-2xl font-bold border-b border-gray-700">
                Medical Cleth
            </div>
            
            {/* Enlaces de Navegación */}
            <nav className="flex-grow p-4 overflow-y-auto">
                <ul className="space-y-2">
                    {navLinks.map((link) => (
                        <li key={link.to}>
                            <NavLink
                                to={link.to}
                                className={({ isActive }) => 
                                    `flex items-center p-3 rounded-lg font-medium transition duration-150 ${
                                        isActive 
                                            ? 'bg-indigo-600 text-white shadow-md' 
                                            : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                                    }`
                                }
                            >
                                <IconPlaceholder name={link.icon} className="w-5 h-5" />
                                {link.label}
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            {/* Enlace de Cerrar Sesión */}
            <div className="p-4 border-t border-gray-700">
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center p-3 text-red-400 bg-gray-700 rounded-lg font-medium hover:bg-gray-600 transition duration-150"
                >
                    <span className="mr-3 text-xl">🚪</span>
                    Cerrar sesión
                </button>
            </div>
        </div>
    );
}