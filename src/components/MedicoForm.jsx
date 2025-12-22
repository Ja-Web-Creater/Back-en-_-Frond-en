import React, { useState, useEffect } from 'react';
import api from '../api/axios';

/**
 * Componente de Modal para Crear o Editar un Médico.
 * * @param {Object} props
 * @param {boolean} props.isOpen - Si el modal está abierto.
 * @param {Function} props.onClose - Función para cerrar el modal.
 * @param {Object|null} props.medico - Objeto médico a editar (null para creación).
 * @param {Function} props.onSaveSuccess - Función que se ejecuta al guardar exitosamente.
 */
export default function MedicoForm({ isOpen, onClose, medico, onSaveSuccess }) {
    // 1. Inicialización de Estado del Formulario
    const initialFormData = {
        name: '',
        specialty: '',
        consultorio_id: '',
        email: '',
        password: '',
        password_confirmation: '', // Solo se usa en creación
    };

    const [formData, setFormData] = useState(initialFormData);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(''); // Mensajes de éxito o error
    const [isEditMode, setIsEditMode] = useState(false);

    // 2. Efecto para cargar datos en modo edición
    useEffect(() => {
        if (medico) {
            // Modo Edición: Cargar datos existentes
            setIsEditMode(true);
            setFormData({
                // Usamos los campos que trae el objeto medico
                name: medico.name || '',
                specialty: medico.specialty || '',
                consultorio_id: medico.consultorio_id || '',
                // El email es crucial para el usuario, lo cargamos
                email: medico.user?.email || '', // Asumimos que el objeto 'medico' tiene el objeto 'user' para el email
                password: '', // La contraseña siempre se deja vacía al editar por seguridad
                password_confirmation: '',
            });
            setMessage(`Editando Médico ID: ${medico.id}`);
        } else {
            // Modo Creación
            setIsEditMode(false);
            setFormData(initialFormData);
            setMessage('Crear Nuevo Médico');
        }
    }, [medico]);


    // 3. Manejador de cambio de inputs
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevData => ({
            ...prevData,
            [name]: value
        }));
    };

    // 4. Manejador de envío del formulario
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(isEditMode ? 'Guardando cambios...' : 'Creando médico...');

        try {
            // Copia de datos para limpiar antes de enviar
            let dataToSend = { ...formData };
            
            // Lógica de limpieza y manejo de campos numéricos/vacíos
            if (!dataToSend.consultorio_id || dataToSend.consultorio_id === '0') {
                dataToSend.consultorio_id = null;
            } else {
                dataToSend.consultorio_id = parseInt(dataToSend.consultorio_id, 10);
            }

            // Si estamos editando y no se envía una contraseña, la quitamos del payload
            if (isEditMode && !dataToSend.password) {
                delete dataToSend.password;
                delete dataToSend.password_confirmation;
            }

            let response;
            if (isEditMode) {
                // RUTA DE EDICIÓN (UPDATE)
                // Utilizamos PUT o PATCH en Laravel. En Axios se usa patch si solo enviamos cambios, 
                // pero PUT es más seguro para reemplazar el recurso completo. Usaremos PUT.
                response = await api.put(`/medicos/${medico.id}`, dataToSend);
                setMessage('Médico actualizado con éxito.');
            } else {
                // RUTA DE CREACIÓN (STORE)
                response = await api.post('/medicos', dataToSend);
                setMessage('Médico creado con éxito.');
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


    // Si el modal está cerrado, no renderizar nada
    if (!isOpen) return null;

    // --- Renderizado del Modal y Formulario ---
    return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-900 bg-opacity-75 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg mx-auto transform transition-all p-6">
                
                {/* Encabezado del Modal */}
                <div className="flex justify-between items-center pb-4 border-b">
                    <h3 className="text-xl font-bold text-gray-800">
                        {isEditMode ? 'Editar Médico' : 'Crear Nuevo Médico'}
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
                    
                    {/* Nombre Completo */}
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Nombre Completo:</label>
                        <input
                            type="text"
                            name="name"
                            id="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Especialidad */}
                    <div>
                        <label htmlFor="specialty" className="block text-sm font-medium text-gray-700">Especialidad:</label>
                        <input
                            type="text"
                            name="specialty"
                            id="specialty"
                            value={formData.specialty}
                            onChange={handleChange}
                            required
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Consultorio ID */}
                    <div>
                        <label htmlFor="consultorio_id" className="block text-sm font-medium text-gray-700">Consultorio ID (Opcional):</label>
                        <input
                            type="number"
                            name="consultorio_id"
                            id="consultorio_id"
                            value={formData.consultorio_id || ''} // Usar cadena vacía para que el input sea controlable
                            onChange={handleChange}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Email (Login) */}
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email (para Login):</label>
                        <input
                            type="email"
                            name="email"
                            id="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Contraseña */}
                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                            Contraseña: {isEditMode && <span className="text-gray-500 text-xs">(Dejar vacío para no cambiar)</span>}
                        </label>
                        <input
                            type="password"
                            name="password"
                            id="password"
                            value={formData.password}
                            onChange={handleChange}
                            required={!isEditMode} // Requerido solo en modo creación
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    {/* Confirmar Contraseña (Solo en Creación o si se cambia la contraseña) */}
                    {!isEditMode && (
                        <div>
                            <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700">Confirmar Contraseña:</label>
                            <input
                                type="password"
                                name="password_confirmation"
                                id="password_confirmation"
                                value={formData.password_confirmation}
                                onChange={handleChange}
                                required={!isEditMode || !!formData.password} // Requerido si se pone una nueva contraseña
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                    )}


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
                            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition duration-150 disabled:opacity-50"
                            disabled={loading}
                        >
                            {loading ? 'Procesando...' : (isEditMode ? 'Guardar Cambios' : 'Crear Médico')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}