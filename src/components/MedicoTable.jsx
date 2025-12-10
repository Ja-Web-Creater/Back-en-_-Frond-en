import React from 'react';
import api from '../api/axios';

export default function MedicoTable({ medicos, loading, onEdit, onDataChange }) {

    // Función para manejar la eliminación de un médico
    const handleDelete = async (medicoId) => {
        // Utilizamos una función de confirmación nativa. 
        if (!window.confirm(`¿Estás seguro de que quieres eliminar al Médico con ID ${medicoId}? Esta acción es irreversible y eliminará su cuenta de usuario.`)) {
            return;
        }

        try {
            // Envía la solicitud DELETE a la API protegida
            await api.delete(`/medicos/${medicoId}`);
            alert('Médico y cuenta de usuario eliminados con éxito.');
            
            // Llama a la función de recarga de datos para actualizar la tabla (pasada desde Dashboard.jsx)
            onDataChange(); 
        } catch (error) {
            console.error('Error al eliminar el médico:', error);
            const errorMessage = error.response?.data?.message || 'Error desconocido al intentar eliminar.';
            alert(`Error de eliminación: ${errorMessage}`);
        }
    };

    if (loading) return <div className="p-4 text-center text-gray-500">Cargando médicos...</div>;

    return (
        <div className="bg-white shadow-xl rounded-xl overflow-hidden p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Gestión de Médicos ({medicos.length})</h2>

            {medicos.length === 0 ? (
                <div className="text-center p-8 bg-gray-50 rounded-lg border border-dashed">
                    <p className="text-lg text-gray-500">No hay médicos registrados.</p>
                    <p className="text-sm text-gray-400 mt-1">Usa el botón "+ Agregar Nuevo Médico" para comenzar.</p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Especialidad</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Consultorio ID</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {medicos.map((medico) => (
                                <tr key={medico.id} className="hover:bg-gray-50 transition duration-150">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{medico.id}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{medico.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{medico.specialty}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{medico.consultorio_id || 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button
                                            onClick={() => onEdit(medico)}
                                            className="text-indigo-600 hover:text-indigo-900 mr-4 transition duration-150"
                                        >
                                            Editar
                                        </button>
                                        <button
                                            onClick={() => handleDelete(medico.id)}
                                            className="text-red-600 hover:text-red-900 transition duration-150"
                                        >
                                            Eliminar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}