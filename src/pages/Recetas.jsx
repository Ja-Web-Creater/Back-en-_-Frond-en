import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { 
    Search, PlusCircle, Pencil, Printer, Trash2, 
    User, FileText, Check, AlertTriangle, X 
} from 'lucide-react';

const API_URL = 'http://localhost:8000/api/recetas';
const PACIENTES_API = 'http://localhost:8000/api/pacientes';

const initialReceta = {
    paciente_id: '', 
    paciente: '', 
    medico: 'Dr. Lisset', 
    fecha_emision: new Date().toISOString().substring(0, 10),
    contenido: ''
};

const PrintRecetaTemplate = ({ receta }) => (
    <div className="print-only print-receta-container">
        <header className="text-center border-b-2 border-black pb-4 mb-6">
            <h1 className="text-3xl font-bold tracking-tighter">CLÍNICA MÉDICA VITAL</h1>
            <p className="text-sm">Servicios de Salud Integral | Tel: (555) 555-0101</p>
        </header>
        <div className="grid grid-cols-2 gap-4 mb-8 border p-4 rounded-lg">
            <p><strong>Paciente:</strong> {receta.paciente}</p>
            <p><strong>Fecha:</strong> {receta.fecha_emision}</p>
            <p className="col-span-2"><strong>Médico:</strong> {receta.medico}</p>
        </div>
        <div className="min-h-[500px] border-2 border-indigo-900 p-8 bg-gray-50/30 rounded-xl">
            <h3 className="font-bold underline mb-6 text-xl">RP / PRESCRIPCIÓN:</h3>
            <p className="whitespace-pre-wrap leading-relaxed text-lg text-gray-800">
                {receta.contenido}
            </p>
        </div>
        <footer className="mt-24 text-center">
            <div className="w-64 border-t-2 border-black mx-auto mb-2"></div>
            <p className="font-bold">Firma y Sello del Médico</p>
            <p className="text-xs text-gray-400 mt-4">Documento informativo. No válido sin firma.</p>
        </footer>
    </div>
);

export default function RecetasView() {
    const [recetas, setRecetas] = useState([]);
    const [pacientes, setPacientes] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [message, setMessage] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [currentReceta, setCurrentReceta] = useState(initialReceta);
    const [isEditing, setIsEditing] = useState(false);

    const fetchData = async () => {
        try {
            const [resR, resP] = await Promise.all([
                axios.get(API_URL),
                axios.get(PACIENTES_API)
            ]);
            setRecetas(Array.isArray(resR.data) ? resR.data : []);
            setPacientes(Array.isArray(resP.data) ? resP.data : []);
        } catch (error) {
            console.error("Error al sincronizar con el servidor", error);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const handlePacienteChange = (e) => {
        const pId = e.target.value;
        const p = pacientes.find(p => p.id.toString() === pId || p.curp === pId);
        if (p) {
            setCurrentReceta({
                ...currentReceta,
                paciente_id: p.curp || p.id.toString(),
                paciente: `${p.nombre} ${p.apellido || ''}`
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await axios.put(`${API_URL}/${currentReceta.id}`, currentReceta);
                showMessage("Receta actualizada correctamente");
            } else {
                const res = await axios.post(API_URL, currentReceta);
                // IMPORTANTE: Actualizamos el estado con la receta que incluye el ID del servidor
                setCurrentReceta(res.data);
                setIsEditing(true); // Permitir imprimir inmediatamente
                showMessage("Receta emitida con éxito");
            }
            fetchData();
        } catch (error) {
            alert("Error al guardar: Revisa la conexión con el servidor");
        }
    };

    const confirmDelete = async () => {
        try {
            await axios.delete(`${API_URL}/${currentReceta.id}`);
            fetchData();
            setIsDeleteModalOpen(false);
            showMessage("Receta eliminada", "error");
        } catch (error) {
            alert("No se pudo eliminar la receta");
        }
    };

    const showMessage = (msg, type = 'success') => {
        setMessage({ text: msg, type });
        setTimeout(() => setMessage(''), 3000);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setIsEditing(false);
        setCurrentReceta(initialReceta);
    };

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto min-h-screen bg-gray-50 font-sans">
            <style>{`
                @media print {
                    body * { visibility: hidden; }
                    .print-only, .print-only * { visibility: visible; }
                    .print-only { 
                        position: absolute; 
                        left: 0; top: 0; 
                        width: 100%; 
                        padding: 15mm;
                        background: white;
                    }
                }
            `}</style>

            {message && (
                <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50">
                    <div className={`${message.type === 'success' ? 'bg-indigo-600' : 'bg-red-600'} text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-2 animate-bounce font-bold`}>
                        {message.type === 'success' ? <Check size={20}/> : <AlertTriangle size={20}/>}
                        {message.text}
                    </div>
                </div>
            )}

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3">
                        <FileText className="text-indigo-600" size={36} /> Recetas Médicas
                    </h1>
                    <p className="text-gray-500 text-sm">Emisión y control de prescripciones</p>
                </div>
                <button onClick={() => { setIsEditing(false); setCurrentReceta(initialReceta); setIsModalOpen(true); }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg transition-all active:scale-95 w-full md:w-auto justify-center">
                    <PlusCircle size={20}/> Nueva Receta
                </button>
            </div>

            <div className="relative max-w-md mb-8">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input type="text" placeholder="Buscar por paciente o médico..." 
                    className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm transition-all"
                    onChange={(e) => setSearchTerm(e.target.value)} />
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50/50 border-b border-gray-100">
                        <tr>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase">Fecha</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase">Paciente</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase">Contenido</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {recetas.filter(r => r.paciente.toLowerCase().includes(searchTerm.toLowerCase())).map((receta) => (
                            <tr key={receta.id} className="hover:bg-indigo-50/30 transition-colors">
                                <td className="p-4 text-sm font-medium text-gray-600">{receta.fecha_emision}</td>
                                <td className="p-4 font-bold text-gray-800">{receta.paciente}</td>
                                <td className="p-4 text-sm text-gray-500 italic max-w-xs truncate">{receta.contenido}</td>
                                <td className="p-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        <button onClick={() => { setIsEditing(true); setCurrentReceta(receta); setIsModalOpen(true); }} className="p-2 text-indigo-600 hover:bg-indigo-100 rounded-lg"><Pencil size={18}/></button>
                                        <button onClick={() => { setCurrentReceta(receta); setIsDeleteModalOpen(true); }} className="p-2 text-red-600 hover:bg-red-100 rounded-lg"><Trash2 size={18}/></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* MODAL CREAR/EDITAR */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-8 w-full max-w-4xl shadow-2xl overflow-y-auto max-h-[90vh]">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-black text-gray-900">{isEditing ? 'Editar Receta' : 'Nueva Receta'}</h2>
                            <button type="button" onClick={closeModal} className="text-gray-400 hover:text-gray-600 transition-colors"><X /></button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            <div className="md:col-span-2 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100">
                                <label className="text-xs font-bold text-indigo-600 mb-2 block">VINCULAR PACIENTE DEL SISTEMA</label>
                                <select className="w-full p-3 border rounded-xl bg-white shadow-sm outline-none focus:ring-2 focus:ring-indigo-500" onChange={handlePacienteChange} value={currentReceta.paciente_id} required>
                                    <option value="">-- Seleccionar paciente registrado --</option>
                                    {pacientes.map(p => (
                                        <option key={p.id} value={p.curp || p.id}>{p.nombre} {p.apellido || ''} ({p.curp || 'ID:'+p.id})</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-400 mb-1 block uppercase">Médico Emisor</label>
                                <input className="w-full p-3 border rounded-xl bg-gray-50" value={currentReceta.medico} onChange={e => setCurrentReceta({...currentReceta, medico: e.target.value})} required />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-400 mb-1 block uppercase">Fecha de Emisión</label>
                                <input type="date" className="w-full p-3 border rounded-xl" value={currentReceta.fecha_emision} onChange={e => setCurrentReceta({...currentReceta, fecha_emision: e.target.value})} required />
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-xs font-bold text-gray-400 mb-1 block uppercase">RP / Prescripción Médica</label>
                                <textarea className="w-full p-4 border rounded-xl min-h-[220px] focus:ring-2 focus:ring-indigo-500 outline-none" 
                                    value={currentReceta.contenido} 
                                    onChange={e => setCurrentReceta({...currentReceta, contenido: e.target.value})} 
                                    placeholder="Escribe medicamentos, dosis y duración del tratamiento..." required />
                            </div>
                        </div>

                        <div className="flex flex-col md:flex-row justify-between items-center border-t pt-6 gap-4">
                            {currentReceta.id && (
                                <button type="button" onClick={() => window.print()} className="bg-red-600 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-red-700 shadow-lg transition-all active:scale-95 w-full md:w-auto justify-center">
                                    <Printer size={20}/> Generar PDF / Imprimir
                                </button>
                            )}
                            <div className="flex gap-3 ml-auto w-full md:w-auto">
                                <button type="button" onClick={closeModal} className="flex-1 md:flex-none px-6 py-3 text-gray-400 font-bold hover:bg-gray-100 rounded-xl transition-colors">Cerrar</button>
                                <button type="submit" className="flex-1 md:flex-none bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 shadow-lg transition-all active:scale-95">
                                    {isEditing ? 'Guardar Cambios' : 'Emitir Receta'}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            )}

            {/* MODAL ELIMINAR */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white p-8 rounded-3xl shadow-2xl max-w-sm w-full text-center">
                        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <AlertTriangle size={32} />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 mb-2">¿Eliminar receta?</h2>
                        <p className="text-gray-500 text-sm mb-6">Esta acción no se puede deshacer y el registro desaparecerá permanentemente.</p>
                        <div className="flex gap-3">
                            <button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 py-3 font-bold text-gray-400 bg-gray-100 rounded-xl">Cancelar</button>
                            <button onClick={confirmDelete} className="flex-1 py-3 font-bold text-white bg-red-600 rounded-xl">Sí, eliminar</button>
                        </div>
                    </div>
                </div>
            )}

            {isModalOpen && currentReceta.paciente && <PrintRecetaTemplate receta={currentReceta} />}
        </div>
    );
}