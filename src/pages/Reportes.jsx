import React, { useState, useEffect } from 'react';

// Claves de localStorage que vamos a leer
const STORAGE_KEYS = {
    medicos: 'adminMedicosData',
    pacientes: 'adminPacientesData',
    citas: 'adminCitasData',
    recetas: 'adminRecetasData',
    laboratorios: 'adminLaboratoriosData',
};

// Función para obtener los datos de localStorage de forma segura
const loadData = (key) => {
    try {
        const storedData = localStorage.getItem(key);
        return storedData ? JSON.parse(storedData) : [];
    } catch (error) {
        console.error(`Error cargando datos de ${key}:`, error);
        return [];
    }
};

// Componente principal de Reportes
export default function ReportesView() {
    // Estado para almacenar todos los datos consolidados
    const [data, setData] = useState({
        medicos: [],
        pacientes: [],
        citas: [],
        recetas: [],
        laboratorios: [],
    });

    // Cargar todos los datos al iniciar el componente
    useEffect(() => {
        const loadedData = {
            medicos: loadData(STORAGE_KEYS.medicos),
            pacientes: loadData(STORAGE_KEYS.pacientes),
            citas: loadData(STORAGE_KEYS.citas),
            recetas: loadData(STORAGE_KEYS.recetas),
            laboratorios: loadData(STORAGE_KEYS.laboratorios),
        };
        setData(loadedData);
    }, []); // Solo se ejecuta una vez al montar

    // --- Funciones de Cálculo de Métricas ---

    // 1. Calcular número de citas por médico (para el gráfico)
    const getCitasPorMedico = () => {
        const counts = data.citas.reduce((acc, cita) => {
            const medico = cita.medico || 'Sin Asignar';
            acc[medico] = (acc[medico] || 0) + 1;
            return acc;
        }, {});
        // Convertir el objeto en un array de formato { name, value }
        return Object.keys(counts).map(medico => ({
            name: medico,
            value: counts[medico],
        }));
    };
    
    const citasPorMedico = getCitasPorMedico();

    // 2. Calcular estadísticas de Citas
    const totalCitas = data.citas.length;
    const citasPendientes = data.citas.filter(c => new Date(c.fecha) >= new Date()).length;
    
    // Asumimos que una cita "Cumplida" es la que tiene fecha pasada
    const citasCumplidas = totalCitas - citasPendientes; 
    
    // 3. Obtener el médico con más citas (para destacar)
    const medicoMasOcupado = citasPorMedico.reduce((max, current) => (
        current.value > max.value ? current : max
    ), { name: 'N/A', value: 0 });


    // --- Componente de Tarjeta de Métrica (Reutilizable) ---
    const MetricCard = ({ title, value, color, icon }) => (
        <div className={`bg-white rounded-xl shadow-lg p-6 flex items-center justify-between border-b-4 ${color}`}>
            <div>
                <p className="text-sm font-medium text-gray-500 uppercase">{title}</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
            </div>
            <div className="text-4xl text-opacity-80" style={{ color: color.split('-')[1] || 'gray' }}>
                {icon}
            </div>
        </div>
    );

    // --- Componente Gráfico Sencillo (Simulación de barras usando Tailwind) ---
    const BarChart = ({ data, title }) => (
        <div className="bg-white p-6 rounded-xl shadow-lg">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">{title}</h3>
            <div className="space-y-4">
                {data.map((item, index) => {
                    // Calcular porcentaje relativo al valor máximo
                    const maxValue = Math.max(...data.map(d => d.value));
                    const widthPercent = (item.value / maxValue) * 100;
                    
                    return (
                        <div key={index} className="flex items-center">
                            <span className="w-40 text-sm text-gray-600 truncate">{item.name}:</span>
                            <div className="flex-1 ml-4 bg-gray-200 rounded-full h-6 relative">
                                <div 
                                    className="h-full bg-indigo-500 rounded-full flex items-center justify-end pr-2 text-white font-bold text-xs transition-all duration-500" 
                                    style={{ width: `${widthPercent}%` }}
                                >
                                    {item.value}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Reportes y Estadísticas de la Clínica</h1>

            {/* Sección de Métricas Clave */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <MetricCard 
                    title="Total Médicos" 
                    value={data.medicos.length} 
                    color="border-blue-500"
                    icon="👨‍⚕️"
                />
                <MetricCard 
                    title="Total Pacientes" 
                    value={data.pacientes.length} 
                    color="border-green-500"
                    icon="🧍"
                />
                <MetricCard 
                    title="Citas Programadas" 
                    value={totalCitas} 
                    color="border-indigo-500"
                    icon="📅"
                />
                <MetricCard 
                    title="Resultados Laboratorio" 
                    value={data.laboratorios.length} 
                    color="border-red-500"
                    icon="🔬"
                />
            </div>
            
            {/* Sección de Citas y Desempeño */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                
                {/* 1. Gráfico de Citas por Médico */}
                <div className="lg:col-span-2">
                    <BarChart 
                        title="Distribución de Citas por Médico"
                        data={citasPorMedico}
                    />
                </div>

                {/* 2. Resumen de Citas y Médico Ocupado */}
                <div className="bg-white p-6 rounded-xl shadow-lg flex flex-col justify-between">
                    <div>
                        <h3 className="text-xl font-semibold text-gray-800 mb-4">Resumen de Citas</h3>
                        <div className="space-y-3">
                            <p className="flex justify-between text-gray-700">
                                <span>Citas Cumplidas (Pasadas):</span>
                                <span className="font-bold text-green-600">{citasCumplidas}</span>
                            </p>
                            <p className="flex justify-between text-gray-700">
                                <span>Citas Pendientes (Futuras):</span>
                                <span className="font-bold text-yellow-600">{citasPendientes}</span>
                            </p>
                            <div className="pt-4 border-t mt-4">
                                <p className="text-md font-bold text-gray-800">Médico con más Citas:</p>
                                <p className="text-lg text-indigo-600 mt-1">
                                    {medicoMasOcupado.name} ({medicoMasOcupado.value})
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Sección de Listas de Inventario (Recetas y Laboratorio) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Lista de Recetas */}
                <div className="bg-white p-6 rounded-xl shadow-lg">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">Últimas Recetas Emitidas</h3>
                    <ul className="divide-y divide-gray-200">
                        {data.recetas.slice(0, 5).map((receta) => (
                            <li key={receta.id} className="py-3">
                                <p className="text-sm font-medium text-gray-900">
                                    {receta.paciente}
                                    <span className="text-xs text-gray-500 ml-2">({receta.fecha_emision})</span>
                                </p>
                                <p className="text-xs text-gray-600 truncate">
                                    Médico: {receta.medico}
                                </p>
                            </li>
                        ))}
                        {data.recetas.length === 0 && <p className="text-gray-500">No hay recetas registradas.</p>}
                    </ul>
                </div>

                {/* Lista de Laboratorios */}
                <div className="bg-white p-6 rounded-xl shadow-lg">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">Últimos Resultados de Laboratorio</h3>
                    <ul className="divide-y divide-gray-200">
                        {data.laboratorios.slice(0, 5).map((lab) => (
                            <li key={lab.id} className="py-3">
                                <p className="text-sm font-medium text-gray-900">
                                    {lab.examen}
                                    <span className="text-xs text-gray-500 ml-2">({lab.fecha_resultado})</span>
                                </p>
                                <p className="text-xs text-gray-600 truncate">
                                    Paciente: {lab.paciente}
                                </p>
                            </li>
                        ))}
                         {data.laboratorios.length === 0 && <p className="text-gray-500">No hay resultados de laboratorio registrados.</p>}
                    </ul>
                </div>
            </div>
            
            <p className="text-center text-sm text-gray-500 mt-8">
                *Los datos se leen directamente de la memoria local de su navegador (localStorage) y reflejan la información actual de los módulos de gestión.
            </p>
        </div>
    );
}