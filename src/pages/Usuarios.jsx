import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Users, Plus, Search, Edit, Trash2, AlertTriangle, X } from 'lucide-react';

const API_URL = 'http://localhost:8000/api/usuarios';

const AVAILABLE_ROLES = [
    'Médico de Base', 'R1', 'R2', 'R3', 
    'Jefa de Enfermería', 'Enfermera General', 'Enfermera Auxiliar'
];

const RESIDENTES_FOR_ASSIGNMENT = ['R1 - Juan Pérez', 'R2 - Ana Gómez', 'R3 - Carlos Ruiz'];

const DEFAULT_FORM_DATA = { 
    id: null, 
    nombre: '', 
    email: '', 
    password: '', 
    rol: '', 
    residente_asignado: 'N/A' 
};

const Usuarios = () => {
    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState(DEFAULT_FORM_DATA);
    const [isEditing, setIsEditing] = useState(false);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);

    // 1. CARGA DE DATOS
    const fetchUsers = async () => {
        try {
            const response = await axios.get(API_URL);
            const mappedUsers = response.data.map(u => ({
                id: u.id,
                nombre: u.name || '',
                email: u.email,
                rol: u.rol || 'Sin Rol',
                residente_asignado: u.residente_asignado || 'N/A',
                password: '' // Siempre vacío al cargar por seguridad
            }));
            setUsers(mappedUsers);
        } catch (error) {
            console.error("Error al cargar usuarios:", error);
        }
    };

    useEffect(() => { fetchUsers(); }, []);

    // 2. LÓGICA DE ASIGNACIÓN
    const assignResidentAutomatically = (currentUsers) => {
        const doctorsCount = currentUsers.filter(u => u.rol === 'Médico de Base').length;
        const residentIndex = doctorsCount % RESIDENTES_FOR_ASSIGNMENT.length;
        return RESIDENTES_FOR_ASSIGNMENT[residentIndex];
    };

    // 3. GUARDAR (POST / PUT)
    const handleSave = async (e) => {
        e.preventDefault();
        
        // Mapeo riguroso para el controlador de Laravel
        const dataToSend = {
            name: formData.nombre,
            email: formData.email,
            rol: formData.rol,
            residente_asignado: formData.residente_asignado,
        };

        // La contraseña solo se envía si tiene contenido
        if (formData.password && formData.password.trim() !== "") {
            dataToSend.password = formData.password;
        }

        try {
            if (isEditing) {
                await axios.put(`${API_URL}/${formData.id}`, dataToSend);
            } else {
                await axios.post(API_URL, dataToSend);
            }
            
            setIsModalOpen(false);
            setFormData(DEFAULT_FORM_DATA);
            await fetchUsers(); // Refrescar lista completa
            alert("¡Usuario guardado con éxito!");
        } catch (error) {
            const serverErrors = error.response?.data;
            // Mostramos los errores de validación de Laravel (ej: email duplicado o password corta)
            alert("Error al guardar: " + (typeof serverErrors === 'object' 
                ? Object.values(serverErrors).flat().join(", ") 
                : "Error en el servidor"));
        }
    };

    // 4. ELIMINAR
    const confirmDelete = async () => {
        try {
            await axios.delete(`${API_URL}/${userToDelete.id}`);
            await fetchUsers();
            setIsConfirmModalOpen(false);
            setUserToDelete(null);
        } catch (error) {
            alert("No se pudo eliminar el usuario.");
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => {
            const newData = { ...prev, [name]: value };
            if (name === 'rol') {
                newData.residente_asignado = (value === 'Médico de Base') 
                    ? assignResidentAutomatically(users) 
                    : 'N/A';
            }
            return newData;
        });
    };

    const filteredUsers = useMemo(() => {
        const term = searchTerm.toLowerCase();
        return users.filter(u => 
            u.nombre?.toLowerCase().includes(term) || u.email?.toLowerCase().includes(term)
        );
    }, [searchTerm, users]);

    return (
        <div className="p-4 sm:p-8 bg-gray-50 min-h-screen">
            {/* ... Header e Input de búsqueda igual a tu código original ... */}
            <header className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-blue-700 mb-4 md:mb-0 flex items-center">
                    <Users className="w-8 h-8 mr-2 text-indigo-500" /> Gestión de Usuarios
                </h1>
                <button 
                    onClick={() => { setFormData(DEFAULT_FORM_DATA); setIsEditing(false); setIsModalOpen(true); }} 
                    className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-6 rounded-lg flex items-center shadow-lg transition-all"
                >
                    <Plus className="w-5 h-5 mr-2" /> Nuevo Usuario
                </button>
            </header>

            <div className="mb-6 relative">
                <input
                    type="text"
                    placeholder="Buscar por nombre o email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
            </div>

            {/* Tabla */}
            <div className="bg-white shadow-xl rounded-xl overflow-hidden border border-gray-100">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-blue-50">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-bold text-blue-700 uppercase tracking-wider">Nombre</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-blue-700 uppercase tracking-wider">Email</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-blue-700 uppercase tracking-wider">Rol</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-blue-700 uppercase tracking-wider">Residente</th>
                                <th className="px-6 py-4 text-center text-xs font-bold text-blue-700 uppercase tracking-wider">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredUsers.map(user => (
                                <tr key={user.id} className="hover:bg-blue-50/50 transition-colors">
                                    <td className="px-6 py-4 text-sm font-medium text-gray-800">{user.nombre}</td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{user.email}</td>
                                    <td className="px-6 py-4 text-sm">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                                            user.rol === 'Médico de Base' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'
                                        }`}>
                                            {user.rol}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{user.residente_asignado}</td>
                                    <td className="px-6 py-4 text-center">
                                        <button onClick={() => { setFormData(user); setIsEditing(true); setIsModalOpen(true); }} className="text-indigo-600 hover:bg-indigo-50 p-2 rounded-full mr-2 transition-colors"><Edit className="w-5 h-5"/></button>
                                        <button onClick={() => { setUserToDelete(user); setIsConfirmModalOpen(true); }} className="text-red-600 hover:bg-red-50 p-2 rounded-full transition-colors"><Trash2 className="w-5 h-5"/></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Principal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white p-8 rounded-2xl w-full max-w-lg shadow-2xl relative">
                        <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X/></button>
                        <h2 className="text-2xl font-bold mb-6 text-gray-800">{isEditing ? 'Editar Usuario' : 'Nuevo Usuario'}</h2>
                        <form onSubmit={handleSave} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Nombre Completo</label>
                                <input type="text" name="nombre" value={formData.nombre} onChange={handleChange} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Correo Electrónico</label>
                                <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" required />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Contraseña {isEditing && "(Opcional)"}</label>
                                <input 
                                    type="password" 
                                    name="password" 
                                    value={formData.password} 
                                    onChange={handleChange} 
                                    className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                                    required={!isEditing} 
                                    placeholder={isEditing ? "Dejar vacío para no cambiar" : "Mínimo 4 caracteres"} 
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Rol en el Hospital</label>
                                <select name="rol" value={formData.rol} onChange={handleChange} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white" required>
                                    <option value="">Seleccione un Rol</option>
                                    {AVAILABLE_ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                                </select>
                            </div>
                            
                            {formData.rol === 'Médico de Base' && (
                                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                    <p className="text-xs text-blue-700 font-bold uppercase mb-1">Asignación Automática:</p>
                                    <p className="text-sm font-semibold text-blue-900">{formData.residente_asignado}</p>
                                </div>
                            )}

                            <div className="flex justify-end space-x-3 mt-8">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2.5 rounded-lg font-semibold text-gray-600 hover:bg-gray-100 transition-colors">Cancelar</button>
                                <button type="submit" className="px-6 py-2.5 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-md transition-all">
                                    {isEditing ? 'Guardar Cambios' : 'Registrar Usuario'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Confirmación Eliminar igual a tu código original... */}
            {isConfirmModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white p-6 rounded-2xl max-w-sm w-full text-center shadow-2xl">
                        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <AlertTriangle className="w-8 h-8" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 mb-2">¿Confirmar eliminación?</h3>
                        <p className="text-gray-600 mb-6">Estás por eliminar a <span className="font-bold text-gray-800">{userToDelete?.nombre}</span>.</p>
                        <div className="flex justify-center space-x-3">
                            <button onClick={() => setIsConfirmModalOpen(false)} className="px-5 py-2 rounded-lg font-semibold text-gray-500 hover:bg-gray-100 transition-colors">Cancelar</button>
                            <button onClick={confirmDelete} className="px-5 py-2 rounded-lg font-semibold text-white bg-red-600 hover:bg-red-700 shadow-lg transition-all">Eliminar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Usuarios;