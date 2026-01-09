import React, { useState, useEffect } from 'react';
import axios from 'axios'; // Usaremos axios directamente para asegurar la URL
import { 
    PlusCircle, Edit, Trash2, X, AlertTriangle, CheckCircle, Search, 
    User, Heart, Mail, Phone, Clock, SquarePlus
} from 'lucide-react';

const API_URL = 'http://localhost:8000/api/pacientes';

const initialPaciente = {
    id: null, 
    nombre: '', 
    apellido: '', 
    email: '', 
    telefono: '',
    genero: 'Otro',
    fecha_nacimiento: '2000-01-01'
};

export default function PacientesView() {
    const [pacientes, setPacientes] = useState([]); 
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [currentPaciente, setCurrentPaciente] = useState(initialPaciente);
    const [isEditing, setIsEditing] = useState(false);

    const fetchPacientes = async () => {
        try {
            setLoading(true);
            const response = await axios.get(API_URL); 
            setPacientes(response.data);
        } catch (error) {
            console.error("Error 404: ¿Creaste la ruta en Laravel?", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchPacientes(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await axios.put(`${API_URL}/${currentPaciente.id}`, currentPaciente);
            } else {
                await axios.post(API_URL, currentPaciente);
            }
            fetchPacientes(); 
            setIsModalOpen(false);
        } catch (error) {
            alert("Error al guardar. Verifica que los campos email y nombre no estén vacíos.");
        }
    };

    const confirmDelete = async () => {
        try {
            await axios.delete(`${API_URL}/${currentPaciente.id}`);
            fetchPacientes();
            setIsDeleteModalOpen(false);
        } catch (error) {
            alert("Error al eliminar");
        }
    };

    const filteredPacientes = pacientes.filter(p => 
        p.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-4 md:p-8 bg-gray-50 min-h-screen font-sans">
            <header className="mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
                <h1 className="text-3xl font-black text-indigo-800 flex items-center tracking-tight">
                    <User className="w-10 h-10 mr-3 text-indigo-600"/> Gestión de Pacientes
                </h1>
                <button 
                    onClick={() => { setCurrentPaciente(initialPaciente); setIsEditing(false); setIsModalOpen(true); }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-2xl shadow-lg transition-all active:scale-95 flex items-center"
                >
                    <SquarePlus className="w-5 h-5 mr-2" /> Nuevo Paciente
                </button>
            </header>
            
            <div className="mb-8 relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors w-5 h-5" />
                <input
                    type="text"
                    placeholder="Buscar por nombre o correo..."
                    className="w-full pl-12 pr-4 py-4 bg-white border border-slate-100 rounded-2xl shadow-sm outline-none focus:ring-4 focus:ring-indigo-50 transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {loading ? (
                <div className="text-center py-20 text-slate-400 font-medium">Cargando pacientes desde MySQL...</div>
            ) : (
                <div className="bg-white shadow-sm rounded-[2rem] overflow-hidden border border-slate-100">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50/50 border-b border-slate-100">
                            <tr>
                                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-widest">Paciente</th>
                                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-widest">Contacto</th>
                                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-widest">Género</th>
                                <th className="p-5 text-center text-slate-500 font-bold text-xs uppercase tracking-widest">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filteredPacientes.map((p) => (
                                <tr key={p.id} className="hover:bg-indigo-50/20 transition-colors">
                                    <td className="p-5">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-slate-800">{p.nombre} {p.apellido}</span>
                                            <span className="text-xs text-slate-400">ID: #{p.id}</span>
                                        </div>
                                    </td>
                                    <td className="p-5">
                                        <div className="flex flex-col text-sm">
                                            <span className="text-slate-600 flex items-center gap-1"><Mail size={12}/> {p.email}</span>
                                            <span className="text-slate-400 flex items-center gap-1"><Phone size={12}/> {p.telefono || 'Sin tel.'}</span>
                                        </div>
                                    </td>
                                    <td className="p-5">
                                        <span className="px-3 py-1 text-[10px] font-black uppercase rounded-lg bg-slate-100 text-slate-600">
                                            {p.genero}
                                        </span>
                                    </td>
                                    <td className="p-5 text-center">
                                        <div className="flex justify-center gap-1">
                                            <button onClick={() => { setCurrentPaciente(p); setIsEditing(true); setIsModalOpen(true); }} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"><Edit size={18}/></button>
                                            <button onClick={() => { setCurrentPaciente(p); setIsDeleteModalOpen(true); }} className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-all"><Trash2 size={18}/></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* MODAL FORMULARIO */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-[2.5rem] p-10 w-full max-w-lg shadow-2xl">
                        <h2 className="text-2xl font-black text-slate-800 mb-8">{isEditing ? 'Editar Paciente' : 'Nuevo Paciente'}</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Nombre</label>
                                    <input value={currentPaciente.nombre} onChange={(e) => setCurrentPaciente({...currentPaciente, nombre: e.target.value})} className="w-full p-3 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" required />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Apellido</label>
                                    <input value={currentPaciente.apellido} onChange={(e) => setCurrentPaciente({...currentPaciente, apellido: e.target.value})} className="w-full p-3 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" />
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Correo Electrónico</label>
                                <input type="email" value={currentPaciente.email} onChange={(e) => setCurrentPaciente({...currentPaciente, email: e.target.value})} className="w-full p-3 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" required />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Teléfono</label>
                                <input value={currentPaciente.telefono} onChange={(e) => setCurrentPaciente({...currentPaciente, telefono: e.target.value})} className="w-full p-3 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" />
                            </div>
                            <div className="flex gap-4 mt-8">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 text-slate-400 font-bold">Cancelar</button>
                                <button type="submit" className="flex-[2] bg-indigo-600 text-white py-4 rounded-2xl font-bold shadow-xl hover:bg-indigo-700 transition-all">Guardar en MySQL</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL ELIMINAR */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
                    <div className="bg-white p-8 rounded-[2rem] shadow-2xl w-full max-w-sm text-center">
                        <AlertTriangle size={40} className="mx-auto text-rose-500 mb-4" />
                        <h3 className="text-xl font-black text-slate-800 mb-2">¿Eliminar paciente?</h3>
                        <p className="text-slate-500 mb-8 text-sm">Esta acción no se puede deshacer.</p>
                        <div className="flex gap-3">
                            <button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 py-3 bg-slate-100 rounded-xl font-bold">No</button>
                            <button onClick={confirmDelete} className="flex-1 py-3 bg-rose-500 text-white rounded-xl font-bold">Sí, Eliminar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}