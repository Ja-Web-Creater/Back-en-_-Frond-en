import React from 'react';
import api from '../api/axios'; // Asumiendo que esta es tu instancia de Axios

/**
 * Componente de tabla para mostrar y gestionar consultorios.
 * @param {Object} props
 * @param {Array} props.consultorios - Lista de objetos consultorio.
 * @param {Function} props.onEdit - Función para abrir el modal de edición.
 * @param {Function} props.onDeleteSuccess - Función que se ejecuta al eliminar con éxito.
 */
export default function ConsultorioTable({ consultorios, onEdit, onDeleteSuccess }) {

    // Manejador de eliminación de consultorio
    const handleDelete = async (consultorioId, numero_consultorio) => {
        // En lugar de alert, usarías un modal o un mensaje personalizado aquí
        if (window.confirm(`¿Estás seguro de que quieres eliminar el Consultorio ${numero_consultorio}? Esta acción es irreversible.`)) {
            try {
                // Llama al endpoint DELETE
                await api.delete(`/consultorios/${consultorioId}`);
                alert('Consultorio eliminado con éxito.');
                onDeleteSuccess();
            } catch (error) {
                // Manejo de errores, especialmente el 409 (Conflicto) de Laravel
                const errorMessage = error.response?.data?.message || 'Error desconocido al eliminar el consultorio.';
                alert(errorMessage);
                console.error("Error al eliminar consultorio:", error);
            }
        }
    };

    return (
        <div className="mt-8 overflow-x-auto shadow-lg rounded-xl">
            <table className="min-w-full bg-white divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Número</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Piso</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descripción</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                    {consultorios.map((c) => (
                        <tr key={c.id} className="hover:bg-gray-100 transition duration-150">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{c.id}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{c.numero_consultorio}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{c.piso}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 truncate max-w-xs">{c.descripcion || 'N/A'}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <button
                                    onClick={() => onEdit(c)}
                                    className="text-indigo-600 hover:text-indigo-900 mr-3"
                                >
                                    Editar
                                </button>
                                <button
                                    onClick={() => handleDelete(c.id, c.numero_consultorio)}
                                    className="text-red-600 hover:text-red-900"
                                >
                                    Eliminar
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}