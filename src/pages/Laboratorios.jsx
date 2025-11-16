import React, { useState, useEffect } from 'react';

// Nombre de la clave que usaremos en el localStorage para laboratorios
const STORAGE_KEY = 'adminLaboratoriosData';

// Estructura de datos inicial si no hay nada en localStorage
const initialLaboratoriosData = [
    { 
        id: 1, 
        paciente: 'Ana García', 
        examen: 'Biometría Hemática', 
        fecha_resultado: '2025-11-18', 
        hallazgos: "Hemoglobina normal (13.5 g/dL). Leucocitos ligeramente altos (11,000/µL). No requiere acción inmediata."
    },
    { 
        id: 2, 
        paciente: 'Roberto Pérez', 
        examen: 'Química Sanguínea', 
        fecha_resultado: '2025-11-20', 
        hallazgos: "Glucosa en ayunas: 92 mg/dL. Colesterol total: 180 mg/dL. Resultados dentro del rango normal."
    }
];

const initialLaboratorio = {
    id: null, 
    paciente: '', 
    examen: '', 
    fecha_resultado: '',
    hallazgos: ''
};

export default function LaboratoriosView() {
    // 1. Cargar datos del localStorage o usar los iniciales
    const [laboratorios, setLaboratorios] = useState(() => {
        try {
            const storedData = localStorage.getItem(STORAGE_KEY);
            return storedData ? JSON.parse(storedData) : initialLaboratoriosData;
        } catch (error) {
            console.error("Error cargando datos de localStorage para laboratorios:", error);
            return initialLaboratoriosData;
        }
    });

    // 2. Usar useEffect para guardar los datos cada vez que 'laboratorios' cambie
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(laboratorios));
        } catch (error) {
            console.error("Error guardando datos de laboratorios en localStorage:", error);
        }
    }, [laboratorios]); // Se ejecuta cada vez que la lista de laboratorios cambia

    // Estados para la Interfaz
    const [message, setMessage] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [currentLaboratorio, setCurrentLaboratorio] = useState(initialLaboratorio);
    const [isEditing, setIsEditing] = useState(false);

    // --- Funciones de Utilidad y Notificación ---
    const showMessage = (msg) => {
        setMessage(msg);
        setTimeout(() => setMessage(''), 3000);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setIsEditing(false);
        setCurrentLaboratorio(initialLaboratorio);
    };

    // --- Lógica del CRUD ---

    // CREAR/EDITAR
    const handleCreate = () => {
        setIsEditing(false);
        // Establecer la fecha de resultado por defecto a hoy
        const today = new Date().toISOString().substring(0, 10);
        setCurrentLaboratorio({...initialLaboratorio, fecha_resultado: today});
        setIsModalOpen(true);
    };

    const handleEdit = (laboratorio) => {
        setIsEditing(true);
        setCurrentLaboratorio(laboratorio); 
        setIsModalOpen(true);
    };

    // ELIMINAR (Abre la modal de confirmación)
    const handleDelete = (laboratorio) => {
        setCurrentLaboratorio(laboratorio);
        setIsDeleteModalOpen(true);
    };

    // Confirmación de ELIMINAR
    const confirmDelete = () => {
        // Al llamar a setLaboratorios, el useEffect guarda los datos permanentemente
        setLaboratorios(laboratorios.filter(l => l.id !== currentLaboratorio.id));
        showMessage(`[ELIMINADO] Resultado de ${currentLaboratorio.examen} de ${currentLaboratorio.paciente} eliminado.`);
        setIsDeleteModalOpen(false);
        setCurrentLaboratorio(initialLaboratorio);
    };

    // Manejar cambios en el formulario
    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setCurrentLaboratorio({ ...currentLaboratorio, [name]: value });
    };

    // Guardar el formulario (CREATE o UPDATE)
    const handleSubmit = (e) => {
        e.preventDefault();

        if (isEditing) {
            // Lógica de Edición (UPDATE)
            setLaboratorios(laboratorios.map(l => l.id === currentLaboratorio.id 
                ? currentLaboratorio 
                : l)
            );
            showMessage(`[ACTUALIZADO] Resultado de ${currentLaboratorio.examen} modificado con éxito.`);
        } else {
            // Lógica de Creación (CREATE)
            // Generar ID simple
            const newId = laboratorios.length > 0 ? Math.max(...laboratorios.map(l => l.id)) + 1 : 1;
            
            // Al llamar a setLaboratorios, el useEffect guarda los datos permanentemente
            setLaboratorios([...laboratorios, { ...currentLaboratorio, id: newId }]);
            showMessage(`[CREADO] Resultado de ${currentLaboratorio.examen} guardado con éxito.`);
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

            <h1 className="text-3xl font-extrabold text-gray-900 mb-6">Gestión de Resultados de Laboratorio</h1>

            {/* Botón para crear */}
            <div className="mb-6">
                <button
                    onClick={handleCreate} 
                    className="flex items-center px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg shadow-md hover:bg-indigo-700 transition duration-150"
                >
                    + Registrar Nuevo Resultado
                </button>
            </div>

            <h2 className="text-xl font-semibold text-gray-700 mb-4">Resultados de Exámenes ({laboratorios.length})</h2>

            {/* Tabla de Laboratorios */}
            <div className="overflow-x-auto bg-white shadow-lg rounded-xl">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Paciente</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Examen</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha Resultado</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hallazgos (Extracto)</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {laboratorios.map((lab) => (
                            <tr key={lab.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{lab.id}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{lab.paciente}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{lab.examen}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{lab.fecha_resultado}</td>
                                <td className="px-6 py-4 max-w-xs overflow-hidden text-ellipsis text-sm text-gray-500">
                                    {lab.hallazgos.substring(0, 50)}...
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button
                                        onClick={() => handleEdit(lab)} 
                                        className="text-indigo-600 hover:text-indigo-900 mr-4 transition duration-150"
                                    >
                                        Editar
                                    </button>
                                    <button
                                        onClick={() => handleDelete(lab)} 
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
                            {isEditing ? 'Editar Resultado' : 'Registrar Nuevo Resultado'}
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
                                        value={currentLaboratorio.paciente}
                                        onChange={handleFormChange}
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        placeholder="Nombre del Paciente"
                                    />
                                </div>
                                
                                {/* Campo Examen */}
                                <div className="mb-4">
                                    <label className="block text-gray-700 text-sm font-medium mb-2">Tipo de Examen:</label>
                                    <input
                                        type="text"
                                        name="examen"
                                        required
                                        value={currentLaboratorio.examen}
                                        onChange={handleFormChange}
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        placeholder="Ej: Biometría Hemática, Rayos X"
                                    />
                                </div>

                                {/* Campo Fecha de Resultado */}
                                <div className="mb-4">
                                    <label className="block text-gray-700 text-sm font-medium mb-2">Fecha de Resultado:</label>
                                    <input
                                        type="date"
                                        name="fecha_resultado"
                                        required
                                        value={currentLaboratorio.fecha_resultado}
                                        onChange={handleFormChange}
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                            </div>

                            {/* Campo Hallazgos */}
                            <div className="mb-6">
                                <label className="block text-gray-700 text-sm font-medium mb-2">Hallazgos y Observaciones:</label>
                                <textarea
                                    name="hallazgos"
                                    required
                                    rows="6"
                                    value={currentLaboratorio.hallazgos}
                                    onChange={handleFormChange}
                                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="Detalles de los resultados, valores relevantes y conclusiones médicas."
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
                                    {isEditing ? 'Guardar Resultado' : 'Registrar Resultado'}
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
                            ¿Estás seguro de que quieres eliminar el resultado del examen **{currentLaboratorio.examen}** del paciente **{currentLaboratorio.paciente}**?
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