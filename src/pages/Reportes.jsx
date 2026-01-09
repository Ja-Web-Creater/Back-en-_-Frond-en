import React, { useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:8000/api';
const DATA_CHANGE_EVENT = 'data-changed';

// =========================================================================
// COMPONENTE PRINCIPAL
// =========================================================================
export default function ReportesDashboard() {
    const [data, setData] = useState({ medicos: [], pacientes: [], citas: [], laboratorios: [] });
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        try {
            const fetchSafe = (url) => axios.get(url).then(r => r.data).catch(() => []);
            const [medicos, pacientes, citas, laboratorios] = await Promise.all([
                fetchSafe(`${API_BASE}/medicos`),
                fetchSafe(`${API_BASE}/pacientes`),
                fetchSafe(`${API_BASE}/citas`),
                fetchSafe(`${API_BASE}/laboratorios`)
            ]);
            setData({ medicos, pacientes, citas, laboratorios });
        } catch (e) {
            console.error("Error en dashboard", e);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
        window.addEventListener(DATA_CHANGE_EVENT, fetchData);
        return () => window.removeEventListener(DATA_CHANGE_EVENT, fetchData);
    }, [fetchData]);

    const stats = useMemo(() => {
        const counts = data.citas.reduce((acc, c) => {
            const med = c.medico || 'No asignado';
            acc[med] = (acc[med] || 0) + 1;
            return acc;
        }, {});

        const ranking = Object.entries(counts)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value);

        const hoy = new Date().toISOString().split('T')[0];
        const activas = data.citas.filter(c => c.fecha >= hoy).length;

        return {
            pacientes: data.pacientes.length,
            citasTotal: data.citas.length,
            citasPendientes: activas,
            medicoTop: ranking[0] || { name: 'Sin datos', value: 0 },
            ranking,
            eficiencia: data.pacientes.length > 0 
                ? Math.round((data.laboratorios.length / data.pacientes.length) * 100) 
                : 0
        };
    }, [data]);

    if (loading) return (
        <div className="flex items-center justify-center min-h-screen bg-white">
            <div className="animate-bounce bg-indigo-600 p-2 w-10 h-10 rounded-full"></div>
            <span className="ml-4 font-bold text-slate-700 uppercase tracking-widest">Generando Informe...</span>
        </div>
    );

    return (
        <div className="report-container relative min-h-screen bg-slate-50 font-sans antialiased">
            
            {/* INYECCIÓN DE ESTILOS CSS PARA REPARAR EL PDF */}
            <style>{`
                /* 1. Reset de márgenes y ocultación de elementos externos */
                @media print {
                    /* Ocultar TODO el layout externo (Navbar, Sidebar, etc) */
                    body * { visibility: hidden; }
                    
                    /* Mostrar solo el contenedor de reportes */
                    .report-container, .report-container * { visibility: visible; }
                    
                    /* Posicionar el reporte al inicio de la página */
                    .report-container {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100% !important;
                        margin: 0 !important;
                        padding: 1cm !important;
                        background: white !important;
                    }

                    /* Ocultar botones e interactivos en el PDF */
                    .no-print { display: none !important; }

                    /* Ajustes de Color para que el PDF no salga pálido */
                    .bg-indigo-600 { background-color: #4f46e5 !important; -webkit-print-color-adjust: exact; }
                    .text-indigo-600 { color: #4f46e5 !important; }
                    .card-shadow { box-shadow: none !important; border: 1px solid #edf2f7 !important; }
                    
                    @page { size: auto; margin: 0mm; }
                }

                /* Estilos Web */
                .glass-card {
                    background: rgba(255, 255, 255, 0.8);
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(255, 255, 255, 0.3);
                }
            `}</style>

            <div className="p-6 md:p-10 max-w-6xl mx-auto">
                {/* HEADER PROFESIONAL */}
                <header className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="h-2 w-12 bg-indigo-600 rounded-full"></span>
                            <span className="text-indigo-600 font-black tracking-tighter uppercase">Inteligencia de Datos</span>
                        </div>
                        <h1 className="text-5xl font-black text-slate-900 leading-none tracking-tight">Analytics <br/>Clínico</h1>
                        <p className="text-slate-500 mt-4 font-medium">MediCletch Solutions • Enero 2026</p>
                    </div>
                    
                    <div className="no-print">
                        <button 
                            onClick={() => window.print()}
                            className="group bg-slate-900 text-white px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-3 hover:bg-indigo-600 transition-all active:scale-95 font-bold"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2m-2 4H8v-4h8v4Z"/></svg>
                            Generar Reporte Oficial
                        </button>
                    </div>
                </header>

                {/* KPI GRID */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    <KPI title="Pacientes" value={stats.pacientes} icon="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" color="bg-blue-600" />
                    <KPI title="Consultas" value={stats.citasTotal} icon="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2z" color="bg-indigo-600" />
                    <KPI title="Hoy" value={stats.citasPendientes} icon="M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" color="bg-amber-500" />
                    <KPI title="Laboratorios" value={`${stats.eficiencia}%`} icon="M4.5 16.5c-1.5 1.26-2 3.33-1 4.5s3.24 0 4.5-1l12-12c1.26-1.5 0-3.33-1-4.5s-3.33-1-4.5 1l-10 12z" color="bg-rose-600" />
                </div>

                {/* MAIN CHARTS SECTION */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    
                    {/* RANKING TABLE */}
                    <div className="lg:col-span-2 bg-white rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/50 border border-slate-100 card-shadow">
                        <h3 className="text-2xl font-black text-slate-800 mb-8 flex items-center gap-3">
                            <span className="w-2 h-8 bg-indigo-600 rounded-full"></span>
                            Rendimiento por Médico
                        </h3>
                        <div className="space-y-8">
                            {stats.ranking.slice(0, 5).map((med, i) => (
                                <div key={i} className="relative">
                                    <div className="flex justify-between items-end mb-2">
                                        <span className="font-extrabold text-slate-700 tracking-tight">{med.name}</span>
                                        <span className="text-indigo-600 font-black text-lg">{med.value} <small className="text-[10px] uppercase text-slate-400">citas</small></span>
                                    </div>
                                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                                        <div 
                                            className="h-full bg-gradient-to-r from-indigo-500 to-indigo-700 rounded-full transition-all duration-1000"
                                            style={{ width: `${(med.value / stats.citasTotal) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* INSIGHT CARD */}
                    <div className="flex flex-col gap-6">
                        <div className="bg-gradient-to-br from-indigo-600 to-violet-800 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-indigo-300 relative overflow-hidden card-shadow">
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <svg width="120" height="120" viewBox="0 0 24 24" fill="white"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
                            </div>
                            <p className="text-indigo-100 font-bold uppercase text-xs tracking-[0.2em] mb-6">Analista Destacado</p>
                            <h4 className="text-3xl font-black mb-2">{stats.medicoTop.name}</h4>
                            <p className="text-indigo-100/80 leading-relaxed text-sm">
                                Este especialista ha gestionado el mayor volumen operativo este mes, con un impacto directo del <span className="text-white font-bold">{Math.round((stats.medicoTop.value/stats.citasTotal)*100) || 0}%</span> en la clínica.
                            </p>
                            <div className="mt-8 pt-6 border-t border-white/10 flex justify-between items-center">
                                <span className="text-2xl font-black">{stats.medicoTop.value}</span>
                                <span className="text-xs bg-white/20 px-3 py-1 rounded-full font-bold uppercase">Meta Superada</span>
                            </div>
                        </div>

                        {/* MINI DOC INFO */}
                        <div className="bg-white border-2 border-dashed border-slate-200 rounded-[2rem] p-6 text-center">
                            <p className="text-slate-400 text-xs font-bold uppercase mb-1 tracking-widest">Próxima Revisión</p>
                            <p className="text-slate-800 font-black">Febrero 01, 2026</p>
                        </div>
                    </div>
                </div>

                <footer className="hidden print:block mt-20 border-t-2 border-slate-100 pt-8 text-center">
                    <p className="text-slate-900 font-black text-sm uppercase tracking-widest">MediCletch Laboratory Systems</p>
                    <p className="text-slate-400 text-[10px] mt-1 italic">Este documento es una representación digital de la actividad clínica y tiene validez administrativa interna.</p>
                </footer>
            </div>
        </div>
    );
}

// Subcomponente de Tarjeta KPI
function KPI({ title, value, icon, color }) {
    return (
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 flex items-center gap-5 hover:translate-y-[-5px] transition-all card-shadow">
            <div className={`${color} p-4 rounded-2xl text-white shadow-lg shadow-current/20`}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d={icon}/></svg>
            </div>
            <div>
                <p className="text-slate-400 text-xs font-black uppercase tracking-widest">{title}</p>
                <h3 className="text-2xl font-black text-slate-800">{value}</h3>
            </div>
        </div>
    );
}