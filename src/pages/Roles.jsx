import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Shield, PlusCircle, Search, Edit2, Trash2, X, Check, Award, Activity } from 'lucide-react';

const API_URL = 'http://localhost:8000/api/roles';

const Roles = () => {
    const [roles, setRoles] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    
    // CORRECCIÓN: Aseguramos que 'nivel' y otros campos inicien como string vacío, nunca null
    const [currentRole, setCurrentRole] = useState({ 
        id: null, 
        name: '', 
        descripcion: '', 
        nivel: 'Medio' 
    });

    const fetchRoles = async () => {
        try {
            const response = await axios.get(API_URL);
            setRoles(response.data);
        } catch (error) {
            console.error("Error al obtener roles:", error);
        }
    };

    useEffect(() => { fetchRoles(); }, []);

    const filteredRoles = useMemo(() => {
        return roles.filter(role => 
            (role.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (role.nivel || '').toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [searchTerm, roles]);

    const handleOpenModal = (role = { id: null, name: '', descripcion: '', nivel: 'Medio' }) => {
        // Al abrir el modal, nos aseguramos de que ningún campo sea null
        setCurrentRole({
            id: role.id || null,
            name: role.name || '',
            descripcion: role.descripcion || '',
            nivel: role.nivel || 'Medio'
        });
        setIsEditing(!!role.id);
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await axios.put(`${API_URL}/${currentRole.id}`, currentRole);
            } else {
                await axios.post(API_URL, currentRole);
            }
            fetchRoles();
            setIsModalOpen(false);
        } catch (error) {
            const errorMsg = error.response?.data?.error || "Error al procesar la solicitud";
            alert(errorMsg);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('¿Estás seguro de eliminar este rol?')) {
            try {
                await axios.delete(`${API_URL}/${id}`);
                fetchRoles();
            } catch (error) {
                alert("No se puede eliminar un rol en uso por el personal.");
            }
        }
    };

    const getBadgeColor = (name) => {
        const n = (name || '').toLowerCase();
        if (n.includes('médico') || n.includes('r')) return 'bg-indigo-100 text-indigo-700 border-indigo-200';
        if (n.includes('enfermer')) return 'bg-emerald-100 text-emerald-700 border-emerald-200';
        if (n.includes('jefe')) return 'bg-amber-100 text-amber-700 border-amber-200';
        return 'bg-slate-100 text-slate-700 border-slate-200';
    };

    return (
        <div className="p-4 sm:p-8 bg-[#f8fafc] min-h-screen font-sans">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-800 flex items-center tracking-tight">
                        <Shield className="mr-3 text-indigo-600 w-8 h-8" /> 
                        Jerarquía y Roles Médicos
                    </h1>
                    <p className="text-slate-500 font-medium">Configuración de perfiles asistenciales.</p>
                </div>
                <button 
                    onClick={() => handleOpenModal()}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl flex items-center shadow-lg transition-all active:scale-95"
                >
                    <PlusCircle className="mr-2 w-5 h-5" /> Definir Nuevo Rol
                </button>
            </header>

            <div className="mb-8 relative max-w-2xl">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input 
                    type="text" 
                    placeholder="Buscar por especialidad..." 
                    className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-4 focus:ring-indigo-100 outline-none transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Identificador</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Perfil Profesional</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Nivel</th>
                                <th className="px-6 py-4 text-center text-xs font-bold text-slate-500 uppercase">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredRoles.map((role) => (
                                <tr key={role.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4 text-sm font-mono text-slate-400">#00{role.id}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center">
                                            <div className={`w-2 h-8 rounded-full mr-3 ${getBadgeColor(role.name).split(' ')[0]}`}></div>
                                            <div>
                                                <div className="text-sm font-bold text-slate-800">{role.name}</div>
                                                <div className="text-xs text-slate-500">{role.descripcion || 'Sin descripción'}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getBadgeColor(role.name)}`}>
                                            {role.nivel || 'Medio'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex justify-center gap-2">
                                            <button onClick={() => handleOpenModal(role)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                                                <Edit2 className="w-4 h-4"/>
                                            </button>
                                            <button onClick={() => handleDelete(role.id)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors">
                                                <Trash2 className="w-4 h-4"/>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden transform transition-all">
                        <div className="bg-indigo-600 p-6 flex justify-between items-center text-white">
                            <div className="flex items-center gap-3">
                                <Award className="w-6 h-6" />
                                <h2 className="text-xl font-bold">{isEditing ? 'Actualizar Perfil' : 'Nuevo Perfil Médico'}</h2>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="hover:rotate-90 transition-transform">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        
                        <form onSubmit={handleSubmit} className="p-8">
                            <div className="space-y-5">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Nombre del Cargo</label>
                                    <input 
                                        type="text" 
                                        placeholder="Ej: Médico Residente"
                                        required 
                                        className="w-full border border-slate-200 p-3.5 rounded-xl outline-none focus:ring-4 focus:ring-indigo-50" 
                                        value={currentRole.name || ''} 
                                        onChange={(e) => setCurrentRole({...currentRole, name: e.target.value})}
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Nivel de Jerarquía</label>
                                    <select 
                                        className="w-full border border-slate-200 p-3.5 rounded-xl outline-none focus:ring-4 focus:ring-indigo-50"
                                        // SOLUCIÓN AL ERROR: Aseguramos que nunca sea null usando || ''
                                        value={currentRole.nivel || ''}
                                        onChange={(e) => setCurrentRole({...currentRole, nivel: e.target.value})}
                                    >
                                        <option value="" disabled>Seleccione un nivel</option>
                                        <option value="Bajo">Básico</option>
                                        <option value="Medio">Intermedio</option>
                                        <option value="Alto">Crítico / Jefe</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-2">Descripción</label>
                                    <textarea 
                                        rows="3"
                                        placeholder="Funciones..."
                                        className="w-full border border-slate-200 p-3.5 rounded-xl outline-none focus:ring-4 focus:ring-indigo-50"
                                        value={currentRole.descripcion || ''}
                                        onChange={(e) => setCurrentRole({...currentRole, descripcion: e.target.value})}
                                    ></textarea>
                                </div>
                            </div>

                            <div className="flex justify-end space-x-4 mt-8">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 font-bold text-slate-500">Cerrar</button>
                                <button type="submit" className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold flex items-center hover:bg-indigo-700 transition-all shadow-lg">
                                    <Check className="w-5 h-5 mr-2"/> {isEditing ? 'Confirmar' : 'Guardar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Roles;