import React, { useState, useEffect } from 'react';

// Nombre de la clave que usaremos en el localStorage para expedientes
const STORAGE_KEY = 'adminExpedientesData';

// Estructura de datos inicial si no hay nada en localStorage
const initialExpedientesData = [
    {
        id: 1,
        name: 'Ana García',
        patientId: 'P0001',
        dob: '1990-05-15',
        gender: 'Femenino',
        allergies: 'Penicilina, Polen',
        chronicDiseases: 'Asma (controlada)',
        pastSurgeries: 'Apéndice (2010)',
        consultationNotes: [
            { id: 101, date: '2025-11-01', reason: 'Fiebre y tos', diagnosis: 'Resfriado común', treatment: 'Paracetamol y reposo' },
        ]
    },
    {
        id: 2,
        name: 'Roberto Pérez',
        patientId: 'P0002',
        dob: '1985-10-25',
        gender: 'Masculino',
        allergies: 'Ninguna conocida',
        chronicDiseases: 'Hipertensión',
        pastSurgeries: 'Ninguna',
        consultationNotes: [
            { id: 201, date: '2025-11-21', reason: 'Chequeo de presión', diagnosis: 'Presión estable', treatment: 'Ajuste de dosis de Losartán' },
        ]
    }
];

const initialRecord = {
    id: null,
    name: '',
    patientId: '',
    dob: '',
    gender: 'Masculino', // Valor por defecto
    allergies: '',
    chronicDiseases: '',
    pastSurgeries: '',
    consultationNotes: [],
};

export default function ExpedientesView() {
    const [records, setRecords] = useState(() => {
        try {
            const storedData = localStorage.getItem(STORAGE_KEY);
            return storedData ? JSON.parse(storedData) : initialExpedientesData;
        } catch (error) {
            console.error("Error cargando datos de localStorage para expedientes:", error);
            return initialExpedientesData;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
        } catch (error) {
            console.error("Error guardando datos de expedientes en localStorage:", error);
        }
    }, [records]);

    // Estados para la Interfaz
    const [message, setMessage] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false); // Modal principal para crear/editar paciente
    const [isNotesModalOpen, setIsNotesModalOpen] = useState(false); // Modal para añadir nota
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false); // Nuevo modal para confirmar eliminación
    const [recordToDelete, setRecordToDelete] = useState(null); // Registro a eliminar
    const [currentRecord, setCurrentRecord] = useState(initialRecord);
    const [newNote, setNewNote] = useState({ date: '', reason: '', diagnosis: '', treatment: '' });

    const showMessage = (msg, type = 'success') => {
        setMessage({ msg, type });
        setTimeout(() => setMessage(''), 3000);
    };

    // --- Funciones de Expedientes (CRUD principal) ---

    const handleCreateRecord = () => {
        // CORRECCIÓN: Al crear, simplemente reseteamos el registro actual a su estado inicial.
        // La generación de ID se realiza al guardar (handleSaveRecord) si el id es null.
        setCurrentRecord(initialRecord);
        setIsModalOpen(true);
    };

    const handleEditRecord = (record) => {
        setCurrentRecord(record);
        setIsModalOpen(true);
    };
    
    const handleSaveRecord = (e) => {
        e.preventDefault();

        // 1. Guardar o actualizar el registro
        if (currentRecord.id) {
            // CASO: ACTUALIZAR (El registro ya tiene un ID real)
            setRecords(records.map(r => r.id === currentRecord.id ? currentRecord : r));
            showMessage(`[ACTUALIZADO] Expediente de ${currentRecord.name} modificado con éxito.`, 'success');
        } else {
            // CASO: CREAR (El registro viene con id: null)
            const newId = records.length > 0 ? Math.max(...records.map(r => r.id)) + 1 : 1;
            const newPatientId = 'P' + String(newId).padStart(4, '0');
            
            setRecords([...records, { ...currentRecord, id: newId, patientId: newPatientId }]);
            showMessage(`[CREADO] Expediente para ${currentRecord.name} creado con éxito.`, 'success');
        }

        setIsModalOpen(false);
    };

    const handleRecordFormChange = (e) => {
        const { name, value } = e.target;
        setCurrentRecord({ ...currentRecord, [name]: value });
    };

    // --- Funciones de Eliminación (con Modal de Confirmación) ---

    const handleConfirmDeleteClick = (record) => {
        setRecordToDelete(record);
        setIsDeleteModalOpen(true);
    };

    const handleExecuteDelete = () => {
        if (!recordToDelete) return;
        setRecords(records.filter(r => r.id !== recordToDelete.id));
        showMessage("Expediente eliminado.", 'success');
        setIsDeleteModalOpen(false);
        setRecordToDelete(null);
    };

    // --- Funciones de Notas de Consulta ---

    const handleAddNoteClick = (record) => {
        setCurrentRecord(record);
        const today = new Date().toISOString().substring(0, 10);
        setNewNote({ date: today, reason: '', diagnosis: '', treatment: '' });
        setIsNotesModalOpen(true);
    };

    const handleNoteFormChange = (e) => {
        const { name, value } = e.target;
        setNewNote({ ...newNote, [name]: value });
    };

    const handleSaveNote = (e) => {
        e.preventDefault();

        if (!currentRecord.id) return;

        const newNoteId = currentRecord.consultationNotes.length > 0
            ? Math.max(...currentRecord.consultationNotes.map(n => n.id)) + 1
            : 1;

        const updatedRecord = {
            ...currentRecord,
            consultationNotes: [
                ...currentRecord.consultationNotes,
                { ...newNote, id: newNoteId }
            ].sort((a, b) => new Date(b.date) - new Date(a.date)) // Ordenar por fecha descendente
        };

        // Actualizar el estado global de expedientes
        setRecords(records.map(r => r.id === currentRecord.id ? updatedRecord : r));
        
        showMessage(`[NOTA AÑADIDA] Nueva consulta registrada para ${currentRecord.name}.`, 'success');
        setIsNotesModalOpen(false);
        setCurrentRecord(updatedRecord); // Mantener el registro actualizado en la vista
    };
    
    // --- Renderizado principal ---

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto">
            {/* Notificación Visual Flotante */}
            {message && (
                <div className="fixed top-0 left-1/2 transform -translate-x-1/2 mt-4 z-50">
                    <div className={`${message.type === 'success' ? 'bg-green-500' : (message.type === 'info' ? 'bg-blue-500' : 'bg-red-500')} text-white font-bold py-2 px-4 rounded-lg shadow-xl transition duration-500`}>
                        {message.msg}
                    </div>
                </div>
            )}

            <h1 className="text-3xl font-extrabold text-gray-900 mb-6 border-b pb-2">Gestión de Expedientes Médicos</h1>

            {/* Botón para crear */}
            <div className="mb-6">
                <button
                    onClick={handleCreateRecord}
                    className="flex items-center px-4 py-2 bg-green-600 text-white font-medium rounded-lg shadow-md hover:bg-green-700 transition duration-150"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                    </svg>
                    Nuevo Expediente
                </button>
            </div>

            <h2 className="text-xl font-semibold text-gray-700 mb-4">Pacientes Registrados ({records.length})</h2>

            {/* Listado de Expedientes/Pacientes */}
            <div className="space-y-4">
                {records.length === 0 && (
                    <p className="text-gray-500 italic">No hay expedientes registrados. Crea uno nuevo para empezar.</p>
                )}

                {records.map((record) => (
                    <div key={record.id} className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                        <div className="flex justify-between items-center mb-4 border-b pb-2">
                            <h3 className="text-xl font-bold text-indigo-700">{record.name}</h3>
                            <div className="text-sm font-medium bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full">
                                ID: {record.patientId || 'PENDIENTE'}
                            </div>
                        </div>

                        {/* Detalles clave del paciente */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-700 mb-4">
                            <div><strong>Nacimiento:</strong> {record.dob}</div>
                            <div><strong>Género:</strong> {record.gender}</div>
                            <div className="col-span-2">
                                <span className="font-bold">Alergias:</span> {record.allergies || 'Ninguna'}
                            </div>
                            <div className="col-span-2">
                                <span className="font-bold">Crónicas:</span> {record.chronicDiseases || 'Ninguna'}
                            </div>
                            <div className="col-span-2">
                                <span className="font-bold">Cirugías Previas:</span> {record.pastSurgeries || 'Ninguna'}
                            </div>
                        </div>
                        
                        {/* Historial de Consultas */}
                        <div className="mt-4 pt-4 border-t border-gray-200">
                            <h4 className="text-lg font-semibold mb-2 text-gray-800">Historial de Consultas ({record.consultationNotes.length})</h4>
                            
                            <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                                {record.consultationNotes.length === 0 ? (
                                    <p className="italic text-gray-500 text-sm">No hay notas de consulta para este paciente.</p>
                                ) : (
                                    record.consultationNotes.map((note) => (
                                        <div key={note.id} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                                            <div className="flex justify-between text-xs font-medium text-gray-600 mb-1">
                                                <span>Fecha: {note.date}</span>
                                                <span className="text-indigo-600">Motivo: {note.reason}</span>
                                            </div>
                                            <p className="text-sm text-gray-700">
                                                <span className="font-semibold">Diagnóstico:</span> {note.diagnosis}
                                            </p>
                                            <p className="text-sm text-gray-700">
                                                <span className="font-semibold">Tratamiento:</span> {note.treatment}
                                            </p>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Botones de acción del expediente */}
                        <div className="flex justify-end space-x-3 mt-4 pt-4 border-t border-gray-200">
                            <button
                                onClick={() => handleAddNoteClick(record)}
                                className="px-3 py-1 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition duration-150"
                            >
                                + Añadir Nota
                            </button>
                            <button
                                onClick={() => handleEditRecord(record)}
                                className="px-3 py-1 text-sm bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition duration-150"
                            >
                                Editar Expediente
                            </button>
                            <button
                                onClick={() => handleConfirmDeleteClick(record)}
                                className="px-3 py-1 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition duration-150"
                            >
                                Eliminar
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* MODAL de CREAR/EDITAR Expediente */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl p-6">
                        <h3 className="text-2xl font-bold mb-4 text-gray-900">
                            {currentRecord.id ? `Editar Expediente #${currentRecord.patientId}` : 'Crear Nuevo Expediente'}
                        </h3>
                        
                        <form onSubmit={handleSaveRecord}>
                            
                            <fieldset className="p-4 border rounded-lg mb-6">
                                <legend className="px-2 text-lg font-semibold text-indigo-700">Datos Personales</legend>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <label className="block">
                                        <span className="text-gray-700">Nombre Completo:</span>
                                        <input type="text" name="name" required value={currentRecord.name}
                                            onChange={handleRecordFormChange}
                                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500"
                                            placeholder="Ej: Juan Antonio López"
                                        />
                                    </label>
                                    <label className="block">
                                        <span className="text-gray-700">Identificación (ID):</span>
                                        <input type="text" name="patientId" required 
                                            value={currentRecord.patientId || 'SE ASIGNARÁ AL GUARDAR'} // Muestra un mensaje si es nuevo
                                            onChange={handleRecordFormChange} readOnly={!!currentRecord.id}
                                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 bg-gray-100"
                                        />
                                    </label>
                                    <label className="block">
                                        <span className="text-gray-700">Fecha de Nacimiento:</span>
                                        <input type="date" name="dob" required value={currentRecord.dob}
                                            onChange={handleRecordFormChange}
                                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500"
                                        />
                                    </label>
                                    <label className="block">
                                        <span className="text-gray-700">Género:</span>
                                        <select name="gender" required value={currentRecord.gender}
                                            onChange={handleRecordFormChange}
                                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500"
                                        >
                                            <option value="Masculino">Masculino</option>
                                            <option value="Femenino">Femenino</option>
                                            <option value="Otro">Otro</option>
                                        </select>
                                    </label>
                                </div>
                            </fieldset>

                            <fieldset className="p-4 border rounded-lg mb-6">
                                <legend className="px-2 text-lg font-semibold text-indigo-700">Historial Médico Base</legend>
                                <label className="block mb-4">
                                    <span className="text-gray-700">Alergias (Separadas por coma):</span>
                                    <textarea name="allergies" rows="2" value={currentRecord.allergies}
                                        onChange={handleRecordFormChange}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500"
                                        placeholder="Ej: Penicilina, Látex, Alimentos"
                                    />
                                </label>
                                <label className="block mb-4">
                                    <span className="text-gray-700">Enfermedades Crónicas:</span>
                                    <textarea name="chronicDiseases" rows="2" value={currentRecord.chronicDiseases}
                                        onChange={handleRecordFormChange}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500"
                                        placeholder="Ej: Diabetes Tipo 2, Hipotiroidismo"
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-gray-700">Cirugías Previas / Hospitalizaciones:</span>
                                    <textarea name="pastSurgeries" rows="2" value={currentRecord.pastSurgeries}
                                        onChange={handleRecordFormChange}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500"
                                        placeholder="Ej: Cesárea (2018), Fractura de fémur (2005)"
                                    />
                                </label>
                            </fieldset>

                            {/* Botones de acción */}
                            <div className="flex justify-end space-x-4">
                                <button type="button" onClick={() => setIsModalOpen(false)}
                                    className="bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg hover:bg-gray-400 transition duration-150">
                                    Cancelar
                                </button>
                                <button type="submit"
                                    className="bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-indigo-700 transition duration-150">
                                    {currentRecord.id ? 'Guardar Cambios' : 'Crear Expediente'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            
            {/* MODAL de AÑADIR NOTA DE CONSULTA */}
            {isNotesModalOpen && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-xl p-6">
                        <h3 className="text-2xl font-bold mb-4 text-gray-900">
                            Nueva Nota de Consulta para {currentRecord.name}
                        </h3>
                        
                        <form onSubmit={handleSaveNote}>
                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <label className="block">
                                    <span className="text-gray-700">Fecha de Consulta:</span>
                                    <input type="date" name="date" required value={newNote.date}
                                        onChange={handleNoteFormChange}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </label>
                                <label className="block">
                                    <span className="text-gray-700">Motivo de Consulta:</span>
                                    <input type="text" name="reason" required value={newNote.reason}
                                        onChange={handleNoteFormChange}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="Ej: Dolor de cabeza, Chequeo"
                                    />
                                </label>
                            </div>

                            <label className="block mb-4">
                                <span className="text-gray-700">Diagnóstico:</span>
                                <textarea name="diagnosis" rows="3" required value={newNote.diagnosis}
                                    onChange={handleNoteFormChange}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="Ej: Migraña tensional. Se descartó infección viral."
                                />
                            </label>

                            <label className="block mb-6">
                                <span className="text-gray-700">Tratamiento/Indicaciones:</span>
                                <textarea name="treatment" rows="3" required value={newNote.treatment}
                                    onChange={handleNoteFormChange}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="Ej: Reposo 24h. Tomar 500mg de Paracetamol cada 8h por 3 días."
                                />
                            </label>

                            {/* Botones de acción */}
                            <div className="flex justify-end space-x-4">
                                <button type="button" onClick={() => setIsNotesModalOpen(false)}
                                    className="bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg hover:bg-gray-400 transition duration-150">
                                    Cancelar
                                </button>
                                <button type="submit"
                                    className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 transition duration-150">
                                    Guardar Nota
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL de CONFIRMACIÓN de Eliminación */}
            {isDeleteModalOpen && recordToDelete && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6">
                        <h3 className="text-xl font-bold mb-4 text-red-600">
                            Confirmar Eliminación
                        </h3>
                        <p className="text-gray-700 mb-6">
                            ¿Está seguro de que desea <strong className="text-red-700">ELIMINAR</strong> permanentemente el expediente de 
                            <span className="font-semibold"> {recordToDelete.name}</span> (ID: {recordToDelete.patientId})? Esta acción no se puede deshacer.
                        </p>
                        
                        <div className="flex justify-end space-x-4">
                            <button type="button" onClick={() => setIsDeleteModalOpen(false)}
                                className="bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg hover:bg-gray-400 transition duration-150">
                                Cancelar
                            </button>
                            <button type="button" onClick={handleExecuteDelete}
                                className="bg-red-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-700 transition duration-150">
                                Sí, Eliminar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}