import React, { useState, useMemo, useCallback, useEffect } from 'react';
import axios from 'axios';
import { 
    Plus, Search, X, Pencil, Trash2, 
    AlertTriangle, Package, Warehouse, Calendar, CheckCircle
} from 'lucide-react';

const API_URL = 'http://localhost:8000/api/medicamentos';

// --- Lógica de Estado Mejorada ---
const getStockStatus = (stock, umbral, expiryDate) => {
    if (!expiryDate) return { label: 'SIN FECHA', color: 'bg-gray-100 text-gray-800', icon: <Package size={16} />, sortOrder: 5 };
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const expiry = new Date(expiryDate + 'T00:00:00'); 
    const daysToExpiry = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

    if (daysToExpiry < 0) 
        return { label: 'VENCIDO', color: 'bg-red-600 text-white', icon: <X size={16} />, sortOrder: 1 };
    if (stock <= 0) 
        return { label: 'SIN STOCK', color: 'bg-black text-white', icon: <AlertTriangle size={16} />, sortOrder: 1.5 };
    if (stock < umbral) 
        return { label: 'STOCK CRÍTICO', color: 'bg-orange-100 text-orange-800 border-orange-500', icon: <AlertTriangle size={16} />, sortOrder: 2 };
    if (daysToExpiry <= 60) 
        return { label: 'EXPIRA PRONTO', color: 'bg-yellow-100 text-yellow-800 border-yellow-500', icon: <Calendar size={16} />, sortOrder: 3 };
    
    return { label: 'SANO', color: 'bg-green-100 text-green-800 border-green-500', icon: <CheckCircle size={16} />, sortOrder: 4 };
};

const Medicamentos = () => {
    const [medicamentos, setMedicamentos] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingMed, setEditingMed] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    const fetchMedicamentos = useCallback(async () => {
        try {
            setLoading(true);
            const res = await axios.get(API_URL);
            setMedicamentos(Array.isArray(res.data) ? res.data : []);
        } catch (error) {
            console.error("Error cargando inventario", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchMedicamentos(); }, [fetchMedicamentos]);

    const handleSave = async (formData) => {
        try {
            if (editingMed) {
                await axios.put(`${API_URL}/${editingMed.id}`, formData);
            } else {
                await axios.post(API_URL, formData);
            }
            fetchMedicamentos();
            setIsModalOpen(false);
        } catch (error) {
            alert(error.response?.data?.message || "Error al guardar. Verifique el código único.");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('¿Desea eliminar este medicamento permanentemente?')) {
            try {
                await axios.delete(`${API_URL}/${id}`);
                fetchMedicamentos();
            } catch (error) {
                alert("No se pudo eliminar el registro.");
            }
        }
    };

    const processedMedicamentos = useMemo(() => {
        return medicamentos
            .filter(m => 
                m.nombre.toLowerCase().includes(searchTerm.toLowerCase()) || 
                m.codigo.toLowerCase().includes(searchTerm.toLowerCase())
            )
            .sort((a, b) => {
                const statusA = getStockStatus(a.stock, a.umbral, a.fecha_expiracion);
                const statusB = getStockStatus(b.stock, b.umbral, b.fecha_expiracion);
                return statusA.sortOrder - statusB.sortOrder;
            });
    }, [medicamentos, searchTerm]);

    // Métricas calculadas dinámicamente
    const metrics = useMemo(() => {
        const today = new Date();
        return {
            total: medicamentos.length,
            criticos: medicamentos.filter(m => m.stock < m.umbral && m.stock > 0).length,
            vencidos: medicamentos.filter(m => new Date(m.fecha_expiracion) < today).length,
            sinStock: medicamentos.filter(m => m.stock <= 0).length
        };
    }, [medicamentos]);

    return (
        <div className="p-4 md:p-8 bg-gray-50 min-h-screen font-sans">
            <div className="max-w-7xl mx-auto">
                <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 flex items-center gap-3 tracking-tight">
                            <Package size={40} className="text-indigo-600" /> Inventario MédicCletch
                        </h1>
                        <p className="text-slate-500 font-medium">Control de stock y caducidad en tiempo real</p>
                    </div>
                    <button onClick={() => { setEditingMed(null); setIsModalOpen(true); }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 shadow-xl shadow-indigo-200 transition-all hover:-translate-y-1 active:scale-95">
                        <Plus size={22}/> Registrar Medicamento
                    </button>
                </header>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
                    <MetricCard title="Items Totales" value={metrics.total} color="indigo" icon={Package} />
                    <MetricCard title="Stock Crítico" value={metrics.criticos} color="orange" icon={AlertTriangle} />
                    <MetricCard title="Vencidos" value={metrics.vencidos} color="red" icon={Calendar} />
                    <MetricCard title="Agotados" value={metrics.sinStock} color="slate" icon={Warehouse} />
                </div>

                <div className="relative mb-8 shadow-sm">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={22} />
                    <input 
                        type="text" 
                        placeholder="Buscar por nombre genérico, comercial o SKU..." 
                        className="w-full pl-14 pr-6 py-4 rounded-2xl border-none focus:ring-2 focus:ring-indigo-500 bg-white text-lg transition-all"
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-100">
                    {loading ? (
                        <div className="p-20 text-center text-slate-400 font-bold">Cargando inventario...</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50 text-slate-400 text-[11px] uppercase tracking-widest font-black border-b border-slate-100">
                                        <th className="p-6">Información del Medicamento</th>
                                        <th className="p-6">Existencias</th>
                                        <th className="p-6">Vencimiento</th>
                                        <th className="p-6">Estado Almacén</th>
                                        <th className="p-6 text-right">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {processedMedicamentos.map(med => {
                                        const status = getStockStatus(med.stock, med.umbral, med.fecha_expiracion);
                                        return (
                                            <tr key={med.id} className="hover:bg-indigo-50/30 transition-colors group">
                                                <td className="p-6">
                                                    <div className="font-bold text-slate-800 text-lg group-hover:text-indigo-600 transition-colors">{med.nombre}</div>
                                                    <div className="text-sm font-medium text-slate-400 flex items-center gap-2">
                                                        <span className="bg-slate-100 px-2 py-0.5 rounded text-[10px]">{med.codigo}</span>
                                                        <span>•</span>
                                                        <span className="flex items-center gap-1"><Warehouse size={12}/> {med.ubicacion || 'Sin asignar'}</span>
                                                    </div>
                                                </td>
                                                <td className="p-6">
                                                    <div className={`text-lg font-black ${med.stock < med.umbral ? 'text-orange-600' : 'text-slate-700'}`}>
                                                        {med.stock} <span className="text-sm font-normal text-slate-400">{med.unidad}</span>
                                                    </div>
                                                    <div className="text-[10px] text-slate-400 uppercase font-bold">Mín: {med.umbral}</div>
                                                </td>
                                                <td className="p-6 text-sm font-bold text-slate-600">
                                                    <div className="flex items-center gap-2">
                                                        <Calendar size={14} className="text-slate-300"/>
                                                        {med.fecha_expiracion}
                                                    </div>
                                                </td>
                                                <td className="p-6">
                                                    <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-black tracking-wide border shadow-sm ${status.color}`}>
                                                        {status.icon} {status.label}
                                                    </span>
                                                </td>
                                                <td className="p-6 text-right">
                                                    <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button onClick={() => { setEditingMed(med); setIsModalOpen(true); }} className="p-3 text-indigo-600 hover:bg-indigo-100 rounded-xl transition-all"><Pencil size={20}/></button>
                                                        <button onClick={() => handleDelete(med.id)} className="p-3 text-red-600 hover:bg-red-100 rounded-xl transition-all"><Trash2 size={20}/></button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {isModalOpen && (
                <MedicamentoModal 
                    medicamento={editingMed} 
                    onClose={() => setIsModalOpen(false)} 
                    onSave={handleSave} 
                />
            )}
        </div>
    );
};

const MetricCard = ({ title, value, color, icon: Icon }) => {
    const colors = {
        indigo: 'border-indigo-500 text-indigo-600 bg-indigo-50',
        orange: 'border-orange-500 text-orange-600 bg-orange-50',
        red: 'border-red-500 text-red-600 bg-red-50',
        slate: 'border-slate-500 text-slate-600 bg-slate-50'
    };
    return (
        <div className={`bg-white p-6 rounded-[2rem] shadow-sm border-b-4 ${colors[color]} transition-transform hover:-translate-y-1`}>
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">{title}</p>
                    <p className="text-3xl font-black text-slate-800">{value}</p>
                </div>
                <div className={`p-3 rounded-2xl ${colors[color].split(' ')[2]} bg-opacity-50`}>
                    <Icon size={24} />
                </div>
            </div>
        </div>
    );
};

const MedicamentoModal = ({ medicamento, onClose, onSave }) => {
    const [form, setForm] = useState(medicamento || {
        nombre: '', codigo: '', stock: 0, unidad: 'Tabletas', umbral: 10, proveedor: '', fecha_expiracion: '', ubicacion: ''
    });

    const handleSubmit = (e) => { e.preventDefault(); onSave(form); };

    return (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center z-50 p-4">
            <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] p-10 w-full max-w-2xl shadow-2xl animate-in fade-in zoom-in duration-200">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-3xl font-black text-slate-800">{medicamento ? 'Actualizar' : 'Nuevo'} Fármaco</h2>
                    <button type="button" onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={24}/></button>
                </div>
                
                <div className="grid grid-cols-2 gap-5">
                    <div className="col-span-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Nombre Comercial / Genérico</label>
                        <input className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 font-bold" value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} required />
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Código SKU / Lote</label>
                        <input className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 font-bold" value={form.codigo} onChange={e => setForm({...form, codigo: e.target.value})} required />
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Unidad</label>
                        <select className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 font-bold" value={form.unidad} onChange={e => setForm({...form, unidad: e.target.value})}>
                            <option value="Tabletas">Tabletas</option>
                            <option value="Cápsulas">Cápsulas</option>
                            <option value="Jarabe">Jarabe</option>
                            <option value="Inyectable">Inyectable</option>
                            <option value="Viales">Viales</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Existencia Actual</label>
                        <input type="number" className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 font-bold" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} required />
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Stock de Seguridad (Mín)</label>
                        <input type="number" className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 font-bold" value={form.umbral} onChange={e => setForm({...form, umbral: e.target.value})} required />
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Fecha de Caducidad</label>
                        <input type="date" className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 font-bold" value={form.fecha_expiracion} onChange={e => setForm({...form, fecha_expiracion: e.target.value})} required />
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Ubicación Estante</label>
                        <input className="w-full p-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 font-bold" placeholder="Ej: A-12" value={form.ubicacion} onChange={e => setForm({...form, ubicacion: e.target.value})} />
                    </div>
                </div>

                <div className="flex gap-4 mt-10">
                    <button type="button" onClick={onClose} className="flex-1 py-4 text-slate-400 font-bold hover:bg-slate-50 rounded-2xl transition-colors">Cancelar</button>
                    <button type="submit" className="flex-1 bg-indigo-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all">
                        {medicamento ? 'Actualizar Registro' : 'Confirmar Ingreso'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default Medicamentos;