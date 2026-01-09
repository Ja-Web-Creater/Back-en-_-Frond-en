import React, { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:8000/api/laboratorios';

const initialLabState = {
    paciente: '', 
    examen: '', 
    fecha_resultado: new Date().toISOString().substring(0, 10), 
    hallazgos: ''
};

// =================================================================
// ICONOS
// =================================================================
const PlusCircle = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/></svg>;
const Search = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>;
const Pencil = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>;
const Trash2 = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6"/></svg>;
const Printer = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 18H4c-1.1 0-2-.9-2-2V9c0-1.1.9-2 2-2h16c1.1 0 2 .9 2 2v7c0 1.1-.9 2-2 2h-2M18 14H6V4h12v10ZM14 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/></svg>;

// =================================================================
// 1. REPORTE IMPRIMIBLE (Diseño Profesional)
// =================================================================
const PrintableReport = ({ labResult }) => {
    if (!labResult) return null;
    return (
        <div className="print-container">
            <div className="print-header">
                <div className="header-content">
                    <h1 className="hospital-name">LABORATORIO CLÍNICO MEDICLECH</h1>
                    <p className="hospital-subtitle">Excelencia en Diagnóstico y Salud</p>
                    <p className="hospital-info">Cédula Profesional: 12345678 | Registro SSA: 98765</p>
                </div>
                <div className="folio-box">
                    <span className="label">FOLIO:</span>
                    <span className="value">{String(labResult.id).padStart(5, '0')}</span>
                </div>
            </div>

            <div className="patient-banner">
                <div className="info-grid">
                    <p><strong>PACIENTE:</strong> <span className="uppercase">{labResult.paciente}</span></p>
                    <p><strong>FECHA:</strong> {labResult.fecha_resultado}</p>
                    <p className="full-width"><strong>ESTUDIO REALIZADO:</strong> {labResult.examen}</p>
                </div>
            </div>

            <div className="results-section">
                <h3 className="section-title">RESULTADOS Y HALLAZGOS</h3>
                <div className="hallazgos-text">{labResult.hallazgos}</div>
            </div>

            <div className="signature-area">
                <div className="signature-box">
                    <div className="line"></div>
                    <p className="name">Dr. Responsable de Laboratorio</p>
                    <p className="footer-small">Firma y Sello Digital</p>
                </div>
            </div>
            
            <div className="print-footer">
                Este documento es un reporte oficial. Los resultados deben ser interpretados por un médico.
            </div>
        </div>
    );
};

// =================================================================
// 2. COMPONENTE PRINCIPAL
// =================================================================
const App = () => {
    const [laboratorios, setLaboratorios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentLaboratorio, setCurrentLaboratorio] = useState(initialLabState);
    const [currentLaboratorioToPrint, setCurrentLaboratorioToPrint] = useState(null);

    const fetchLaboratorios = useCallback(async () => {
        try {
            setLoading(true);
            const response = await axios.get(API_URL);
            setLaboratorios(response.data);
        } catch (error) {
            console.error("Error al cargar datos");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchLaboratorios(); }, [fetchLaboratorios]);

    const handlePrint = (lab) => {
        setCurrentLaboratorioToPrint(lab);
        setTimeout(() => {
            window.print();
            setCurrentLaboratorioToPrint(null);
        }, 500);
    };

    const handleDelete = async (id, nombre) => {
        if (window.confirm(`¿Está seguro de eliminar el registro de ${nombre}?`)) {
            try {
                await axios.delete(`${API_URL}/${id}`);
                fetchLaboratorios();
            } catch (error) {
                alert("Error al eliminar el registro");
            }
        }
    };

    const filteredLabs = useMemo(() => {
        return laboratorios.filter(lab => 
            lab.paciente.toLowerCase().includes(searchQuery.toLowerCase()) ||
            lab.examen.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [laboratorios, searchQuery]);

    return (
        <div className="main-wrapper">
            <style>{`
                .main-wrapper { padding: 2rem; max-width: 1200px; margin: auto; font-family: sans-serif; }
                .table-card { background: white; border-radius: 12px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); overflow: hidden; }
                table { width: 100%; border-collapse: collapse; }
                th { background: #f8fafc; padding: 1rem; text-align: left; color: #475569; font-size: 0.875rem; }
                td { padding: 1rem; border-top: 1px solid #e2e8f0; }

                @media screen { #print-section { display: none; } }

                @media print {
                    body * { visibility: hidden; }
                    #print-section, #print-section * { visibility: visible; }
                    #print-section { position: absolute; left: 0; top: 0; width: 100%; display: block !important; }
                    @page { margin: 1cm; size: portrait; }
                }

                .print-container { padding: 20px; color: black; line-height: 1.5; background: white; }
                .print-header { display: flex; justify-content: space-between; border-bottom: 3px solid #1e3a8a; padding-bottom: 15px; margin-bottom: 25px; }
                .hospital-name { color: #1e3a8a; font-size: 24px; font-weight: 800; margin: 0; }
                .hospital-subtitle { font-size: 14px; color: #444; margin: 2px 0; }
                .hospital-info { font-size: 10px; color: #666; }
                .folio-box { text-align: right; border: 1px solid #ddd; padding: 10px; border-radius: 4px; }
                .folio-box .label { display: block; font-size: 10px; color: #777; }
                .folio-box .value { font-family: monospace; font-size: 18px; font-weight: bold; color: #dc2626; }
                .patient-banner { background: #f1f5f9; padding: 15px; border-radius: 8px; margin-bottom: 30px; }
                .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 14px; }
                .full-width { grid-column: span 2; border-top: 1px solid #cbd5e1; padding-top: 5px; }
                .uppercase { text-transform: uppercase; font-weight: bold; }
                .results-section { min-height: 400px; }
                .section-title { border-left: 5px solid #1e3a8a; padding-left: 10px; font-size: 18px; margin-bottom: 15px; }
                .hallazgos-text { white-space: pre-wrap; font-size: 15px; text-align: justify; }
                .signature-area { margin-top: 50px; display: flex; justify-content: center; }
                .signature-box { text-align: center; width: 250px; }
                .line { border-top: 1px solid black; margin-bottom: 5px; }
                .print-footer { position: fixed; bottom: 0; width: 100%; text-align: center; font-size: 10px; color: #999; border-top: 1px solid #eee; padding-top: 5px; }
            `}</style>

            <div id="ui-wrapper">
                <header style={{ display: 'flex', justifySelf: 'space-between', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <h1 style={{ color: '#1e3a8a', fontSize: '1.8rem' }}>Gestión de Laboratorios</h1>
                    <button 
                        onClick={() => { setIsEditing(false); setCurrentLaboratorio(initialLabState); setIsModalOpen(true); }}
                        style={{ background: '#059669', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                        <PlusCircle /> Nuevo Registro
                    </button>
                </header>

                <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
                    <input 
                        type="text" 
                        placeholder="Buscar paciente o estudio..." 
                        style={{ width: '100%', padding: '12px 40px', borderRadius: '10px', border: '1px solid #cbd5e1' }}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <div style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }}><Search /></div>
                </div>

                <div className="table-card">
                    <table>
                        <thead>
                            <tr>
                                <th>PACIENTE</th>
                                <th>EXAMEN</th>
                                <th>FECHA</th>
                                <th style={{ textAlign: 'right' }}>ACCIONES</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredLabs.map(lab => (
                                <tr key={lab.id}>
                                    <td style={{ fontWeight: 'bold' }}>{lab.paciente}</td>
                                    <td>{lab.examen}</td>
                                    <td style={{ color: '#64748b' }}>{lab.fecha_resultado}</td>
                                    <td style={{ textAlign: 'right' }}>
                                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                            <button title="Imprimir" onClick={() => handlePrint(lab)} style={{ background: 'none', border: 'none', color: '#059669', cursor: 'pointer' }}><Printer /></button>
                                            <button title="Editar" onClick={() => { setIsEditing(true); setCurrentLaboratorio(lab); setIsModalOpen(true); }} style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer' }}><Pencil /></button>
                                            <button title="Eliminar" onClick={() => handleDelete(lab.id, lab.paciente)} style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer' }}><Trash2 /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div id="print-section">
                {currentLaboratorioToPrint && <PrintableReport labResult={currentLaboratorioToPrint} />}
            </div>

            {isModalOpen && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
                    <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', width: '90%', maxWidth: '600px' }}>
                        <h2 style={{ marginBottom: '1.5rem' }}>{isEditing ? 'Editar' : 'Nuevo'} Resultado</h2>
                        <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Paciente</label>
                        <input style={{ width: '100%', marginBottom: '1rem', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }} value={currentLaboratorio.paciente} onChange={(e) => setCurrentLaboratorio({...currentLaboratorio, paciente: e.target.value})} />
                        
                        <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Examen</label>
                        <input style={{ width: '100%', marginBottom: '1rem', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }} value={currentLaboratorio.examen} onChange={(e) => setCurrentLaboratorio({...currentLaboratorio, examen: e.target.value})} />
                        
                        <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Hallazgos</label>
                        <textarea style={{ width: '100%', marginBottom: '1rem', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }} rows="5" value={currentLaboratorio.hallazgos} onChange={(e) => setCurrentLaboratorio({...currentLaboratorio, hallazgos: e.target.value})} />
                        
                        <div style={{ textAlign: 'right' }}>
                            <button onClick={() => setIsModalOpen(false)} style={{ padding: '8px 16px', background: '#e2e8f0', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Cancelar</button>
                            <button onClick={async () => {
                                if(isEditing) await axios.put(`${API_URL}/${currentLaboratorio.id}`, currentLaboratorio);
                                else await axios.post(API_URL, currentLaboratorio);
                                fetchLaboratorios();
                                setIsModalOpen(false);
                            }} style={{ marginLeft: '10px', background: '#2563eb', color: 'white', padding: '8px 16px', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Guardar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default App;