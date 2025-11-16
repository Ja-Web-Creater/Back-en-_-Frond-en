import React, { useState, useEffect } from 'react';

// Datos fijos de los roles (solo se usan si no hay datos guardados localmente)
const ROLES_MOCK_DATA = [
    { id: 1, nombre: 'Médico de Base', descripcion: 'Médico con responsabilidad sobre residentes.', nivel: 'Alto' },
    { id: 2, nombre: 'R1', descripcion: 'Residente de primer año.', nivel: 'Residente' },
    { id: 3, nombre: 'R2', descripcion: 'Residente de segundo año.', nivel: 'Residente' },
    { id: 4, nombre: 'R3', descripcion: 'Residente de tercer año.', nivel: 'Residente' },
    { id: 5, nombre: 'Jefa de Enfermería', descripcion: 'Líder del personal de enfermería.', nivel: 'Medio' },
    { id: 6, nombre: 'Enfermera General', descripcion: 'Personal de enfermería con funciones generales.', nivel: 'Bajo' },
    { id: 7, nombre: 'Enfermera Auxiliar', descripcion: 'Personal de apoyo en enfermería.', nivel: 'Bajo' },
];

const LOCAL_STORAGE_KEY = 'cleth_roles_data';

const Roles = () => {
    // 1. Inicialización del estado: usaremos una función para intentar cargar desde localStorage
    const [roles, setRoles] = useState(() => {
        const localData = localStorage.getItem(LOCAL_STORAGE_KEY);
        // Si hay datos en localStorage, los parseamos y usamos; si no, usamos el mock data.
        return localData ? JSON.parse(localData) : ROLES_MOCK_DATA;
    });
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ id: null, nombre: '', descripcion: '', nivel: '' });
    const [isEditing, setIsEditing] = useState(false);

    // 2. Efecto para GUARDAR los datos en localStorage cada vez que 'roles' cambia
    useEffect(() => {
        // Guardamos la lista de roles actualizada en el almacenamiento local
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(roles));
    }, [roles]); // Se ejecuta cada vez que 'roles' cambia

    // **********************************************
    // LÓGICA DE MANEJO DE FORMULARIO (MODAL)
    // **********************************************
    
    const openModalForNew = () => {
        setFormData({ id: null, nombre: '', descripcion: '', nivel: '' });
        setIsEditing(false);
        setIsModalOpen(true);
    };

    const openModalForEdit = (rol) => {
        setFormData(rol);
        setIsEditing(true);
        setIsModalOpen(true);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (isEditing) {
            // Actualizar y luego setRoles (triggering useEffect to save)
            setRoles(prevRoles => prevRoles.map(rol => (rol.id === formData.id ? formData : rol)));
        } else {
            // Crear y luego setRoles (triggering useEffect to save)
            const newRol = { ...formData, id: Date.now() }; // Generamos un nuevo ID
            setRoles(prevRoles => [...prevRoles, newRol]);
        }

        setIsModalOpen(false);
        setFormData({ id: null, nombre: '', descripcion: '', nivel: '' });
    };
    
    // **********************************************
    // FUNCIONES CRUD BÁSICAS
    // **********************************************

    const handleDelete = (roleId, roleName) => {
        if (window.confirm(`¿Estás seguro de que deseas eliminar el rol "${roleName}"?`)) {
            // Eliminar y luego setRoles (triggering useEffect to save)
            setRoles(prevRoles => prevRoles.filter(rol => rol.id !== roleId));
        }
    };

    return (
        <div className="p-8">
            <header className="mb-6 flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">🔑 Gestión de Roles</h1>
                <button 
                    onClick={openModalForNew}
                    className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition duration-150 shadow-md"
                >
                    + Nuevo Rol
                </button>
            </header>

            {/* MODAL PARA CREAR/EDITAR ROL */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex justify-center items-center">
                    <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-md">
                        <h2 className="text-2xl font-bold mb-6">{isEditing ? 'Editar Rol' : 'Registrar Nuevo Rol'}</h2>
                        <form onSubmit={handleSubmit}>
                            {/* ... (Campos del formulario: Nombre, Descripción, Nivel) ... */}
                            {/* Campo Nombre */}
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">Nombre del Rol</label>
                                <input
                                    type="text"
                                    name="nombre"
                                    value={formData.nombre}
                                    onChange={handleChange}
                                    className="shadow border rounded w-full py-2 px-3 text-gray-700"
                                    required
                                />
                            </div>
                            {/* Campo Descripción */}
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">Descripción</label>
                                <textarea
                                    name="descripcion"
                                    value={formData.descripcion}
                                    onChange={handleChange}
                                    className="shadow border rounded w-full py-2 px-3 text-gray-700 h-20"
                                    required
                                />
                            </div>
                            {/* Selector de Nivel */}
                            <div className="mb-6">
                                <label className="block text-gray-700 text-sm font-bold mb-2">Nivel (Ej. Alto, Residente)</label>
                                <select
                                    name="nivel"
                                    value={formData.nivel}
                                    onChange={handleChange}
                                    className="shadow border rounded w-full py-2 px-3 text-gray-700"
                                    required
                                >
                                    <option value="" disabled>Seleccione un Nivel</option>
                                    <option value="Alto">Alto</option>
                                    <option value="Medio">Medio</option>
                                    <option value="Bajo">Bajo</option>
                                    <option value="Residente">Residente</option>
                                </select>
                            </div>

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
                                    {isEditing ? 'Guardar Cambios' : 'Registrar Rol'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}


            {/* TABLA DE ROLES */}
            <div className="bg-white shadow-lg rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rol</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descripción</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nivel</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {roles.map((rol) => (
                            <tr key={rol.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{rol.nombre}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{rol.descripcion}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{rol.nivel}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <button 
                                        onClick={() => openModalForEdit(rol)}
                                        className="text-indigo-600 hover:text-indigo-900 mr-4"
                                    >
                                        Editar
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(rol.id, rol.nombre)} 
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

export default Roles;