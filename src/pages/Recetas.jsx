import React, { useState, useEffect } from 'react';

// Nombre de la clave que usaremos en el localStorage para recetas
const STORAGE_KEY = 'adminRecetasData';

// Estructura de datos inicial si no hay nada en localStorage
const initialRecetasData = [
    { 
        id: 1, 
        paciente: 'Ana García', 
        medico: 'Dr. Lisset', 
        fecha_emision: '2025-11-20', 
        contenido: "Paracetamol 500mg - Tomar 1 tableta cada 8 horas por 5 días.\nReposo absoluto."
    },
    { 
        id: 2, 
        paciente: 'Roberto Pérez', 
        medico: 'Dr. Javier', 
        fecha_emision: '2025-11-21', 
        contenido: "Amoxicilina 250mg/5ml - Tomar 5ml cada 12 horas por 7 días."
    }
];

const initialReceta = {
    id: null, 
    paciente: '', 
    medico: '', 
    fecha_emision: '',
    contenido: ''
};

export default function RecetasView() {
    // 1. Cargar datos del localStorage o usar los iniciales
    const [recetas, setRecetas] = useState(() => {
        try {
            const storedData = localStorage.getItem(STORAGE_KEY);
            return storedData ? JSON.parse(storedData) : initialRecetasData;
        } catch (error) {
            console.error("Error cargando datos de localStorage para recetas:", error);
            return initialRecetasData;
        }
    });

    // 2. Usar useEffect para guardar los datos cada vez que 'recetas' cambie
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(recetas));
        } catch (error) {
            console.error("Error guardando datos de recetas en localStorage:", error);
        }
    }, [recetas]); // Se ejecuta cada vez que la lista de recetas cambia

    // Estados para la Interfaz
    const [message, setMessage] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [currentReceta, setCurrentReceta] = useState(initialReceta);
    const [isEditing, setIsEditing] = useState(false);

    // --- Funciones de Utilidad y Notificación ---
    const showMessage = (msg) => {
        setMessage(msg);
        setTimeout(() => setMessage(''), 3000);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setIsEditing(false);
        setCurrentReceta(initialReceta);
    };

    // --- Lógica del CRUD ---

    // CREAR/EDITAR
    const handleCreate = () => {
        setIsEditing(false);
        // Establecer la fecha de emisión por defecto a hoy
        const today = new Date().toISOString().substring(0, 10);
        setCurrentReceta({...initialReceta, fecha_emision: today});
        setIsModalOpen(true);
    };

    const handleEdit = (receta) => {
        setIsEditing(true);
        setCurrentReceta(receta); 
        setIsModalOpen(true);
    };

    // ELIMINAR (Abre la modal de confirmación)
    const handleDelete = (receta) => {
        setCurrentReceta(receta);
        setIsDeleteModalOpen(true);
    };

    // Confirmación de ELIMINAR
    const confirmDelete = () => {
        // Al llamar a setRecetas, el useEffect guarda los datos permanentemente
        setRecetas(recetas.filter(r => r.id !== currentReceta.id));
        showMessage(`[ELIMINADA] Receta de ${currentReceta.paciente} eliminada permanentemente.`);
        setIsDeleteModalOpen(false);
        setCurrentReceta(initialReceta);
    };

    // Manejar cambios en el formulario
    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setCurrentReceta({ ...currentReceta, [name]: value });
    };

    // Guardar el formulario (CREATE o UPDATE)
    const handleSubmit = (e) => {
        e.preventDefault();

        if (isEditing) {
            // Lógica de Edición (UPDATE)
            setRecetas(recetas.map(r => r.id === currentReceta.id 
                ? currentReceta 
                : r)
            );
            showMessage(`[ACTUALIZADA] Receta para ${currentReceta.paciente} modificada con éxito.`);
        } else {
            // Lógica de Creación (CREATE)
            // Generar ID simple
            const newId = recetas.length > 0 ? Math.max(...recetas.map(r => r.id)) + 1 : 1;
            
            // Al llamar a setRecetas, el useEffect guarda los datos permanentemente
            setRecetas([...recetas, { ...currentReceta, id: newId }]);
            showMessage(`[CREADA] Receta para ${currentReceta.paciente} emitida con éxito.`);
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

            <h1 className="text-3xl font-extrabold text-gray-900 mb-6">Gestión de Recetas Médicas</h1>

            {/* Botón para crear */}
            <div className="mb-6">
                <button
                    onClick={handleCreate} 
                    className="flex items-center px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg shadow-md hover:bg-indigo-700 transition duration-150"
                >
                    + Emitir Nueva Receta
                </button>
            </div>

            <h2 className="text-xl font-semibold text-gray-700 mb-4">Recetas Emitidas ({recetas.length})</h2>

            {/* Tabla de Recetas */}
            <div className="overflow-x-auto bg-white shadow-lg rounded-xl">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Paciente</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Médico</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contenido (Extracto)</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {recetas.map((receta) => (
                            <tr key={receta.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{receta.id}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{receta.fecha_emision}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{receta.paciente}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{receta.medico}</td>
                                <td className="px-6 py-4 max-w-xs overflow-hidden text-ellipsis text-sm text-gray-500">
                                    {receta.contenido.substring(0, 50)}...
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button
                                        onClick={() => handleEdit(receta)} 
                                        className="text-indigo-600 hover:text-indigo-900 mr-4 transition duration-150"
                                    >
                                        Editar
                                    </button>
                                    <button
                                        onClick={() => handleDelete(receta)} 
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
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl p-6">
                        <h3 className="text-2xl font-bold mb-4 text-gray-900">
                            {isEditing ? 'Editar Receta' : 'Emitir Nueva Receta'}
                        </h3>
                        
                        <form onSubmit={handleSubmit}>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                
                                {/* Campo Paciente */}
                                <div className="mb-4">
                                    <label className="block text-gray-700 text-sm font-medium mb-2">Paciente:</label>
                                    <input
                                        type="text"
                                        name="paciente"
                                        required
                                        value={currentReceta.paciente}
                                        onChange={handleFormChange}
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        placeholder="Nombre del Paciente"
                                    />
                                </div>
                                
                                {/* Campo Médico */}
                                <div className="mb-4">
                                    <label className="block text-gray-700 text-sm font-medium mb-2">Médico Emisor:</label>
                                    <input
                                        type="text"
                                        name="medico"
                                        required
                                        value={currentReceta.medico}
                                        onChange={handleFormChange}
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        placeholder="Nombre del Médico"
                                    />
                                </div>

                                {/* Campo Fecha de Emisión */}
                                <div className="mb-4">
                                    <label className="block text-gray-700 text-sm font-medium mb-2">Fecha de Emisión:</label>
                                    <input
                                        type="date"
                                        name="fecha_emision"
                                        required
                                        value={currentReceta.fecha_emision}
                                        onChange={handleFormChange}
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                            </div>

                            {/* Campo Contenido de la Receta */}
                            <div className="mb-6">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Contenido de la Receta (Medicamentos y Dosis):</label>
                                <textarea
                                    name="contenido"
                                    required
                                    rows="6"
                                    value={currentReceta.contenido}
                                    onChange={handleFormChange}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="Ejemplo: Ibuprofeno 600mg - Tomar 1 cada 12 horas. Próxima revisión en 7 días."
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
                                    {isEditing ? 'Guardar Receta' : 'Emitir Receta'}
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
                            ¿Estás seguro de que quieres eliminar la receta para **{currentReceta.paciente}** emitida por el Dr. **{currentReceta.medico}**?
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