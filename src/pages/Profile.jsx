import React, { useState, useEffect, useCallback, useRef } from 'react';

// --- CONFIGURACIÓN ---
const LOCAL_STORAGE_KEY = 'profileData_medical_v3';
const MAX_FILE_SIZE_BYTES = 500 * 1024; // 500 KB

// =========================================================================
// COMPONENTES DE APOYO (ICONOS Y UI)
// =========================================================================

const FieldIcon = ({ children }) => (
    <div className="pl-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {children}
        </svg>
    </div>
);

const InputField = ({ label, icon, ...props }) => (
    <div className="group">
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block transition-colors group-focus-within:text-indigo-600">
            {label}
        </label>
        <div className="flex items-center bg-slate-50 border border-slate-100 rounded-2xl focus-within:bg-white focus-within:border-indigo-200 focus-within:ring-4 focus-within:ring-indigo-50 transition-all overflow-hidden">
            <FieldIcon>{icon}</FieldIcon>
            <input 
                {...props}
                className="w-full py-4 px-4 bg-transparent outline-none text-slate-700 font-bold placeholder:text-slate-300 text-sm"
            />
        </div>
    </div>
);

// =========================================================================
// COMPONENTE PRINCIPAL: PROFILE
// =========================================================================

export default function Profile() {
    const [profile, setProfile] = useState({
        name: 'Dra. Mariana Torres',
        email: 'mariana@medisys.mx',
        specialty: 'Veterinaria General',
        photoUrl: 'https://images.unsplash.com/photo-1559839734-2b71f1536783?auto=format&fit=crop&q=80&w=300'
    });

    const [isSaving, setIsSaving] = useState(false);
    const [notification, setNotification] = useState(null);
    const fileInputRef = useRef(null);

    // Notificaciones automáticas
    const showNotif = useCallback((msg, type) => {
        setNotification({ msg, type });
        setTimeout(() => setNotification(null), 3000);
    }, []);

    // Carga inicial de datos persistentes
    useEffect(() => {
        const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (stored) {
            try {
                setProfile(JSON.parse(stored));
            } catch (e) {
                console.error("Error cargando perfil", e);
            }
        }
    }, []);

    // Manejo de carga de imagen (Base64)
    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > MAX_FILE_SIZE_BYTES) {
            showNotif(`Imagen muy pesada (Máx ${MAX_FILE_SIZE_BYTES / 1024}KB)`, "error");
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            setProfile(prev => ({ ...prev, photoUrl: reader.result }));
            showNotif("Imagen cargada temporalmente", "success");
        };
        reader.readAsDataURL(file);
    };

    // Guardado final
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        
        try {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(profile));
            showNotif("Perfil actualizado correctamente", "success");
        } catch (error) {
            showNotif("Error de almacenamiento local", "error");
        } finally {
            setTimeout(() => setIsSaving(false), 800);
        }
    };

    return (
        <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-4 md:p-10 font-sans antialiased">
            
            {/* TOAST NOTIFICATION */}
            {notification && (
                <div className={`fixed top-8 left-1/2 -translate-x-1/2 z-50 px-8 py-4 rounded-3xl shadow-2xl text-white font-bold animate-in fade-in slide-in-from-top-4 duration-300 flex items-center gap-3 ${notification.type === 'success' ? 'bg-emerald-500 shadow-emerald-200' : 'bg-rose-500 shadow-rose-200'}`}>
                    <span className="text-xl">{notification.type === 'success' ? '✓' : '✕'}</span>
                    {notification.msg}
                </div>
            )}

            <div className="w-full max-w-xl">
                {/* CARD CONTAINER */}
                <div className="bg-white rounded-[3.5rem] shadow-2xl shadow-slate-200 overflow-hidden border border-slate-100 transition-all hover:shadow-indigo-100">
                    
                    {/* BANNER DINÁMICO */}
                    <div className="h-40 bg-gradient-to-br from-indigo-700 via-indigo-600 to-blue-500 relative">
                        {/* DECORACIÓN ABSTRACTA */}
                        <div className="absolute top-0 right-0 p-8 opacity-20 text-white">
                            <svg width="120" height="120" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                        </div>

                        {/* FOTO DE PERFIL FLOTANTE */}
                        <div className="absolute -bottom-16 left-1/2 -translate-x-1/2">
                            <div className="relative group cursor-pointer" onClick={() => fileInputRef.current.click()}>
                                <img 
                                    src={profile.photoUrl} 
                                    alt="Foto de Perfil" 
                                    className="w-36 h-36 rounded-[3rem] object-cover border-[6px] border-white shadow-2xl group-hover:scale-105 group-hover:brightness-90 transition-all duration-500"
                                />
                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all pointer-events-none">
                                    <div className="bg-white/30 backdrop-blur-md p-3 rounded-2xl text-white">
                                        <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                                    </div>
                                </div>
                                <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                            </div>
                        </div>
                    </div>

                    {/* CONTENIDO DEL FORMULARIO */}
                    <div className="pt-24 px-8 md:px-14 pb-14">
                        <div className="text-center mb-12">
                            <h1 className="text-3xl font-black text-slate-800 tracking-tight leading-tight">{profile.name}</h1>
                            <div className="inline-flex items-center gap-2 mt-2 px-4 py-1.5 bg-indigo-50 rounded-full">
                                <span className="w-2 h-2 bg-indigo-600 rounded-full"></span>
                                <span className="text-indigo-700 font-black text-[10px] uppercase tracking-[0.2em]">{profile.specialty}</span>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <InputField 
                                label="Nombre del Especialista"
                                value={profile.name}
                                onChange={(e) => setProfile({...profile, name: e.target.value})}
                                placeholder="Ej. Dr. Juan Pérez"
                                icon={<><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>}
                            />

                            <InputField 
                                label="Correo Institucional"
                                type="email"
                                value={profile.email}
                                onChange={(e) => setProfile({...profile, email: e.target.value})}
                                placeholder="doctor@clinica.com"
                                icon={<><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.83 1.83 0 0 1-2.06 0L2 7"/></>}
                            />

                            <InputField 
                                label="Área Médica / Cargo"
                                value={profile.specialty}
                                onChange={(e) => setProfile({...profile, specialty: e.target.value})}
                                placeholder="Ej. Cirujano Cardiovascular"
                                icon={<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>}
                            />

                            {/* BOTÓN DE ACCIÓN */}
                            <button 
                                type="submit"
                                disabled={isSaving}
                                className="w-full bg-slate-900 text-white py-5 rounded-[2rem] font-black shadow-2xl shadow-slate-300 hover:bg-indigo-600 active:scale-95 transition-all flex items-center justify-center gap-4 mt-10 group"
                            >
                                {isSaving ? (
                                    <div className="w-6 h-6 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <>
                                        <svg className="group-hover:rotate-12 transition-transform" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="3"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/></svg>
                                        <span>GUARDAR CAMBIOS</span>
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="mt-12 pt-8 border-t border-slate-100 flex justify-between items-center opacity-40 grayscale group hover:grayscale-0 transition-all">
                             <span className="text-[10px] font-black tracking-widest text-slate-400">MEDICAL CLETH</span>
                             <div className="flex gap-4">
                                 <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
                                 <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                             </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}