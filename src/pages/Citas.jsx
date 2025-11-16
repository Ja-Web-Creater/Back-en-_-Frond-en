import React, { useState, useEffect } from 'react';

// Nombre de la clave que usaremos en el localStorage para citas
const STORAGE_KEY = 'adminCitasData';

// Estructura de datos inicial si no hay nada en localStorage
const initialCitasData = [
    { id: 1, fecha: '2025-11-20', hora: '10:00', paciente: 'Ana García', medico: 'Dr. Lisset', motivo: 'Chequeo anual' },
    { id: 2, fecha: '2025-11-21', hora: '15:30', paciente: 'Roberto Pérez', medico: 'Dr. Javier', motivo: 'Consulta pediátrica' }
];

const initialCita = {
    id: null, 
    fecha: '', 
    hora: '', 
    paciente: '',
    medico: '',
    motivo: ''
};

export default function CitasView() {
    // 1. Cargar datos del localStorage o usar los iniciales
    const [citas, setCitas] = useState(() => {
        try {
            const storedData = localStorage.getItem(STORAGE_KEY);
            return storedData ? JSON.parse(storedData) : initialCitasData;
        } catch (error) {
            console.error("Error cargando datos de localStorage para citas:", error);
            return initialCitasData;
        }
    });

    // 2. Usar useEffect para guardar los datos cada vez que 'citas' cambie
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(citas));
        } catch (error) {
            console.error("Error guardando datos de citas en localStorage:", error);
        }
    }, [citas]); // Se ejecuta cada vez que la lista de citas cambia

    // Estados para la Interfaz
    const [message, setMessage] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [currentCita, setCurrentCita] = useState(initialCita);
    const [isEditing, setIsEditing] = useState(false);

    // --- Funciones de Utilidad y Notificación ---
    const showMessage = (msg) => {
        setMessage(msg);
        setTimeout(() => setMessage(''), 3000);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setIsEditing(false);
        setCurrentCita(initialCita);
    };

    // --- Lógica del CRUD ---

    // CREAR/EDITAR
    const handleCreate = () => {
        setIsEditing(false);
        setCurrentCita(initialCita);
        setIsModalOpen(true);
    };

    const handleEdit = (cita) => {
        setIsEditing(true);
        setCurrentCita(cita); 
        setIsModalOpen(true);
    };

    // ELIMINAR (Abre la modal de confirmación)
    const handleDelete = (cita) => {
        setCurrentCita(cita);
        setIsDeleteModalOpen(true);
    };

    // Confirmación de ELIMINAR
    const confirmDelete = () => {
        // Al llamar a setCitas, el useEffect guarda los datos permanentemente
        setCitas(citas.filter(c => c.id !== currentCita.id));
        showMessage(`[ELIMINADO] Cita de ${currentCita.paciente} eliminada permanentemente.`);
        setIsDeleteModalOpen(false);
        setCurrentCita(initialCita);
    };

    // Manejar cambios en el formulario
    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setCurrentCita({ ...currentCita, [name]: value });
    };

    // Guardar el formulario (CREATE o UPDATE)
    const handleSubmit = (e) => {
        e.preventDefault();

        if (isEditing) {
            // Lógica de Edición (UPDATE)
            setCitas(citas.map(c => c.id === currentCita.id 
                ? currentCita 
                : c)
            );
            showMessage(`[ACTUALIZADA] Cita de ${currentCita.paciente} modificada con éxito.`);
        } else {
            // Lógica de Creación (CREATE)
            // Generar ID simple, empezando desde el ID máximo + 1
            const newId = citas.length > 0 ? Math.max(...citas.map(c => c.id)) + 1 : 1;
            
            // Al llamar a setCitas, el useEffect guarda los datos permanentemente
            setCitas([...citas, { ...currentCita, id: newId }]);
            showMessage(`[CREADA] Cita para ${currentCita.paciente} agendada con éxito.`);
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

            <h1 className="text-3xl font-extrabold text-gray-900 mb-6">Gestión de Citas Médicas</h1>

            {/* Botón para crear */}
            <div className="mb-6">
                <button
                    onClick={handleCreate} 
                    className="flex items-center px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg shadow-md hover:bg-indigo-700 transition duration-150"
                >
                    + Agendar Nueva Cita
                </button>
            </div>

            <h2 className="text-xl font-semibold text-gray-700 mb-4">Próximas Citas ({citas.length})</h2>

            {/* Tabla de Citas */}
            <div className="overflow-x-auto bg-white shadow-lg rounded-xl">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hora</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Paciente</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Médico</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Motivo</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {citas.map((cita) => (
                            <tr key={cita.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{cita.id}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{cita.fecha}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{cita.hora}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{cita.paciente}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{cita.medico}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{cita.motivo}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button
                                        onClick={() => handleEdit(cita)} 
                                        className="text-indigo-600 hover:text-indigo-900 mr-4 transition duration-150"
                                    >
                                        Editar
                                    </button>
                                    <button
                                        onClick={() => handleDelete(cita)} 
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
                            {isEditing ? 'Editar Cita' : 'Agendar Nueva Cita'}
                        </h3>
                        
                        <form onSubmit={handleSubmit}>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Campo Fecha */}
                                <div className="mb-4">
                                    <label className="block text-gray-700 text-sm font-medium mb-2">Fecha:</label>
                                    <input
                                        type="date"
                                        name="fecha"
                                        required
                                        value={currentCita.fecha}
                                        onChange={handleFormChange}
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>

                                {/* Campo Hora */}
                                <div className="mb-4">
                                    <label className="block text-gray-700 text-sm font-medium mb-2">Hora:</label>
                                    <input
                                        type="time"
                                        name="hora"
                                        required
                                        value={currentCita.hora}
                                        onChange={handleFormChange}
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                                
                                {/* Campo Paciente */}
                                <div className="mb-4">
                                    <label className="block text-gray-700 text-sm font-medium mb-2">Paciente:</label>
                                    <input
                                        type="text"
                                        name="paciente"
                                        required
                                        value={currentCita.paciente}
                                        onChange={handleFormChange}
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        placeholder="Nombre del Paciente"
                                    />
                                </div>
                                
                                {/* Campo Médico */}
                                <div className="mb-4">
                                    <label className="block text-gray-700 text-sm font-medium mb-2">Médico Asignado:</label>
                                    <input
                                        type="text"
                                        name="medico"
                                        required
                                        value={currentCita.medico}
                                        onChange={handleFormChange}
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        placeholder="Nombre del Médico"
                                    />
                                </div>
                            </div>

                            {/* Campo Motivo */}
                            <div className="mb-6">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Motivo de la Cita:</label>
                                <textarea
                                    name="motivo"
                                    required
                                    rows="3"
                                    value={currentCita.motivo}
                                    onChange={handleFormChange}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="Descripción breve de la consulta"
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
                                    {isEditing ? 'Guardar Cambios' : 'Agendar Cita'}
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
                            ¿Estás seguro de que quieres eliminar la cita para **{currentCita.paciente}** el **{currentCita.fecha}**?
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