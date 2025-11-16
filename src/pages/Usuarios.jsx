import React, { useState, useEffect } from 'react';

// Constantes para la Persistencia Local
const LOCAL_STORAGE_KEY_USERS = 'cleth_users_data';

// --- CONSTANTES DE ROLES Y RESIDENTES ---

// Lista de Roles disponibles
const AVAILABLE_ROLES = [
    'Médico de Base', 'R1', 'R2', 'R3', 
    'Jefa de Enfermería', 'Enfermera General', 'Enfermera Auxiliar'
];

// Residentes que pueden ser ASIGNADOS (Excluye 'Ninguno' para la lógica automática)
const RESIDENTES_FOR_ASSIGNMENT = ['R1 - Juan Pérez', 'R2 - Ana Gómez', 'R3 - Carlos Ruiz'];

// Mock data de usuarios registrados inicialmente
const INITIAL_USERS = [
    { id: 1, nombre: 'Dr. Héctor Silva', email: 'hsilva@cleth.com', rol: 'Médico de Base', residenteAsignado: 'R2 - Ana Gómez' },
    { id: 2, nombre: 'Lic. Sofía Díaz', email: 'sdiaz@cleth.com', rol: 'Jefa de Enfermería', residenteAsignado: 'N/A' },
    { id: 3, nombre: 'Carlos Ruiz', email: 'cruiz@cleth.com', rol: 'R3', residenteAsignado: 'N/A' },
];

const DEFAULT_FORM_DATA = {
    id: null,
    nombre: '',
    email: '',
    rol: '',
    residenteAsignado: 'N/A', // Valor por defecto ahora es N/A
};

// **********************************************
// FUNCIÓN DE ASIGNACIÓN AUTOMÁTICA (ROUND-ROBIN)
// **********************************************
const assignResidentAutomatically = (currentUsers) => {
    // 1. Contamos cuántos Médicos de Base están actualmente registrados
    // Usamos esta cuenta para determinar el índice del residente a asignar
    const doctorsCount = currentUsers.filter(u => u.rol === 'Médico de Base').length;
    
    // 2. Usamos el operador módulo (%) para rotar entre la lista de residentes.
    // Ejemplo: 
    // Si hay 0 doctores, índice 0 (R1).
    // Si hay 1 doctor, índice 1 (R2).
    // Si hay 3 doctores, índice 0 (R1), se vuelve a empezar.
    const residentIndex = doctorsCount % RESIDENTES_FOR_ASSIGNMENT.length;
    
    return RESIDENTES_FOR_ASSIGNMENT[residentIndex];
};


const Usuarios = () => {
    // 1. Inicialización del estado de usuarios con localStorage
    const [users, setUsers] = useState(() => {
        const localData = localStorage.getItem(LOCAL_STORAGE_KEY_USERS);
        return localData ? JSON.parse(localData) : INITIAL_USERS;
    });

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState(DEFAULT_FORM_DATA);
    const [isEditing, setIsEditing] = useState(false);

    // 2. Efecto para GUARDAR los datos en localStorage cada vez que 'users' cambia
    useEffect(() => {
        localStorage.setItem(LOCAL_STORAGE_KEY_USERS, JSON.stringify(users));
    }, [users]);


    // **********************************************
    // LÓGICA DE MANEJO DE FORMULARIO (MODAL)
    // **********************************************

    const openModalForNew = () => {
        setFormData(DEFAULT_FORM_DATA);
        setIsEditing(false);
        setIsModalOpen(true);
    };

    const handleEdit = (user) => {
        // Carga los datos del usuario en el formulario
        setFormData(user);
        setIsEditing(true);
        setIsModalOpen(true);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        
        // 1. Actualización básica del estado
        let newFormData = { ...formData, [name]: value };
        
        // 2. Lógica de Asignación si el campo modificado es 'rol'
        if (name === 'rol') {
            if (value === 'Médico de Base') {
                // *** ASIGNACIÓN AUTOMÁTICA ***
                // Al seleccionar Médico de Base, se asigna el residente automáticamente
                const assignedResident = assignResidentAutomatically(users);
                newFormData = { ...newFormData, residenteAsignado: assignedResident };
            } else {
                // *** ASIGNACIÓN NULA ***
                // Para cualquier otro rol, la asignación es "N/A"
                newFormData = { ...newFormData, residenteAsignado: 'N/A' };
            }
        } 
        
        // 3. Aplicar el nuevo estado
        setFormData(newFormData);
    };

    // Maneja el envío del formulario (Crear o Editar)
    const handleSubmit = (e) => {
        e.preventDefault();
        
        // La lógica de asignación ya se ejecutó en handleChange, solo guardamos formData
        const userToSave = formData;

        if (isEditing) {
            // Actualizar usuario
            setUsers(prevUsers => prevUsers.map(u => (u.id === userToSave.id ? userToSave : u)));
        } else {
            // Registrar nuevo usuario
            const newUser = { ...userToSave, id: Date.now() }; // ID temporal
            setUsers(prevUsers => [...prevUsers, newUser]);
        }

        // Limpiar y cerrar
        setFormData(DEFAULT_FORM_DATA);
        setIsModalOpen(false);
    };

    // Función para eliminar usuario
    const handleDelete = (userId, userName) => {
        if (window.confirm(`¿Estás seguro de que deseas eliminar al usuario ${userName}?`)) {
            setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));
        }
    };

    // Determina si el campo de ASIGNACIÓN AUTOMÁTICA debe ser visible
    const showAutomaticAssignment = formData.rol === 'Médico de Base';

    return (
        <div className="p-8">
            <header className="mb-6 flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">👥 Gestión de Usuarios</h1>
                <button 
                    onClick={openModalForNew}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition duration-150 shadow-md"
                >
                    + Nuevo Usuario
                </button>
            </header>

            {/* MODAL / Formulario de Registro y Edición */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex justify-center items-center">
                    <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-md">
                        <h2 className="text-2xl font-bold mb-6">{isEditing ? 'Editar Usuario' : 'Registrar Nuevo Usuario'}</h2>
                        <form onSubmit={handleSubmit}>
                            {/* Campo Nombre */}
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">Nombre</label>
                                <input
                                    type="text"
                                    name="nombre"
                                    value={formData.nombre}
                                    onChange={handleChange}
                                    className="shadow border rounded w-full py-2 px-3 text-gray-700"
                                    required
                                />
                            </div>
                            {/* Campo Email */}
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="shadow border rounded w-full py-2 px-3 text-gray-700"
                                    required
                                />
                            </div>
                            {/* Selector de Rol */}
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">Rol</label>
                                <select
                                    name="rol"
                                    value={formData.rol}
                                    onChange={handleChange}
                                    className="shadow border rounded w-full py-2 px-3 text-gray-700"
                                    required
                                >
                                    <option value="" disabled>Seleccione un Rol</option>
                                    {AVAILABLE_ROLES.map(role => (
                                        <option key={role} value={role}>{role}</option>
                                    ))}
                                </select>
                            </div>
                            
                            {/* CAMPO DE ASIGNACIÓN AUTOMÁTICA (SOLO LECTURA) */}
                            {showAutomaticAssignment && (
                                <div className="mb-6 bg-green-50 p-3 rounded-lg border border-green-200">
                                    <label className="block text-gray-700 text-sm font-bold mb-2">Residente Asignado (Automático)</label>
                                    <div 
                                        className="bg-white border-2 border-green-300 rounded w-full py-2 px-3 text-gray-800 font-semibold"
                                    >
                                        {formData.residenteAsignado}
                                    </div>
                                    <p className="text-xs text-green-700 mt-1">
                                        Asignación automática por rotación (**{formData.residenteAsignado}**).
                                    </p>
                                </div>
                            )}
                            {/* NOTA: El selector manual se ha eliminado para forzar la automatización. */}

                            {/* Botones */}
                            <div className="flex justify-end space-x-3">
                                <button 
                                    type="button" 
                                    onClick={() => setIsModalOpen(false)}
                                    className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded transition duration-150"
                                >
                                    Cancelar
                                </button>
                                <button 
                                    type="submit"
                                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition duration-150"
                                >
                                    {isEditing ? 'Guardar Cambios' : 'Registrar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            
            {/* Tabla de Usuarios Registrados */}
            <div className="bg-white shadow-lg rounded-lg overflow-hidden mt-6">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rol</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Residente Asignado</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {users.map((user) => (
                            <tr key={user.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.nombre}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.rol}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.residenteAsignado !== 'N/A' ? 'bg-indigo-100 text-indigo-800' : 'bg-gray-100 text-gray-800'}`}>
                                        {user.residenteAsignado}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <button 
                                        onClick={() => handleEdit(user)}
                                        className="text-indigo-600 hover:text-indigo-900 mr-4"
                                    >
                                        Editar
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(user.id, user.nombre)}
                                        className="text-red-600 hover:text-red-900"
                                    >
                                        Eliminar
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Usuarios;