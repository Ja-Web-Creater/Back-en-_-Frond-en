import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapPin, Search, Pencil, Trash2, X, AlertTriangle, SquarePlus } from 'lucide-react';

const API_OFFICES = 'http://localhost:8000/api/clinicas';
const API_USERS = 'http://localhost:8000/api/usuarios';

const DEFAULT_FORM_DATA = {
    id: null,
    nombre: '',
    piso: '', 
    user_id: '',
    estado: 'Activo', 
};

const Consultorios = () => {
    const [offices, setOffices] = useState([]);
    const [availableDoctors, setAvailableDoctors] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isOfficeModalOpen, setIsOfficeModalOpen] = useState(false);
    const [formData, setFormData] = useState(DEFAULT_FORM_DATA);
    const [isEditing, setIsEditing] = useState(false);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [officeToDelete, setOfficeToDelete] = useState(null);

    const fetchData = async () => {
        try {
            const [resOffices, resDoctors] = await Promise.all([
                axios.get(API_OFFICES),
                axios.get(API_USERS)
            ]);
            setOffices(resOffices.data);
            setAvailableDoctors(resDoctors.data);
        } catch (error) {
            console.error("Error al cargar datos:", error);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await axios.put(`${API_OFFICES}/${formData.id}`, formData);
            } else {
                await axios.post(API_OFFICES, formData);
            }
            fetchData();
            setIsOfficeModalOpen(false);
            setFormData(DEFAULT_FORM_DATA);
        } catch (error) {
            alert("Error al guardar el registro");
        }
    };

    // Función optimizada para editar
    const handleEdit = (office) => {
        setIsEditing(true);
        setFormData({
            ...office,
            user_id: office.user_id || '' // Asegura que el selector marque al médico actual
        });
        setIsOfficeModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!officeToDelete) return;
        try {
            await axios.delete(`${API_OFFICES}/${officeToDelete.id}`);
            fetchData();
            setIsConfirmModalOpen(false);
            setOfficeToDelete(null);
        } catch (error) {
            alert("Error al eliminar");
        }
    };

    const filteredOffices = offices.filter(office => {
        const term = searchTerm.toLowerCase();
        return (
            office.nombre?.toLowerCase().includes(term) ||
            office.estado?.toLowerCase().includes(term)
        );
    });

    return (
        <div className="p-4 sm:p-8 bg-gray-50 min-h-screen font-sans text-slate-900">
            <header className="mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
                <h1 className="text-3xl font-black text-indigo-800 flex items-center tracking-tight">
                    <MapPin className="w-10 h-10 mr-3 text-indigo-600"/> Sedes y Consultorios
                </h1>
                <button 
                    onClick={() => { setFormData(DEFAULT_FORM_DATA); setIsEditing(false); setIsOfficeModalOpen(true); }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-2xl shadow-lg transition-all active:scale-95 flex items-center"
                >
                    <SquarePlus className="w-5 h-5 mr-2" /> Agregar Nueva Sede
                </button>
            </header>

            {/* BUSCADOR */}
            <div className="mb-8 relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors w-5 h-5" />
                <input
                    type="text"
                    placeholder="Buscar clínica o estado..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-white border border-slate-100 rounded-2xl shadow-sm outline-none focus:ring-4 focus:ring-indigo-50 transition-all"
                />
            </div>
            
            {/* TABLA */}
            <div className="bg-white shadow-sm rounded-[2rem] overflow-hidden border border-slate-100">
                <table className="w-full text-left">
                    <thead className="bg-slate-50/50 border-b border-slate-100">
                        <tr>
                            <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-widest">Nombre / Sede</th>
                            <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-widest">Ubicación / Piso</th>
                            <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-widest">Médico Responsable</th>
                            <th className="p-5 text-slate-500 font-bold text-xs uppercase tracking-widest">Estado</th>
                            <th className="p-5 text-center text-slate-500 font-bold text-xs uppercase tracking-widest">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {filteredOffices.map((office) => (
                            <tr key={office.id} className="hover:bg-indigo-50/20 transition-colors">
                                <td className="p-5 font-bold text-slate-800">{office.nombre}</td>
                                <td className="p-5 text-slate-500 text-sm font-medium">{office.piso}</td>
                                
                                {/* ACTUALIZACIÓN: MÉDICO CON ROL */}
                                <td className="p-5 text-sm">
                                    {office.user ? (
                                        <div className="flex flex-col">
                                            <span className="font-bold text-slate-800">{office.user.name}</span>
                                            <span className="text-[10px] text-indigo-500 font-black uppercase tracking-tighter">
                                                {office.user.rol || 'Personal Médico'}
                                            </span>
                                        </div>
                                    ) : (
                                        <span className="text-slate-300 italic text-xs">Sin asignar</span>
                                    )}
                                </td>

                                <td className="p-5">
                                    <span className={`px-3 py-1 text-[10px] font-black uppercase rounded-lg ${
                                        office.estado === 'Activo' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                                    }`}>
                                        {office.estado}
                                    </span>
                                </td>
                                <td className="p-5 text-center">
                                    <div className="flex justify-center gap-1">
                                        <button onClick={() => handleEdit(office)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"><Pencil size={18}/></button>
                                        <button onClick={() => { setOfficeToDelete(office); setIsConfirmModalOpen(true); }} className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-all"><Trash2 size={18}/></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* MODAL FORMULARIO */}
            {isOfficeModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-[2.5rem] p-10 w-full max-w-lg shadow-2xl overflow-y-auto max-h-[90vh]">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-black text-slate-800">
                                {isEditing ? 'Editar Consultorio' : 'Nueva Clínica'}
                            </h2>
                            <button onClick={() => setIsOfficeModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Nombre</label>
                                <input value={formData.nombre} onChange={(e) => setFormData({...formData, nombre: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500" required />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Ubicación / Dirección</label>
                                <input value={formData.piso} onChange={(e) => setFormData({...formData, piso: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Ej. Piso 2 o Calle..." required />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Médico Responsable</label>
                                <select 
                                    value={formData.user_id || ''} 
                                    onChange={(e) => setFormData({...formData, user_id: e.target.value})} 
                                    className="w-full p-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="">Seleccionar responsable...</option>
                                    {availableDoctors.map(doc => (
                                        <option key={doc.id} value={doc.id}>{doc.name} ({doc.rol})</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">Estado</label>
                                <select value={formData.estado} onChange={(e) => setFormData({...formData, estado: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500">
                                    <option value="Activo">Activo</option>
                                    <option value="Mantenimiento">Mantenimiento</option>
                                    <option value="Inactivo">Inactivo</option>
                                </select>
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button type="button" onClick={() => setIsOfficeModalOpen(false)} className="flex-1 py-4 text-slate-400 font-bold">Cancelar</button>
                                <button type="submit" className="flex-[2] bg-indigo-600 text-white py-4 rounded-2xl font-bold shadow-xl hover:bg-indigo-700 transition-all">Guardar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL DE CONFIRMACIÓN DE ELIMINACIÓN */}
            {isConfirmModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
                    <div className="bg-white p-8 rounded-[2rem] shadow-2xl w-full max-w-sm text-center">
                        <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6">
                            <AlertTriangle size={40} />
                        </div>
                        <h3 className="text-xl font-black text-slate-800 mb-2">¿Estás seguro?</h3>
                        <p className="text-slate-500 mb-8 text-sm">Esta acción eliminará permanentemente la sede <span className="font-bold">"{officeToDelete?.nombre}"</span>.</p>
                        <div className="flex gap-3">
                            <button onClick={() => setIsConfirmModalOpen(false)} className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold">Cancelar</button>
                            <button onClick={confirmDelete} className="flex-1 py-3 bg-rose-500 text-white rounded-xl font-bold shadow-lg shadow-rose-200">Eliminar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Consultorios;