import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
    Calendar, Search, PlusCircle, Pencil, Trash2, Clock, 
    User, Stethoscope, Briefcase, Check, AlertTriangle, X, ChevronDown 
} from 'lucide-react';

const API_URL = 'http://localhost:8000/api/citas';
const PACIENTES_API = 'http://localhost:8000/api/pacientes'; // Ajusta según tu ruta
const ESTATUS_OPTIONS = ['Programada', 'Confirmada', 'Cancelada', 'Finalizada', 'Pendiente'];

const initialCita = {
    pacienteId: '', 
    medicoId: 'MED-01', 
    pacienteNombre: '', 
    medicoNombre: 'Dr. Usuario',
    consultorio: 'Consultorio A', 
    estatus: 'Programada', 
    fecha: new Date().toISOString().substring(0, 10),
    hora: '09:00', 
    motivo: 'Consulta general'
};

export default function CitasView() {
    const [citas, setCitas] = useState([]);
    const [pacientes, setPacientes] = useState([]); // Nuevo estado para pacientes
    const [searchTerm, setSearchTerm] = useState('');
    const [message, setMessage] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [currentCita, setCurrentCita] = useState(initialCita);
    const [isEditing, setIsEditing] = useState(false);

    const fetchData = async () => {
        try {
            const [resCitas, resPacientes] = await Promise.all([
                axios.get(API_URL),
                axios.get(PACIENTES_API)
            ]);
            setCitas(Array.isArray(resCitas.data) ? resCitas.data : []);
            setPacientes(Array.isArray(resPacientes.data) ? resPacientes.data : []);
        } catch (error) {
            console.error("Error cargando datos", error);
        }
    };

    useEffect(() => { fetchData(); }, []);

    // Función para manejar el cambio de paciente en el select
    const handlePacienteChange = (e) => {
        const selectedId = e.target.value;
        const paciente = pacientes.find(p => p.id.toString() === selectedId || p.curp === selectedId); // Ajusta según tu campo ID/CURP
        
        if (paciente) {
            setCurrentCita({
                ...currentCita,
                pacienteId: paciente.curp || paciente.id.toString(), // Usamos CURP o ID como identificador
                pacienteNombre: `${paciente.nombre} ${paciente.apellido || ''}`
            });
        } else {
            setCurrentCita({ ...currentCita, pacienteId: '', pacienteNombre: '' });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await axios.put(`${API_URL}/${currentCita.id}`, currentCita);
                showMessage("Cita actualizada");
            } else {
                await axios.post(API_URL, currentCita);
                showMessage("Cita agendada");
            }
            fetchData();
            closeModal();
        } catch (error) {
            console.error("Error 422 Detalles:", error.response?.data);
            alert("Error: Revisa que todos los campos estén llenos.");
        }
    };

    const confirmDelete = async () => {
        try {
            await axios.delete(`${API_URL}/${currentCita.id}`);
            fetchData();
            setIsDeleteModalOpen(false);
            showMessage("Cita eliminada", "info");
        } catch (error) { alert("Error al eliminar"); }
    };

    const showMessage = (msg, type = 'success') => {
        setMessage({ text: msg, type });
        setTimeout(() => setMessage(''), 3000);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setIsEditing(false);
        setCurrentCita(initialCita);
    };

    const getStatusColor = (estatus) => {
        const colors = {
            'Programada': 'bg-green-100 text-green-800',
            'Finalizada': 'bg-blue-100 text-blue-800',
            'Pendiente': 'bg-yellow-100 text-yellow-800',
            'Cancelada': 'bg-red-100 text-red-800',
            'Confirmada': 'bg-indigo-100 text-indigo-800'
        };
        return colors[estatus] || 'bg-gray-100 text-gray-800';
    };

    return (
        <div className="p-4 sm:p-8 max-w-7xl mx-auto font-sans min-h-screen bg-gray-50">
            {message && (
                <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50">
                    <div className={`${message.type === 'success' ? 'bg-indigo-600' : 'bg-red-600'} text-white font-bold py-3 px-6 rounded-2xl shadow-2xl flex items-center gap-2 animate-bounce`}>
                        {message.type === 'success' ? <Check /> : <AlertTriangle />}
                        {message.text}
                    </div>
                </div>
            )}

            <header className="flex items-center mb-8">
                <Calendar className="w-10 h-10 mr-3 text-indigo-600" />
                <h1 className="text-3xl font-black text-gray-900">Gestión de Citas</h1>
            </header>

            <div className="flex flex-col md:flex-row justify-between gap-4 mb-8">
                <button onClick={() => { setIsEditing(false); setCurrentCita(initialCita); setIsModalOpen(true); }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95">
                    <PlusCircle size={20}/> Nueva Cita
                </button>
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input type="text" placeholder="Buscar por paciente..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm" />
                </div>
            </div>

            {/* TABLA */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50/50 border-b border-gray-100">
                        <tr>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase">Paciente</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase">Fecha/Hora</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase">Médico</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase">Estatus</th>
                            <th className="p-4 text-xs font-bold text-gray-400 uppercase text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {citas.filter(c => c.pacienteNombre.toLowerCase().includes(searchTerm.toLowerCase())).map((cita) => (
                            <tr key={cita.id} className="hover:bg-indigo-50/30 transition-colors">
                                <td className="p-4">
                                    <div className="font-bold text-gray-800">{cita.pacienteNombre}</div>
                                    <div className="text-xs text-gray-400 font-mono">ID: {cita.pacienteId}</div>
                                </td>
                                <td className="p-4 text-sm text-gray-600">
                                    <div className="flex items-center gap-1 font-medium"><Calendar size={14}/> {cita.fecha}</div>
                                    <div className="flex items-center gap-1 text-gray-400"><Clock size={14}/> {cita.hora}</div>
                                </td>
                                <td className="p-4 text-sm text-gray-700 font-semibold">{cita.medicoNombre}</td>
                                <td className="p-4">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(cita.estatus)}`}>
                                        {cita.estatus}
                                    </span>
                                </td>
                                <td className="p-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        <button onClick={() => { setIsEditing(true); setCurrentCita(cita); setIsModalOpen(true); }} className="p-2 text-indigo-600 hover:bg-indigo-100 rounded-lg"><Pencil size={18}/></button>
                                        <button onClick={() => { setCurrentCita(cita); setIsDeleteModalOpen(true); }} className="p-2 text-red-600 hover:bg-red-100 rounded-lg"><Trash2 size={18}/></button>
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
                    <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-8 w-full max-w-2xl shadow-2xl overflow-y-auto max-h-[90vh]">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-black text-gray-900">{isEditing ? 'Editar Cita' : 'Agendar Cita'}</h2>
                            <button type="button" onClick={closeModal} className="text-gray-400 hover:text-gray-600"><X /></button>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* SELECCIÓN DE PACIENTE (Vínculo Automático) */}
                            <div className="flex flex-col gap-1 md:col-span-2 bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
                                <label className="text-xs font-bold text-indigo-600 mb-1 flex items-center gap-2">
                                    <User size={14}/> SELECCIONAR PACIENTE REGISTRADO
                                </label>
                                <select 
                                    className="p-3 border rounded-xl bg-white outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
                                    onChange={handlePacienteChange}
                                    value={currentCita.pacienteId}
                                    required
                                >
                                    <option value="">-- Selecciona un paciente --</option>
                                    {pacientes.map(p => (
                                        <option key={p.id} value={p.curp || p.id}>
                                            {p.nombre} {p.apellido || ''} ({p.curp || 'ID:'+p.id})
                                        </option>
                                    ))}
                                </select>
                                <p className="text-[10px] text-indigo-400 mt-2 font-medium italic">* Esto llenará automáticamente el nombre y el ID del paciente.</p>
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-gray-500 uppercase">Médico Asignado</label>
                                <input className="p-3 border rounded-xl bg-gray-50" value={currentCita.medicoNombre} onChange={e => setCurrentCita({...currentCita, medicoNombre: e.target.value})} required />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-gray-500 uppercase">Estatus</label>
                                <select className="p-3 border rounded-xl bg-white" value={currentCita.estatus} onChange={e => setCurrentCita({...currentCita, estatus: e.target.value})}>
                                    {ESTATUS_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                </select>
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-gray-500 uppercase">Fecha</label>
                                <input type="date" className="p-3 border rounded-xl" value={currentCita.fecha} onChange={e => setCurrentCita({...currentCita, fecha: e.target.value})} required />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-gray-500 uppercase">Hora</label>
                                <input type="time" className="p-3 border rounded-xl" value={currentCita.hora} onChange={e => setCurrentCita({...currentCita, hora: e.target.value})} required />
                            </div>

                            <div className="flex flex-col gap-1 md:col-span-2">
                                <label className="text-xs font-bold text-gray-500 uppercase">Motivo / Consultorio</label>
                                <input className="p-3 border rounded-xl" placeholder="Ej: Sala 2 - Chequeo anual" value={currentCita.motivo} onChange={e => setCurrentCita({...currentCita, motivo: e.target.value})} />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-8">
                            <button type="button" onClick={closeModal} className="px-6 py-2 font-bold text-gray-400">Cancelar</button>
                            <button type="submit" className="bg-indigo-600 text-white px-8 py-2 rounded-xl font-bold shadow-lg hover:bg-indigo-700 transition-colors">
                                {isEditing ? 'Guardar Cambios' : 'Confirmar Cita'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* MODAL ELIMINAR (Igual que antes) */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white p-8 rounded-3xl shadow-2xl max-w-sm w-full text-center">
                        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <AlertTriangle size={32} />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 mb-2">¿Eliminar cita?</h2>
                        <p className="text-gray-500 text-sm mb-6">Esta acción no se puede deshacer.</p>
                        <div className="flex gap-3">
                            <button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 py-2 font-bold text-gray-400 bg-gray-100 rounded-xl">No</button>
                            <button onClick={confirmDelete} className="flex-1 py-2 font-bold text-white bg-red-600 rounded-xl">Sí, eliminar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}