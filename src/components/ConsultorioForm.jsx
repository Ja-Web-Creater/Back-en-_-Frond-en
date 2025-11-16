import React, { useState, useEffect } from 'react';
import api from '../api/axios'; // Asumiendo que esta es tu instancia de Axios

/**
 * Componente de Modal para Crear o Editar un Consultorio.
 * @param {Object} props
 * @param {boolean} props.isOpen - Si el modal está abierto.
 * @param {Function} props.onClose - Función para cerrar el modal.
 * @param {Object|null} props.consultorio - Objeto consultorio a editar (null para creación).
 * @param {Function} props.onSaveSuccess - Función que se ejecuta al guardar exitosamente.
 */
export default function ConsultorioForm({ isOpen, onClose, consultorio, onSaveSuccess }) {
    const initialFormData = {
        numero_consultorio: '',
        piso: '',
        descripcion: '',
    };

    const [formData, setFormData] = useState(initialFormData);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [isEditMode, setIsEditMode] = useState(false);

    // Efecto para cargar datos en modo edición
    useEffect(() => {
        if (consultorio) {
            setIsEditMode(true);
            setFormData({
                numero_consultorio: consultorio.numero_consultorio || '',
                piso: consultorio.piso || '',
                descripcion: consultorio.descripcion || '',
            });
            setMessage(`Editando Consultorio ID: ${consultorio.id}`);
        } else {
            setIsEditMode(false);
            setFormData(initialFormData);
            setMessage('Crear Nuevo Consultorio');
        }
    }, [consultorio]);


    // Manejador de cambio de inputs
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevData => ({
            ...prevData,
            [name]: value
        }));
    };

    // Manejador de envío del formulario
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(isEditMode ? 'Guardando cambios...' : 'Creando consultorio...');

        try {
            let response;
            if (isEditMode) {
                // RUTA DE EDICIÓN (UPDATE)
                response = await api.put(`/consultorios/${consultorio.id}`, formData);
                setMessage('Consultorio actualizado con éxito.');
            } else {
                // RUTA DE CREACIÓN (STORE)
                response = await api.post('/consultorios', formData);
                setMessage('Consultorio creado con éxito.');
            }

            // Éxito: Llamar a la función de callback para recargar la tabla y cerrar el modal
            onSaveSuccess();

        } catch (error) {
            setLoading(false);
            const status = error.response?.status;
            let errorMessage = 'Error desconocido al procesar la solicitud.';
            
            if (status === 422) {
                // Errores de validación de Laravel
                const errors = error.response.data.errors;
                errorMessage = "Error de validación: " + Object.values(errors).flat().join(' | ');
            } else if (error.response?.data?.message) {
                // Otros errores del servidor
                errorMessage = `Error: ${error.response.data.message}`;
            }
            
            setMessage(errorMessage);
            console.error("Error en la solicitud:", error);

        } finally {
            // No resetear loading aquí si hay error, para que el usuario pueda reintentar
            if (message.includes('éxito')) {
                setLoading(false); 
            }
        }
    };


    if (!isOpen) return null;

    // --- Renderizado del Modal y Formulario ---
    return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-900 bg-opacity-75 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg mx-auto transform transition-all p-6">
                
                {/* Encabezado del Modal */}
                <div className="flex justify-between items-center pb-4 border-b">
                    <h3 className="text-xl font-bold text-gray-800">
                        {isEditMode ? 'Editar Consultorio' : 'Crear Nuevo Consultorio'}
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 focus:outline-none">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>
                
                {/* Mensajes de estado */}
                {message && (
                    <div className={`mt-4 p-3 rounded-lg text-sm ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {message}
                    </div>
                )}

                {/* Formulario */}
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    
                    {/* Número de Consultorio */}
                    <div>
                        <label htmlFor="numero_consultorio" className="block text-sm font-medium text-gray-700">Número de Consultorio (Único):</label>
                        <input
                            type="text"
                            name="numero_consultorio"
                            id="numero_consultorio"
                            value={formData.numero_consultorio}
                            onChange={handleChange}
                            required
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>

                    {/* Piso */}
                    <div>
                        <label htmlFor="piso" className="block text-sm font-medium text-gray-700">Piso:</label>
                        <input
                            type="text"
                            name="piso"
                            id="piso"
                            value={formData.piso}
                            onChange={handleChange}
                            required
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>

                    {/* Descripción */}
                    <div>
                        <label htmlFor="descripcion" className="block text-sm font-medium text-gray-700">Descripción (Opcional):</label>
                        <textarea
                            name="descripcion"
                            id="descripcion"
                            value={formData.descripcion}
                            onChange={handleChange}
                            rows="3"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        ></textarea>
                    </div>

                    {/* Botones */}
                    <div className="flex justify-end pt-4 space-x-3 border-t">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition duration-150"
                            disabled={loading}
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition duration-150 disabled:opacity-50"
                            disabled={loading}
                        >
                            {loading ? 'Procesando...' : (isEditMode ? 'Guardar Cambios' : 'Crear Consultorio')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}