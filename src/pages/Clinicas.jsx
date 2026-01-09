import React, { useState, useMemo, useEffect } from 'react';
import axios from 'axios';
import { Building, PlusCircle, Search, Edit2, Trash2, X, MapPin, Check, Loader2 } from 'lucide-react';

const API_URL = 'http://localhost:8000/api/clinicas';

const EMPTY_CLINICA = {
    id: null,
    nombre: '',
    piso: '',
    estado: 'Activo',
};

const Clinicas = () => {
  const [clinicas, setClinicas] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentClinica, setCurrentClinica] = useState(EMPTY_CLINICA);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // 1. Obtener datos del servidor con manejo de carga
  const fetchClinicas = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(API_URL);
      // Validamos que la respuesta sea un array
      setClinicas(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error al obtener clínicas:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { 
    fetchClinicas(); 
  }, []);

  // 2. Filtrado optimizado
  const filteredClinicas = useMemo(() => {
    const lowerCaseSearch = searchTerm.toLowerCase();
    return clinicas.filter(c => 
      c.nombre?.toLowerCase().includes(lowerCaseSearch) ||
      c.piso?.toLowerCase().includes(lowerCaseSearch)
    );
  }, [searchTerm, clinicas]);

  // 3. Guardar o Actualizar
  const handleSave = async (e, formData) => {
    e.preventDefault();
    try {
      // Sincronizamos nombres con el controlador (nombre -> name, piso -> address)
      // Aunque el controlador haga el mapeo, enviamos un objeto limpio
      const dataToSend = {
        nombre: formData.nombre,
        piso: formData.piso,
        estado: formData.estado
      };

      if (isEditing && formData.id) {
        await axios.put(`${API_URL}/${formData.id}`, dataToSend);
      } else {
        await axios.post(API_URL, dataToSend);
      }
      
      await fetchClinicas();
      setIsModalOpen(false);
      setCurrentClinica(EMPTY_CLINICA);
    } catch (error) {
      console.error("Error detallado:", error.response?.data);
      alert("Error al procesar la solicitud. Verifica la conexión con el servidor.");
    }
  };

  // 4. Eliminar
  const handleDelete = async (id) => {
    if (window.confirm('¿Eliminar este registro permanentemente?')) {
      try {
        await axios.delete(`${API_URL}/${id}`);
        fetchClinicas();
      } catch (error) {
        console.error("Error al eliminar:", error);
        alert("No se pudo eliminar el registro.");
      }
    }
  };

  // --- COMPONENTE MODAL INTERNO ---
  const ClinicaFormModal = ({ isOpen, onClose, clinica, onSave, isEditing }) => {
    const [formData, setFormData] = useState(clinica);
    
    // Sincronizar el estado local con la clínica seleccionada
    useEffect(() => { 
        if (isOpen) setFormData(clinica); 
    }, [clinica, isOpen]);

    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
          <header className="flex justify-between items-center p-6 border-b bg-teal-600 text-white">
            <h2 className="text-xl font-bold">{isEditing ? 'Editar Unidad' : 'Nueva Unidad'}</h2>
            <button onClick={onClose} className="hover:bg-white/20 rounded-full p-1 transition-colors">
              <X className="w-6 h-6" />
            </button>
          </header>
          
          <form onSubmit={(e) => onSave(e, formData)}>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Nombre de la Instalación</label>
                <input 
                  type="text" 
                  required 
                  className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all" 
                  value={formData.nombre || ''} 
                  onChange={(e) => setFormData({...formData, nombre: e.target.value})} 
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Ubicación / Piso</label>
                <input 
                  type="text" 
                  required 
                  className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all" 
                  value={formData.piso || ''} 
                  onChange={(e) => setFormData({...formData, piso: e.target.value})} 
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Estado</label>
                <select 
                  className="w-full border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-teal-500 outline-none appearance-none bg-white transition-all" 
                  value={formData.estado} 
                  onChange={(e) => setFormData({...formData, estado: e.target.value})}
                >
                  <option value="Activo">Activo / Operativo</option>
                  <option value="Mantenimiento">Mantenimiento</option>
                  <option value="Inactivo">Inactivo</option>
                </select>
              </div>
            </div>
            
            <footer className="p-6 border-t bg-gray-50 flex justify-end gap-3">
              <button 
                type="button" 
                onClick={onClose} 
                className="px-5 py-2.5 rounded-xl text-gray-600 font-semibold hover:bg-gray-200 transition-colors"
              >
                Cancelar
              </button>
              <button 
                type="submit" 
                className="flex items-center px-6 py-2.5 rounded-xl text-white bg-teal-600 hover:bg-teal-700 shadow-lg shadow-teal-200 font-bold transition-all active:scale-95"
              >
                <Check className="w-4 h-4 mr-2" /> {isEditing ? 'Actualizar' : 'Guardar'}
              </button>
            </footer>
          </form>
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 sm:p-8 bg-slate-50 min-h-screen font-sans">
      {/* Header */}
      <div className="max-w-6xl mx-auto">
        <header className="mb-8 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
          <div>
              <h1 className="text-3xl font-black text-slate-800 flex items-center tracking-tight">
                  <Building className="w-8 h-8 mr-3 text-teal-600" /> 
                  CLÍNICAS Y UNIDADES
              </h1>
              <p className="text-slate-500 font-medium">Gestión del directorio hospitalario</p>
          </div>
          <button 
            onClick={() => { setCurrentClinica(EMPTY_CLINICA); setIsEditing(false); setIsModalOpen(true); }} 
            className="flex items-center justify-center bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-6 rounded-2xl shadow-xl shadow-teal-100 transition-all active:scale-95"
          >
              <PlusCircle className="w-5 h-5 mr-2" /> Añadir Unidad
          </button>
        </header>

        {/* Buscador */}
        <div className="mb-8 relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-teal-600 transition-colors" />
          <input 
            type="text" 
            placeholder="Buscar por nombre o ubicación..." 
            className="w-full p-4 pl-12 bg-white border-none rounded-2xl shadow-sm focus:ring-2 focus:ring-teal-500 outline-none text-slate-700 transition-all" 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
          />
        </div>

        {/* Tabla */}
        <div className="bg-white shadow-xl shadow-slate-200/50 rounded-3xl overflow-hidden border border-slate-100">
          <div className="overflow-x-auto">
              <table className="min-w-full">
              <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                      <th className="px-6 py-5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Unidad</th>
                      <th className="px-6 py-5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Piso / Ubicación</th>
                      <th className="px-6 py-5 text-left text-xs font-bold text-slate-400 uppercase tracking-widest">Estado</th>
                      <th className="px-6 py-5 text-center text-xs font-bold text-slate-400 uppercase tracking-widest">Acciones</th>
                  </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                  {isLoading ? (
                    <tr>
                      <td colSpan="4" className="px-6 py-20 text-center">
                        <Loader2 className="w-10 h-10 text-teal-600 animate-spin mx-auto mb-4" />
                        <p className="text-slate-400 font-medium font-sans">Cargando directorio...</p>
                      </td>
                    </tr>
                  ) : filteredClinicas.length > 0 ? (
                  filteredClinicas.map((c) => (
                      <tr key={c.id} className="hover:bg-teal-50/40 transition-colors group">
                          <td className="px-6 py-4">
                              <div className="text-sm font-black text-slate-800">{c.nombre}</div>
                              <div className="text-[10px] font-bold text-slate-400 uppercase">ID: {c.id}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-slate-600 flex items-center font-medium">
                              <MapPin className='w-4 h-4 mr-2 text-teal-500'/> {c.piso}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                              c.estado === 'Activo' ? 'bg-green-100 text-green-700' : 
                              c.estado === 'Mantenimiento' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                            }`}>
                              {c.estado}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                              <div className="flex justify-center gap-2">
                                  <button 
                                    onClick={() => { setCurrentClinica(c); setIsEditing(true); setIsModalOpen(true); }} 
                                    className="text-teal-600 hover:bg-teal-100 p-2.5 rounded-xl transition-all active:scale-90"
                                    title="Editar"
                                  >
                                      <Edit2 className="h-4 w-4" />
                                  </button>
                                  <button 
                                    onClick={() => handleDelete(c.id)} 
                                    className="text-red-500 hover:bg-red-50 p-2.5 rounded-xl transition-all active:scale-90"
                                    title="Eliminar"
                                  >
                                      <Trash2 className="h-4 w-4" />
                                  </button>
                              </div>
                          </td>
                      </tr>
                  ))
                  ) : (
                  <tr>
                      <td colSpan="4" className="px-6 py-20 text-center">
                          <div className="flex flex-col items-center">
                              <Building className="w-16 h-16 text-slate-200 mb-4" />
                              <p className="text-slate-400 text-lg font-medium">No se encontraron unidades.</p>
                          </div>
                      </td>
                  </tr>
                  )}
              </tbody>
              </table>
          </div>
        </div>
      </div>
      
      <ClinicaFormModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        clinica={currentClinica} 
        onSave={handleSave} 
        isEditing={isEditing} 
      />
    </div>
  );
};

export default Clinicas;