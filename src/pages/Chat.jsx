import React, { useState, useCallback, useEffect, useRef } from 'react';

// --- Constantes ---
const HOSPITAL_PHONE = '+52 55 1234 5678';
const WHATSAPP_NUMBER = '525512345678'; 
const LOCAL_STORAGE_KEY = 'medicalClethChatV2';

// =========================================================================
// COMPONENTES DE APOYO (UI)
// =========================================================================

const Avatar = () => (
    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 to-blue-500 flex items-center justify-center text-white shadow-lg flex-shrink-0">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
    </div>
);

// =========================================================================
// RESOLVER DE CONTENIDO (Lógica de Negocio)
// =========================================================================

const getInitialMenuJSX = () => (
  <div className="space-y-3">
    <p className="font-bold text-slate-900">Bienvenido a MediCletch. 👋</p>
    <p className="text-sm text-slate-600 leading-relaxed">Soy tu asistente virtual. Selecciona una opción para comenzar:</p>
    <div className="grid gap-2 pt-2">
      {[
        { id: '1', label: 'Agendar Cita', icon: '🗓️' },
        { id: '2', label: 'Chat con Doctor', icon: '💬' },
        { id: '3', label: 'Llamar a Emergencias', icon: '📞' }
      ].map(opt => (
        <div key={opt.id} className="flex items-center gap-3 p-3 bg-white/50 border border-slate-200 rounded-xl hover:border-indigo-400 transition-colors group">
          <span className="w-6 h-6 flex items-center justify-center bg-indigo-600 text-white rounded-md text-xs font-black">{opt.id}</span>
          <span className="text-sm font-semibold text-slate-700">{opt.icon} {opt.label}</span>
        </div>
      ))}
    </div>
  </div>
);

const resolveMessageContent = (key) => {
    const responses = {
        'initial_menu': getInitialMenuJSX(),
        'response_1': (
            <div className="space-y-2 animate-in fade-in slide-in-from-bottom-2">
                <div className="text-indigo-600 font-black flex items-center gap-2">
                    <span className="p-2 bg-indigo-100 rounded-lg text-lg">🗓️</span> SOLICITUD RECIBIDA
                </div>
                <p className="text-sm">He enviado tu solicitud al área de coordinación médica. Te contactaremos en menos de 15 minutos.</p>
                <div className="mt-4 pt-4 border-t border-slate-200">{getInitialMenuJSX()}</div>
            </div>
        ),
        'response_2': (
            <div className="space-y-2">
                <div className="text-emerald-600 font-black flex items-center gap-2">
                    <span className="p-2 bg-emerald-100 rounded-lg text-lg">💬</span> ENLACE DE WHATSAPP
                </div>
                <p className="text-sm">Redirigiendo a telemedicina segura...</p>
                <div className="mt-4 pt-4 border-t border-slate-200">{getInitialMenuJSX()}</div>
            </div>
        ),
        'response_3': (
            <div className="space-y-3">
                <div className="text-rose-600 font-black flex items-center gap-2">
                    <span className="p-2 bg-rose-100 rounded-lg text-lg">📞</span> LÍNEA DIRECTA
                </div>
                <p className="text-sm">Pulsa el botón de abajo para llamar al hospital de inmediato:</p>
                <a href={`tel:${HOSPITAL_PHONE}`} className="block w-full text-center bg-rose-600 text-white py-3 rounded-xl font-bold shadow-lg shadow-rose-200 active:scale-95 transition-transform">
                    Llamar al {HOSPITAL_PHONE}
                </a>
                <div className="mt-4 pt-4 border-t border-slate-200">{getInitialMenuJSX()}</div>
            </div>
        ),
        'unrecognized': (
            <div className="space-y-2">
                <p className="text-rose-500 font-bold">Opción no válida. ⚠️</p>
                <p className="text-xs text-slate-500 italic">Por favor, presiona 1, 2 o 3 en tu teclado.</p>
                <div className="mt-4 pt-4 border-t border-slate-200">{getInitialMenuJSX()}</div>
            </div>
        )
    };
    return responses[key] || key;
};

// =========================================================================
// COMPONENTE PRINCIPAL
// =========================================================================

export default function ChatMedical() {
    const [messages, setMessages] = useState(() => {
        const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
        return stored ? JSON.parse(stored) : [{ from: 'admin', text: 'initial_menu' }];
    });
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = useRef(null);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(messages));
    }, [messages]);

    const processAction = useCallback((val) => {
        const choice = val.trim();
        let key = 'unrecognized';
        
        if (choice === '1') key = 'response_1';
        if (choice === '2') {
            window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=Hola, necesito ayuda médica.`, '_blank');
            key = 'response_2';
        }
        if (choice === '3') key = 'response_3';

        setIsTyping(true);
        setTimeout(() => {
            setMessages(prev => [...prev, { from: 'admin', text: key }]);
            setIsTyping(false);
        }, 800);
    }, []);

    const handleSend = (e) => {
        e.preventDefault();
        if (!input.trim()) return;
        
        const userMsg = input;
        setMessages(prev => [...prev, { from: 'user', text: userMsg }]);
        setInput('');
        processAction(userMsg);
    };

    return (
        <div className="flex flex-col h-screen bg-slate-100 p-0 md:p-6 lg:p-12">
            
            {/* ESTILOS DE IMPRESIÓN Y UI */}
            <style>{`
                @media print {
                    .no-print { display: none !important; }
                    body { background: white; }
                    .chat-window { box-shadow: none !important; border: 1px solid #eee !important; height: auto !important; }
                    .bubble-user { background: #f1f5f9 !important; color: black !important; border: 1px solid #cbd5e1 !important; }
                }
                .bubble-admin { border-bottom-left-radius: 4px; }
                .bubble-user { border-bottom-right-radius: 4px; }
            `}</style>

            <div className="chat-window flex flex-col w-full max-w-4xl mx-auto h-full bg-white md:rounded-[2.5rem] shadow-2xl shadow-slate-300/50 overflow-hidden border border-slate-200">
                
                {/* HEADER */}
                <header className="px-8 py-6 bg-white border-b border-slate-100 flex items-center justify-between no-print">
                    <div className="flex items-center gap-4">
                        <Avatar />
                        <div>
                            <h2 className="font-black text-slate-800 tracking-tight">Asistente MediCletch</h2>
                            <div className="flex items-center gap-1.5">
                                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">En línea ahora</span>
                            </div>
                        </div>
                    </div>
                    <button 
                        onClick={() => { setMessages([{ from: 'admin', text: 'initial_menu' }]); localStorage.removeItem(LOCAL_STORAGE_KEY); }}
                        className="p-3 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-2xl transition-all"
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                    </button>
                </header>

                {/* AREA DE MENSAJES */}
                <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6 bg-slate-50/50">
                    {messages.map((msg, i) => (
                        <div key={i} className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'} items-end gap-3`}>
                            {msg.from === 'admin' && <Avatar />}
                            <div className={`max-w-[80%] px-5 py-4 shadow-sm transition-all animate-in zoom-in-95 duration-300
                                ${msg.from === 'user' 
                                    ? 'bg-indigo-600 text-white rounded-[1.5rem] bubble-user' 
                                    : 'bg-white text-slate-700 rounded-[1.5rem] bubble-admin border border-slate-200'}`}>
                                {resolveMessageContent(msg.text)}
                            </div>
                        </div>
                    ))}
                    {isTyping && (
                        <div className="flex items-center gap-2 p-4 bg-white w-16 rounded-full border border-slate-200 shadow-sm ml-12">
                            <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></span>
                            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                            <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                        </div>
                    )}
                    <div ref={scrollRef} />
                </div>

                {/* INPUT */}
                <form onSubmit={handleSend} className="p-6 bg-white border-t border-slate-100 flex items-center gap-4 no-print">
                    <input 
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value.slice(0, 1))}
                        placeholder="Presione 1, 2 o 3 para continuar..."
                        className="flex-1 bg-slate-100 border-none rounded-2xl px-6 py-4 font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all placeholder:text-slate-400 placeholder:font-medium"
                    />
                    <button 
                        disabled={!input}
                        className="bg-indigo-600 text-white p-4 rounded-2xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-30 disabled:grayscale transition-all active:scale-90"
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
                    </button>
                </form>
            </div>
        </div>
    );
}