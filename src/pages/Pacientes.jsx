import React, { useState, useEffect } from 'react';

// Nombre de la clave que usaremos en el localStorage para pacientes
const STORAGE_KEY = 'adminPacientesData';

// Estructura de datos inicial si no hay nada en localStorage
const initialPacientesData = [
    { id: 100, nombre: 'Ana García', edad: 45, medico_asignado: 'Dr. Lisset', telefono: '55-1234-5678' },
    { id: 101, nombre: 'Roberto Pérez', edad: 28, medico_asignado: 'Dr. Javier', telefono: '55-8765-4321' }
];

const initialPaciente = {
    id: null, 
    nombre: '', 
    edad: '', 
    medico_asignado: '',
    telefono: ''       
};

export default function PacientesView() {
    // 1. Cargar datos del localStorage o usar los iniciales
    const [pacientes, setPacientes] = useState(() => {
        try {
            const storedData = localStorage.getItem(STORAGE_KEY);
            return storedData ? JSON.parse(storedData) : initialPacientesData;
        } catch (error) {
            console.error("Error cargando datos de localStorage para pacientes:", error);
            return initialPacientesData;
        }
    });

    // 2. Usar useEffect para guardar los datos cada vez que 'pacientes' cambie
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(pacientes));
        } catch (error) {
            console.error("Error guardando datos de pacientes en localStorage:", error);
        }
    }, [pacientes]); // Se ejecuta cada vez que la lista de pacientes cambia

    // Estados para la Interfaz
    const [message, setMessage] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [currentPaciente, setCurrentPaciente] = useState(initialPaciente);
    const [isEditing, setIsEditing] = useState(false);

    // --- Funciones de Utilidad y Notificación ---
    const showMessage = (msg) => {
        setMessage(msg);
        setTimeout(() => setMessage(''), 3000);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setIsEditing(false);
        setCurrentPaciente(initialPaciente);
    };

    // --- Lógica del CRUD ---

    // CREAR/EDITAR
    const handleCreate = () => {
        setIsEditing(false);
        setCurrentPaciente(initialPaciente);
        setIsModalOpen(true);
    };

    const handleEdit = (paciente) => {
        setIsEditing(true);
        setCurrentPaciente(paciente); 
        setIsModalOpen(true);
    };

    // ELIMINAR (Abre la modal de confirmación)
    const handleDelete = (paciente) => {
        setCurrentPaciente(paciente);
        setIsDeleteModalOpen(true);
    };

    // Confirmación de ELIMINAR
    const confirmDelete = () => {
        // Al llamar a setPacientes, el useEffect guarda los datos permanentemente
        setPacientes(pacientes.filter(p => p.id !== currentPaciente.id));
        showMessage(`[ELIMINADO] Paciente ${currentPaciente.nombre} eliminado permanentemente.`);
        setIsDeleteModalOpen(false);
        setCurrentPaciente(initialPaciente);
    };

    // Manejar cambios en el formulario
    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setCurrentPaciente({ ...currentPaciente, [name]: value });
    };

    // Guardar el formulario (CREATE o UPDATE)
    const handleSubmit = (e) => {
        e.preventDefault();

        if (isEditing) {
            // Lógica de Edición (UPDATE)
            setPacientes(pacientes.map(p => p.id === currentPaciente.id 
                ? currentPaciente 
                : p)
            );
            showMessage(`[ACTUALIZADO] Paciente ${currentPaciente.nombre} modificado con éxito.`);
        } else {
            // Lógica de Creación (CREATE)
            // Generar ID simple, empezando desde el ID máximo + 1
            const newId = pacientes.length > 0 ? Math.max(...pacientes.map(p => p.id)) + 1 : 100;
            
            // Al llamar a setPacientes, el useEffect guarda los datos permanentemente
            setPacientes([...pacientes, { ...currentPaciente, id: newId }]);
            showMessage(`[CREADO] Paciente ${currentPaciente.nombre} agregado con éxito.`);
        }

        closeModal();
    };


    return (
        <div className="p-8 max-w-7xl mx-auto">

            {/* Notificación Visual Flotante */}
            {message && (
                <div className="fixed top-0 left-1/2 transform -translate-x-1/2 mt-4 z-50">
                    <div className="bg-green-500 text-white font-bold py-2 px-4 rounded-lg shadow-xl animate-pulse transition duration-500">
                        {message}
                    </div>
                </div>
            )}

            <h1 className="text-3xl font-extrabold text-gray-900 mb-6">Gestión de Pacientes</h1>

            {/* Botón para crear */}
            <div className="mb-6">
                <button
                    onClick={handleCreate} 
                    className="flex items-center px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg shadow-md hover:bg-indigo-700 transition duration-150"
                >
                    + Agregar Nuevo Paciente
                </button>
            </div>

            <h2 className="text-xl font-semibold text-gray-700 mb-4">Listado de Pacientes ({pacientes.length})</h2>

            {/* Tabla de Pacientes */}
            <div className="overflow-x-auto bg-white shadow-lg rounded-xl">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Edad</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Médico Asignado</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Teléfono</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {pacientes.map((paciente) => (
                            <tr key={paciente.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{paciente.id}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{paciente.nombre}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{paciente.edad}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{paciente.medico_asignado}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{paciente.telefono}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button
                                        onClick={() => handleEdit(paciente)} 
                                        className="text-indigo-600 hover:text-indigo-900 mr-4 transition duration-150"
                                    >
                                        Editar
                                    </button>
                                    <button
                                        onClick={() => handleDelete(paciente)} 
                                        className="text-red-600 hover:text-red-900 transition duration-150"
                                    >
                                        Eliminar
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* MODAL de CREAR/EDITAR */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6">
                        <h3 className="text-2xl font-bold mb-4 text-gray-900">
                            {isEditing ? 'Editar Paciente' : 'Agregar Nuevo Paciente'}
                        </h3>
                        
                        <form onSubmit={handleSubmit}>
                            
                            {/* Campo Nombre */}
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Nombre:</label>
                                <input
                                    type="text"
                                    name="nombre"
                                    required
                                    value={currentPaciente.nombre}
                                    onChange={handleFormChange}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="Nombre completo del paciente"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                
                                {/* Campo Edad */}
                                <div className="mb-4">
                                    <label className="block text-gray-700 text-sm font-medium mb-2">Edad:</label>
                                    <input
                                        type="number"
                                        name="edad"
                                        required
                                        value={currentPaciente.edad}
                                        onChange={handleFormChange}
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        placeholder="Ej: 30"
                                    />
                                </div>
                                
                                {/* Campo Teléfono */}
                                <div className="mb-4">
                                    <label className="block text-gray-700 text-sm font-medium mb-2">Teléfono:</label>
                                    <input
                                        type="tel"
                                        name="telefono"
                                        required
                                        value={currentPaciente.telefono}
                                        onChange={handleFormChange}
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        placeholder="55-1234-5678"
                                    />
                                </div>
                            </div>

                            {/* Campo Médico Asignado */}
                            <div className="mb-6">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Médico Asignado:</label>
                                <input
                                    type="text"
                                    name="medico_asignado"
                                    required
                                    value={currentPaciente.medico_asignado}
                                    onChange={handleFormChange}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="Nombre del médico (Ej: Dr. Javier)"
                                />
                            </div>

                            {/* Botones de acción */}
                            <div className="flex justify-end space-x-4">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg hover:bg-gray-400 transition duration-150"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-indigo-700 transition duration-150"
                                >
                                    {isEditing ? 'Guardar Cambios' : 'Guardar Paciente'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL de CONFIRMACIÓN de ELIMINACIÓN */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6">
                        <h3 className="text-xl font-bold mb-4 text-red-600">Confirmar Eliminación</h3>
                        <p className="text-gray-700 mb-6">
                            ¿Estás seguro de que quieres eliminar al paciente **{currentPaciente.nombre}** (ID: {currentPaciente.id})? Esta acción no se puede deshacer.
                        </p>
                        
                        <div className="flex justify-end space-x-4">
                            <button
                                type="button"
                                onClick={() => setIsDeleteModalOpen(false)}
                                className="bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg hover:bg-gray-400 transition duration-150"
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                onClick={confirmDelete}
                                className="bg-red-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-700 transition duration-150"
                            >
                                Sí, Eliminar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}