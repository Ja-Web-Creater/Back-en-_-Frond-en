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

// --- Componente de la Plantilla de Impresión (Solo se muestra en el diálogo de impresión) ---
const PrintRecetaTemplate = ({ receta }) => (
    // IMPORTANTE: Este div debe ser el único elemento visible en @media print
    <div id="print-area" className="print-receta-container">
        <header className="receta-header">
            <div className="receta-title">CLÍNICA MÉDICA VITAL</div>
            <p className="text-xs">Servicios de Consulta General | Tel: (555) 555-0101</p>
        </header>
        
        <section className="info-grid-print">
            <div>
                <strong>Paciente:</strong> {receta.paciente}
            </div>
            <div>
                <strong>Fecha de Emisión:</strong> {receta.fecha_emision}
            </div>
            <div>
                <strong>Médico Emisor:</strong> {receta.medico}
            </div>
        </section>
        
        <section className="receta-content-print">
            <h4 className="text-lg font-bold mb-2 underline">PRESCRIPCIÓN:</h4>
            {/* Usamos white-space: pre-wrap para respetar los saltos de línea del textarea */}
            <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{receta.contenido}</p>
        </section>

        <footer className="receta-footer-print">
            <div className="signature-line"></div>
            <p>Firma y Sello del Médico</p>
            <p className="mt-4 text-xs">--- Documento de uso exclusivo del paciente ---</p>
        </footer>
    </div>
);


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
    }, [recetas]); 

    // Estados para la Interfaz
    const [message, setMessage] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [currentReceta, setCurrentReceta] = useState(initialReceta);
    const [isEditing, setIsEditing] = useState(false);

    // --- Funciones de Utilidad y Notificación ---
    const showMessage = (msg, type = 'success') => {
        setMessage({ msg, type });
        // Mantenemos el mensaje de impresión más tiempo para que el usuario lo lea
        const duration = type === 'info' ? 5000 : 3000;
        setTimeout(() => setMessage(''), duration);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setIsEditing(false);
        setCurrentReceta(initialReceta);
    };

    // --- Lógica de Impresión (Usando la función nativa del navegador) ---
    const handlePrint = () => {
        // Al llamar a window.print(), el media query @media print hace que solo se vea la plantilla.
        window.print();
        showMessage("Abre el diálogo de impresión y selecciona 'Guardar como PDF' para descargar.", 'info');
    };

    // --- Lógica del CRUD ---

    const handleCreate = () => {
        setIsEditing(false);
        const today = new Date().toISOString().substring(0, 10);
        setCurrentReceta({...initialReceta, fecha_emision: today});
        setIsModalOpen(true);
    };

    const handleEdit = (receta) => {
        setIsEditing(true);
        setCurrentReceta(receta); 
        setIsModalOpen(true);
    };

    const handleDelete = (receta) => {
        setCurrentReceta(receta);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = () => {
        setRecetas(recetas.filter(r => r.id !== currentReceta.id));
        showMessage(`[ELIMINADA] Receta de ${currentReceta.paciente} eliminada permanentemente.`, 'success');
        setIsDeleteModalOpen(false);
        setCurrentReceta(initialReceta);
    };

    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setCurrentReceta({ ...currentReceta, [name]: value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (isEditing) {
            setRecetas(recetas.map(r => r.id === currentReceta.id ? currentReceta : r));
            showMessage(`[ACTUALIZADA] Receta para ${currentReceta.paciente} modificada con éxito.`, 'success');
        } else {
            const newId = recetas.length > 0 ? Math.max(...recetas.map(r => r.id)) + 1 : 1;
            setRecetas([...recetas, { ...currentReceta, id: newId }]);
            showMessage(`[CREADA] Receta para ${currentReceta.paciente} emitida con éxito.`, 'success');
        }

        // NO cerramos el modal si estamos creando para permitir la impresión inmediata
        if (!isEditing) {
            setIsEditing(true); // Pasar a modo edición para mostrar el botón de imprimir
        } else {
            closeModal();
        }
    };


    return (
        // El estilo global para la impresión va aquí, en el head invisible.
        <>
            {/* Estilos para impresión (media print) - SOLUCIÓN AGRESIVA FINAL */}
            <style>{`
                @media print {
                    /* 1. Ocultar todos los elementos de la página */
                    body {
                        visibility: hidden;
                        overflow: hidden; /* Prevenir scroll no deseado */
                        padding: 0;
                        margin: 0;
                    }
                    
                    /* Ocultar elementos específicos de la aplicación que pudieran persistir */
                    .no-print, #app {
                        display: none !important;
                    }

                    /* 2. El contenedor de la plantilla de impresión es la excepción. Hacemos visible a él y sus hijos. */
                    .print-only,
                    .print-only * {
                        visibility: visible;
                        display: block !important; 
                    }
                    
                    /* 3. Posicionar la plantilla en la parte superior izquierda de la página */
                    .print-only {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                        height: auto;
                        padding: 0;
                        margin: 0;
                        z-index: 9999; /* Asegurar que esté por encima de cualquier cosa oculta */
                    }

                    /* Estilos para la plantilla A4 */
                    .print-receta-container {
                        width: 210mm; 
                        min-height: 297mm;
                        padding: 20mm;
                        font-family: 'Inter', sans-serif;
                        color: black;
                        margin: 0 auto;
                        box-shadow: none; /* Eliminar cualquier sombra que se pudiera imprimir */
                    }
                    .receta-header {
                        border-bottom: 2px solid #1f2937;
                        padding-bottom: 10px;
                        margin-bottom: 20px;
                        text-align: center;
                    }
                    .receta-title {
                        font-size: 24pt;
                        font-weight: bold;
                        color: #1f2937; 
                    }
                    .info-grid-print {
                        display: flex;
                        justify-content: space-between;
                        margin-bottom: 30px;
                        font-size: 10pt;
                    }
                    .receta-content-print {
                        border: 1px solid #1f2937;
                        padding: 15px;
                        min-height: 100mm;
                        font-size: 12pt;
                        line-height: 1.6;
                    }
                    .receta-footer-print {
                        text-align: center;
                        margin-top: 50px;
                        font-size: 10pt;
                    }
                    .signature-line {
                        border-top: 1px solid #1f2937; 
                        width: 150px; 
                        margin: 0 auto 5px auto;
                    }
                }
            `}</style>

            {/* Contenedor principal de la aplicación - Marcado como no-print */}
            <div id="app" className="p-4 md:p-8 max-w-7xl mx-auto no-print">

                {/* Notificación Visual Flotante */}
                {message && (
                    <div className="fixed top-0 left-1/2 transform -translate-x-1/2 mt-4 z-50">
                        <div className={`${message.type === 'success' ? 'bg-green-500' : (message.type === 'info' ? 'bg-blue-500' : 'bg-red-500')} text-white font-bold py-2 px-4 rounded-lg shadow-xl transition duration-500`}>
                            {message.msg}
                        </div>
                    </div>
                )}

                <h1 className="text-3xl font-extrabold text-gray-900 mb-6 border-b pb-2">Gestión de Recetas Médicas</h1>

                {/* Botón para crear */}
                <div className="mb-6">
                    <button
                        onClick={handleCreate} 
                        className="flex items-center px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg shadow-md hover:bg-indigo-700 transition duration-150"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                        </svg>
                        Emitir Nueva Receta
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
                                    
                                    <div className="mb-4">
                                        <label className="block text-gray-700 text-sm font-medium mb-2">Paciente:</label>
                                        <input
                                            type="text" name="paciente" required value={currentReceta.paciente}
                                            onChange={handleFormChange}
                                            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                            placeholder="Nombre del Paciente"
                                        />
                                    </div>
                                    
                                    <div className="mb-4">
                                        <label className="block text-gray-700 text-sm font-medium mb-2">Médico Emisor:</label>
                                        <input
                                            type="text" name="medico" required value={currentReceta.medico}
                                            onChange={handleFormChange}
                                            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                            placeholder="Nombre del Médico"
                                        />
                                    </div>

                                    <div className="mb-4">
                                        <label className="block text-gray-700 text-sm font-medium mb-2">Fecha de Emisión:</label>
                                        <input
                                            type="date" name="fecha_emision" required value={currentReceta.fecha_emision}
                                            onChange={handleFormChange}
                                            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                    </div>
                                </div>

                                <div className="mb-6">
                                    <label className="block text-gray-700 text-sm font-medium mb-2">Contenido de la Receta (Medicamentos y Dosis):</label>
                                    <textarea
                                        name="contenido" required rows="6" value={currentReceta.contenido}
                                        onChange={handleFormChange}
                                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        placeholder="Ejemplo: Ibuprofeno 600mg - Tomar 1 cada 12 horas. Próxima revisión en 7 días."
                                    />
                                </div>

                                {/* Botones de acción */}
                                <div className="flex justify-between items-center">
                                    {/* Botón de Impresión (Solo aparece después de guardar/editar) */}
                                    {isEditing && (
                                        <button type="button" onClick={handlePrint}
                                            className="bg-red-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-700 transition duration-150 flex items-center">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                                                <path d="M10 2a1 1 0 011 1v1h2a2 2 0 012 2v2h2a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2v-6a2 2 0 012-2h2V6a2 2 0 012-2h2V3a1 1 0 011-1zM5 10a1 1 0 00-1 1v4a1 1 0 001 1h10a1 1 0 001-1v-4a1 1 0 00-1-1h-2a1 1 0 01-1-1V7a1 1 0 00-1-1H9a1 1 0 00-1 1v2a1 1 0 01-1 1H5z" clipRule="evenodd" />
                                            </svg>
                                            Imprimir Receta (PDF)
                                        </button>
                                    )}
                                    
                                    <div className="flex space-x-4 ml-auto">
                                        <button type="button" onClick={closeModal}
                                            className="bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg hover:bg-gray-400 transition duration-150">
                                            {isEditing ? 'Cerrar' : 'Cancelar'}
                                        </button>
                                        <button type="submit"
                                            className="bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-indigo-700 transition duration-150">
                                            {isEditing ? 'Guardar Cambios' : 'Emitir Receta'}
                                        </button>
                                    </div>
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
                                <button type="button" onClick={() => setIsDeleteModalOpen(false)}
                                    className="bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg hover:bg-gray-400 transition duration-150">
                                    Cancelar
                                </button>
                                <button type="button" onClick={confirmDelete}
                                    className="bg-red-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-700 transition duration-150">
                                    Sí, Eliminar
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Plantilla de Impresión - Oculta por defecto, solo visible con @media print */}
            <div className="print-only" style={{ display: 'none' }}>
                {isModalOpen && isEditing && <PrintRecetaTemplate receta={currentReceta} />}
            </div>
        </>
    );
}