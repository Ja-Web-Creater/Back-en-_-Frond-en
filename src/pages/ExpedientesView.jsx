import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
    Plus, FolderOpen, Pencil, Trash2, X, ClipboardPlus, 
    User, FileText, Check, AlertTriangle 
} from 'lucide-react';

const API_RECORDS = 'http://localhost:8000/api/expedientes';

const INITIAL_RECORD = {
    name: '', dob: '', gender: 'Masculino', allergies: '', chronicDiseases: '', pastSurgeries: ''
};

const INITIAL_NOTE = { 
    date: new Date().toISOString().split('T')[0], 
    reason: '', 
    diagnosis: '', 
    treatment: '' 
};

export default function ExpedientesView() {
    const [records, setRecords] = useState([]);
    const [message, setMessage] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isNotesModalOpen, setIsNotesModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [recordToDelete, setRecordToDelete] = useState(null);
    const [currentRecord, setCurrentRecord] = useState(INITIAL_RECORD);
    const [newNote, setNewNote] = useState(INITIAL_NOTE);

    const fetchRecords = async () => {
        try {
            const res = await axios.get(API_RECORDS);
            // Aseguramos que siempre sea un array
            setRecords(Array.isArray(res.data) ? res.data : []);
        } catch (error) {
            console.error("Error al cargar expedientes", error);
        }
    };

    useEffect(() => { fetchRecords(); }, []);

    const showMessage = (msg, type = 'success') => {
        setMessage({ msg, type });
        setTimeout(() => setMessage(''), 3000);
    };

    const handleSaveRecord = async (e) => {
        e.preventDefault();
        try {
            if (currentRecord.id) {
                await axios.put(`${API_RECORDS}/${currentRecord.id}`, currentRecord);
                showMessage("Expediente actualizado");
            } else {
                await axios.post(API_RECORDS, currentRecord);
                showMessage("Expediente creado con éxito");
            }
            fetchRecords();
            setIsModalOpen(false);
            setCurrentRecord(INITIAL_RECORD);
        } catch (error) {
            console.error(error);
            alert("Error al guardar el expediente. Revisa la consola.");
        }
    };

    const handleSaveNote = async (e) => {
        e.preventDefault();
        try {
            await axios.post(`${API_RECORDS}/${currentRecord.id}/notas`, newNote);
            fetchRecords();
            setIsNotesModalOpen(false);
            setNewNote(INITIAL_NOTE);
            showMessage("Nota añadida al historial");
        } catch (error) {
            alert("Error al guardar la nota médica");
        }
    };

    const handleExecuteDelete = async () => {
        try {
            await axios.delete(`${API_RECORDS}/${recordToDelete.id}`);
            fetchRecords();
            setIsDeleteModalOpen(false);
            showMessage("Expediente eliminado", 'info');
        } catch (error) {
            alert("Error al eliminar");
        }
    };

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto font-sans min-h-screen bg-gray-50">
            {/* Notificación Visual */}
            {message && (
                <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50">
                    <div className={`${message.type === 'success' ? 'bg-green-600' : message.type === 'info' ? 'bg-blue-600' : 'bg-red-600'} text-white font-bold py-3 px-6 rounded-2xl shadow-2xl flex items-center gap-2 animate-bounce`}>
                        {message.type === 'success' ? <Check /> : <AlertTriangle />}
                        {message.msg}
                    </div>
                </div>
            )}

            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-black text-indigo-900 flex items-center gap-3">
                    <FolderOpen className="w-10 h-10 text-indigo-600" /> Expedientes Médicos
                </h1>
                <button 
                    onClick={() => { setCurrentRecord(INITIAL_RECORD); setIsModalOpen(true); }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg transition-all active:scale-95"
                >
                    <Plus /> Nuevo Paciente
                </button>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {records.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-gray-200 text-gray-400">
                        No hay pacientes registrados aún.
                    </div>
                ) : (
                    records.map((record) => (
                        <div key={record.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                            <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                                        <User className="text-indigo-500" /> {record.name}
                                    </h2>
                                    <span className="text-sm font-mono bg-indigo-50 text-indigo-600 px-3 py-1 rounded-lg">ID: EXP-{record.id.toString().padStart(3, '0')}</span>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => { setCurrentRecord(record); setIsNotesModalOpen(true); }} className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-colors" title="Nueva Consulta"><ClipboardPlus size={20}/></button>
                                    <button onClick={() => { setCurrentRecord(record); setIsModalOpen(true); }} className="p-2 bg-amber-50 text-amber-600 rounded-xl hover:bg-amber-600 hover:text-white transition-colors"><Pencil size={20}/></button>
                                    <button onClick={() => { setRecordToDelete(record); setIsDeleteModalOpen(true); }} className="p-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-colors"><Trash2 size={20}/></button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-gray-50 p-4 rounded-2xl mb-6">
                                <div className="text-sm"><strong>Nacimiento:</strong> {record.dob}</div>
                                <div className="text-sm"><strong>Género:</strong> {record.gender}</div>
                                <div className="text-sm text-red-600 font-medium"><strong>Alergias:</strong> {record.allergies || 'Ninguna'}</div>
                            </div>

                            {/* Historial de Notas */}
                            <div className="space-y-3">
                                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <FileText size={16}/> Historial de Consultas
                                </h3>
                                {Array.isArray(record.consultation_notes) && record.consultation_notes.length > 0 ? (
                                    record.consultation_notes.map((note, index) => (
                                        <div key={note.id || index} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm border-l-4 border-l-indigo-500">
                                            <div className="flex justify-between text-xs font-bold text-indigo-500 mb-2">
                                                <span>{note.date}</span>
                                                <span className="uppercase">MOTIVO: {note.reason}</span>
                                            </div>
                                            <p className="text-sm text-gray-800"><strong>Diag:</strong> {note.diagnosis}</p>
                                            <p className="text-sm text-gray-600 italic"><strong>Trat:</strong> {note.treatment}</p>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-xs text-gray-400 italic">Sin consultas previas registradas.</p>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* MODAL CREAR/EDITAR EXPEDIENTE */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
                    <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-2xl overflow-y-auto max-h-[90vh]">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-black text-indigo-900">{currentRecord.id ? 'Editar Expediente' : 'Nuevo Expediente'}</h2>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X /></button>
                        </div>
                        <form onSubmit={handleSaveRecord} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-gray-500 ml-1">NOMBRE PACIENTE</label>
                                <input className="p-3 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" value={currentRecord.name} onChange={e => setCurrentRecord({...currentRecord, name: e.target.value})} required />
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-gray-500 ml-1">FECHA DE NACIMIENTO</label>
                                <input className="p-3 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" type="date" value={currentRecord.dob} onChange={e => setCurrentRecord({...currentRecord, dob: e.target.value})} required />
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-gray-500 ml-1">GÉNERO</label>
                                <select className="p-3 border rounded-xl bg-white focus:ring-2 focus:ring-indigo-500" value={currentRecord.gender} onChange={e => setCurrentRecord({...currentRecord, gender: e.target.value})}>
                                    <option value="Masculino">Masculino</option>
                                    <option value="Femenino">Femenino</option>
                                </select>
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-gray-500 ml-1">ALERGIAS</label>
                                <input className="p-3 border rounded-xl focus:ring-2 focus:ring-indigo-500" placeholder="Medicamentos, alimentos..." value={currentRecord.allergies} onChange={e => setCurrentRecord({...currentRecord, allergies: e.target.value})} />
                            </div>
                            <div className="md:col-span-2 flex flex-col gap-1">
                                <label className="text-xs font-bold text-gray-500 ml-1">ENFERMEDADES CRÓNICAS</label>
                                <textarea className="p-3 border rounded-xl" rows="2" value={currentRecord.chronicDiseases} onChange={e => setCurrentRecord({...currentRecord, chronicDiseases: e.target.value})} />
                            </div>
                            <div className="md:col-span-2 flex justify-end gap-3 mt-4">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2 text-gray-400 font-bold">Cancelar</button>
                                <button type="submit" className="bg-indigo-600 text-white px-8 py-2 rounded-xl font-bold shadow-lg hover:bg-indigo-700">Guardar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL NUEVA NOTA MÉDICA */}
            {isNotesModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
                    <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-lg">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-black text-blue-900 flex items-center gap-2"><ClipboardPlus/> Nueva Nota</h2>
                            <button onClick={() => setIsNotesModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X /></button>
                        </div>
                        <form onSubmit={handleSaveNote} className="space-y-4">
                            <div className="bg-blue-50 p-3 rounded-lg text-blue-800 text-sm font-bold uppercase">
                                Paciente: {currentRecord.name}
                            </div>
                            <input className="w-full p-3 border rounded-xl" placeholder="Motivo de consulta" value={newNote.reason} onChange={e => setNewNote({...newNote, reason: e.target.value})} required />
                            <textarea className="w-full p-3 border rounded-xl" placeholder="Diagnóstico" rows="3" value={newNote.diagnosis} onChange={e => setNewNote({...newNote, diagnosis: e.target.value})} required />
                            <textarea className="w-full p-3 border rounded-xl" placeholder="Tratamiento" rows="3" value={newNote.treatment} onChange={e => setNewNote({...newNote, treatment: e.target.value})} required />
                            <div className="flex justify-end gap-3 pt-4">
                                <button type="button" onClick={() => setIsNotesModalOpen(false)} className="px-4 py-2 text-gray-400 font-bold">Cancelar</button>
                                <button type="submit" className="bg-blue-600 text-white px-8 py-2 rounded-xl font-bold shadow-lg">Guardar Nota</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL ELIMINAR */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
                    <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-sm text-center">
                        <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <AlertTriangle size={40} />
                        </div>
                        <h3 className="text-xl font-black text-gray-900">¿Estás seguro?</h3>
                        <p className="text-gray-500 mt-2">Borrarás el expediente de <b>{recordToDelete?.name}</b>.</p>
                        <div className="flex gap-3 mt-8">
                            <button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 py-3 bg-gray-100 text-gray-400 rounded-xl font-bold">Cancelar</button>
                            <button onClick={handleExecuteDelete} className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold">Eliminar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}