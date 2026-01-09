import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Users, Plus, Search, Edit, Trash2, AlertTriangle, X, Hospital } from 'lucide-react';

const API_URL = 'http://localhost:8000/api/usuarios';

const initialMedico = {
    id: null, 
    name: '',       
    rol: 'Médico de Base', 
    residente_asignado: '', 
    email: '',      
    password: ''       
};

export default function DashboardView() {
    const [medicos, setMedicos] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [message, setMessage] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [currentMedico, setCurrentMedico] = useState(initialMedico);
    const [isEditing, setIsEditing] = useState(false);

    const fetchMedicos = async () => {
        try {
            const response = await axios.get(API_URL);
            setMedicos(response.data);
        } catch (error) {
            console.error("Error cargando médicos:", error);
        }
    };

    useEffect(() => { fetchMedicos(); }, []);

    const showMessage = (msg) => {
        setMessage(msg);
        setTimeout(() => setMessage(''), 3000);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setIsEditing(false);
        setCurrentMedico(initialMedico);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const dataToSend = {
            name: currentMedico.name,
            nombre: currentMedico.name, // Respaldo para el controlador
            email: currentMedico.email,
            rol: currentMedico.rol,
            residenteAsignado: currentMedico.residente_asignado,
        };

        if (currentMedico.password) {
            dataToSend.password = currentMedico.password;
        } else if (!isEditing) {
            dataToSend.password = 'password123';
        }

        try {
            if (isEditing) {
                await axios.put(`${API_URL}/${currentMedico.id}`, dataToSend);
                showMessage(`✅ Actualizado correctamente`);
            } else {
                await axios.post(API_URL, dataToSend);
                showMessage(`✅ Médico creado con éxito`);
            }
            fetchMedicos();
            closeModal();
        } catch (error) {
            console.error("Error al guardar:", error.response?.data);
            alert("Error: " + (error.response?.data?.error || "Verifica los datos"));
        }
    };

    // --- FUNCIÓN DE ELIMINACIÓN CORREGIDA ---
    const confirmDelete = async () => {
        try {
            await axios.delete(`${API_URL}/${currentMedico.id}`);
            showMessage(`🗑️ Registro eliminado`);
            setIsDeleteModalOpen(false);
            fetchMedicos(); // Refrescar la lista
        } catch (error) {
            console.error("Error al eliminar:", error);
            alert("No se pudo eliminar el registro");
        }
    };

    const handleEdit = (medico) => {
        setIsEditing(true);
        setCurrentMedico({ 
            id: medico.id,
            name: medico.name || '',
            rol: medico.rol || '',
            residente_asignado: medico.residente_asignado || '',
            email: medico.email || '',
            password: '' 
        }); 
        setIsModalOpen(true);
    };

    const filteredMedicos = useMemo(() => {
        const query = searchQuery.toLowerCase().trim();
        return medicos.filter(m => 
            (m.name && m.name.toLowerCase().includes(query)) ||
            (m.rol && m.rol.toLowerCase().includes(query)) ||
            (m.email && m.email.toLowerCase().includes(query))
        );
    }, [medicos, searchQuery]);

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto bg-gray-50 min-h-screen font-sans">
            {message && (
                <div className="fixed top-5 left-1/2 transform -translate-x-1/2 z-[60] animate-in fade-in zoom-in duration-300">
                    <div className="bg-indigo-600 text-white px-6 py-2 rounded-full shadow-2xl font-bold flex items-center">
                        <span className="mr-2">✨</span> {message}
                    </div>
                </div>
            )}

            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-800 flex items-center tracking-tight">
                        <Hospital className="mr-3 text-indigo-600 w-10 h-10" /> 
                        Panel Hospitalario
                    </h1>
                    <p className="text-slate-500 font-medium text-sm italic">Gestión de Residencia Médica</p>
                </div>
                
                <button
                    onClick={() => { setIsEditing(false); setCurrentMedico(initialMedico); setIsModalOpen(true); }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl shadow-lg flex items-center transition-all active:scale-95"
                >
                    <Plus className="mr-2 w-5 h-5" /> Registrar Personal
                </button>
            </div>

            <div className="mb-8 relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                    type="text"
                    placeholder="Filtrar por nombre, especialidad o correo..."
                    className="w-full pl-12 pr-4 py-4 bg-white border border-slate-100 rounded-2xl shadow-sm focus:ring-4 focus:ring-indigo-50 outline-none transition-all"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-100">
                                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-widest">Personal Médico</th>
                                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-widest">Rol / Grado</th>
                                <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-widest">Asignación</th>
                                <th className="p-5 text-center text-slate-500 font-bold text-xs uppercase tracking-widest">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filteredMedicos.map(medico => (
                                <tr key={medico.id} className="hover:bg-indigo-50/20 transition-colors">
                                    <td className="p-5">
                                        <div className="flex items-center">
                                            <div className="w-11 h-11 bg-indigo-500 text-white rounded-xl flex items-center justify-center font-bold mr-4 shadow-sm uppercase">
                                                {medico.name ? medico.name.charAt(0) : '?'}
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-800 leading-none mb-1">{medico.name}</p>
                                                <p className="text-xs text-slate-400 font-medium">{medico.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-5">
                                        <span className="px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider bg-blue-50 text-blue-600">
                                            {medico.rol || 'Médico'}
                                        </span>
                                    </td>
                                    <td className="p-5 text-slate-600 font-semibold text-sm">
                                        {medico.residente_asignado || <span className="text-slate-300 italic">No asignado</span>}
                                    </td>
                                    <td className="p-5 text-center">
                                        <div className="flex justify-center gap-1">
                                            <button onClick={() => handleEdit(medico)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl"><Edit size={18}/></button>
                                            <button onClick={() => { setCurrentMedico(medico); setIsDeleteModalOpen(true); }} className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl"><Trash2 size={18}/></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* MODAL FORMULARIO */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-[2.5rem] p-10 w-full max-w-lg shadow-2xl">
                        <h2 className="text-2xl font-black text-slate-800 mb-8">{isEditing ? 'Actualizar Médico' : 'Nuevo Registro'}</h2>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Nombre Completo</label>
                                <input value={currentMedico.name} onChange={(e) => setCurrentMedico({...currentMedico, name: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500" required />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Rol</label>
                                    <input value={currentMedico.rol} onChange={(e) => setCurrentMedico({...currentMedico, rol: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl outline-none" required />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Asignación</label>
                                    <input value={currentMedico.residente_asignado} onChange={(e) => setCurrentMedico({...currentMedico, residente_asignado: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl outline-none" />
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Email</label>
                                <input type="email" value={currentMedico.email} onChange={(e) => setCurrentMedico({...currentMedico, email: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl outline-none" required />
                            </div>
                            {!isEditing && (
                                <div>
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Contraseña</label>
                                    <input type="password" value={currentMedico.password} onChange={(e) => setCurrentMedico({...currentMedico, password: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl outline-none" placeholder="Mín. 6 caracteres" required />
                                </div>
                            )}
                            <div className="flex gap-4 mt-10">
                                <button type="button" onClick={closeModal} className="flex-1 py-4 text-slate-400 font-bold">Cancelar</button>
                                <button type="submit" className="flex-[2] bg-indigo-600 text-white py-4 rounded-2xl font-bold">Guardar Cambios</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* --- MODAL DE ELIMINACIÓN AGREGADO --- */}
            {isDeleteModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[70] p-4">
                    <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl">
                        <div className="w-20 h-20 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <AlertTriangle size={40} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-800 mb-2">¿Seguro de eliminar?</h3>
                        <p className="text-slate-500 mb-8 font-medium">Estás a punto de borrar a <span className="text-slate-800 font-bold">{currentMedico.name}</span>. Esta acción no se puede deshacer.</p>
                        <div className="flex gap-3">
                            <button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 py-3 text-slate-400 font-bold hover:bg-slate-50 rounded-xl transition-all">Cancelar</button>
                            <button onClick={confirmDelete} className="flex-1 py-3 bg-rose-600 text-white rounded-xl font-bold shadow-lg shadow-rose-100 hover:bg-rose-700 transition-all">Sí, eliminar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}