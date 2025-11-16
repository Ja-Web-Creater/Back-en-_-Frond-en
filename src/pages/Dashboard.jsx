import React, { useState, useEffect } from 'react';

// Nombre de la clave que usaremos en el localStorage
const STORAGE_KEY = 'adminMedicosData';

// Estructura de datos inicial si no hay nada en localStorage
const initialMedicosData = [
    { id: 1, nombre: 'Dr. Lisset', especialidad: 'Cardiología', consultorio_id: 101, correo: 'lisset@clinic.com' },
    { id: 2, nombre: 'Dr. Javier', especialidad: 'Pediatría', consultorio_id: 205, correo: 'javier@clinic.com' }
];

const initialMedico = {
    id: null, 
    nombre: '', 
    especialidad: '', 
    consultorio_id: '',
    correo: '',         
    password: ''       
};

export default function DashboardView() {
    // 1. Cargar datos del localStorage o usar los iniciales
    const [medicos, setMedicos] = useState(() => {
        try {
            const storedData = localStorage.getItem(STORAGE_KEY);
            return storedData ? JSON.parse(storedData) : initialMedicosData;
        } catch (error) {
            console.error("Error cargando datos de localStorage:", error);
            return initialMedicosData;
        }
    });

    // 2. Usar useEffect para guardar los datos cada vez que 'medicos' cambie
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(medicos));
        } catch (error) {
            console.error("Error guardando datos en localStorage:", error);
        }
    }, [medicos]); // Se ejecuta cada vez que la lista de médicos cambia

    // Estados para la Interfaz
    const [message, setMessage] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [currentMedico, setCurrentMedico] = useState(initialMedico);
    const [isEditing, setIsEditing] = useState(false);

    // --- Funciones de Utilidad y Notificación ---
    const showMessage = (msg) => {
        setMessage(msg);
        setTimeout(() => setMessage(''), 3000);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setIsEditing(false);
        setCurrentMedico(initialMedico);
    };

    // --- Lógica del CRUD ---

    // CREAR/EDITAR
    const handleCreate = () => {
        setIsEditing(false);
        setCurrentMedico(initialMedico);
        setIsModalOpen(true);
    };

    const handleEdit = (medico) => {
        setIsEditing(true);
        setCurrentMedico({ ...medico, password: '' }); 
        setIsModalOpen(true);
    };

    // ELIMINAR (Abre la modal de confirmación)
    const handleDelete = (medico) => {
        setCurrentMedico(medico);
        setIsDeleteModalOpen(true);
    };

    // Confirmación de ELIMINAR
    const confirmDelete = () => {
        // Al llamar a setMedicos, el useEffect guarda los datos permanentemente
        setMedicos(medicos.filter(m => m.id !== currentMedico.id));
        showMessage(`[ELIMINADO] Médico ${currentMedico.nombre} eliminado permanentemente.`);
        setIsDeleteModalOpen(false);
        setCurrentMedico(initialMedico);
    };

    // Manejar cambios en el formulario
    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setCurrentMedico({ ...currentMedico, [name]: value });
    };

    // Guardar el formulario (CREATE o UPDATE)
    const handleSubmit = (e) => {
        e.preventDefault();

        if (isEditing) {
            // Lógica de Edición (UPDATE)
            const updatedMedico = { ...currentMedico };
            if (updatedMedico.password === '') {
                 delete updatedMedico.password;
            }

            // Al llamar a setMedicos, el useEffect guarda los datos permanentemente
            setMedicos(medicos.map(m => m.id === currentMedico.id 
                ? { ...m, ...updatedMedico } 
                : m)
            );
            showMessage(`[ACTUALIZADO] Médico ${currentMedico.nombre} modificado con éxito.`);
        } else {
            // Lógica de Creación (CREATE)
            const newId = medicos.length > 0 ? Math.max(...medicos.map(m => m.id)) + 1 : 1;
            
            // Al llamar a setMedicos, el useEffect guarda los datos permanentemente
            setMedicos([...medicos, { ...currentMedico, id: newId }]);
            showMessage(`[CREADO] Médico ${currentMedico.nombre} agregado con éxito.`);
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

            <h1 className="text-3xl font-extrabold text-gray-900 mb-6">Panel de Administración Médica</h1>

            {/* Botón para crear */}
            <div className="mb-6">
                <button
                    onClick={handleCreate} 
                    className="flex items-center px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg shadow-md hover:bg-indigo-700 transition duration-150"
                >
                    + Agregar Nuevo Médico
                </button>
            </div>

            <h2 className="text-xl font-semibold text-gray-700 mb-4">Gestión de Médicos ({medicos.length})</h2>

            {/* Tabla de Médicos */}
            <div className="overflow-x-auto bg-white shadow-lg rounded-xl">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Especialidad</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Consultorio ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Correo</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {medicos.map((medico) => (
                            <tr key={medico.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{medico.id}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{medico.nombre}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{medico.especialidad}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{medico.consultorio_id}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{medico.correo}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button
                                        onClick={() => handleEdit(medico)} 
                                        className="text-indigo-600 hover:text-indigo-900 mr-4 transition duration-150"
                                    >
                                        Editar
                                    </button>
                                    <button
                                        onClick={() => handleDelete(medico)} 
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
                            {isEditing ? 'Editar Médico' : 'Agregar Nuevo Médico'}
                        </h3>
                        
                        <form onSubmit={handleSubmit}>
                            
                            {/* Grupo de datos personales/profesionales */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Campo Nombre */}
                                <div className="mb-4">
                                    <label className="block text-gray-700 text-sm font-medium mb-2">Nombre:</label>
                                    <input
                                        type="text"
                                        name="nombre"
                                        required
                                        value={currentMedico.nombre}
                                        onChange={handleFormChange}
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        placeholder="Nombre completo"
                                    />
                                </div>

                                {/* Campo Especialidad */}
                                <div className="mb-4">
                                    <label className="block text-gray-700 text-sm font-medium mb-2">Especialidad:</label>
                                    <input
                                        type="text"
                                        name="especialidad"
                                        required
                                        value={currentMedico.especialidad}
                                        onChange={handleFormChange}
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        placeholder="Ej: Pediatría, Dermatología"
                                    />
                                </div>
                                
                                {/* Campo Consultorio ID */}
                                <div className="mb-4">
                                    <label className="block text-gray-700 text-sm font-medium mb-2">Consultorio ID:</label>
                                    <input
                                        type="number"
                                        name="consultorio_id"
                                        required
                                        value={currentMedico.consultorio_id || ''}
                                        onChange={handleFormChange}
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        placeholder="Ej: 101"
                                    />
                                </div>
                                
                                {/* Campo Correo */}
                                <div className="mb-4">
                                    <label className="block text-gray-700 text-sm font-medium mb-2">Correo Electrónico:</label>
                                    <input
                                        type="email"
                                        name="correo"
                                        required
                                        value={currentMedico.correo}
                                        onChange={handleFormChange}
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        placeholder="correo@dominio.com"
                                    />
                                </div>
                            </div>

                            {/* Campo Contraseña */}
                            <div className="mb-6">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Contraseña {isEditing ? '(Dejar vacío para no cambiar)' : '*'}:</label>
                                <input
                                    type="password"
                                    name="password"
                                    required={!isEditing}
                                    value={currentMedico.password}
                                    onChange={handleFormChange}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder={isEditing ? '••••••••' : 'Contraseña inicial'}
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
                                    {isEditing ? 'Guardar Cambios' : 'Guardar Médico'}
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
                            ¿Estás seguro de que quieres eliminar al médico **{currentMedico.nombre}** (ID: {currentMedico.id})? Esta acción no se puede deshacer.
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