import React, { useState, useEffect } from 'react';
import api from '../api/axios'; // Importa el cliente Axios configurado con el interceptor

export default function MedicosList() {
  const [medicos, setMedicos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Función que realiza la petición PROTEGIDA al endpoint de Médicos
    const fetchMedicos = async () => {
      try {
        // Axios automáticamente añade el token 'laravel_auth_token'
        // del localStorage al encabezado 'Authorization' gracias al interceptor.
        const response = await api.get('/medicos'); 
        
        // Asumimos que si la respuesta es exitosa, los datos están bien.
        setMedicos(response.data.data || response.data); 
        setLoading(false);

      } catch (err) {
        setLoading(false);
        // Manejo de errores de autenticación (401) u otros errores de servidor.
        if (err.response && err.response.status === 401) {
          setError('¡Autenticación Fallida! El token no se está enviando o ha expirado. Verifica el Interceptor de Axios y el JWT.');
        } else {
          setError('Error al cargar la lista. Verifica que el backend esté activo y que la ruta /api/medicos exista.');
          console.error('Error en /api/medicos:', err);
        }
      }
    };

    fetchMedicos();
  }, []);

  // --- Renderizado Condicional ---

  if (loading) {
    return (
      <div className="p-6 text-center text-blue-500 font-semibold bg-blue-50 rounded-lg shadow border border-blue-300">
        Cargando datos de Médicos... (Probando conexión protegida)
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center text-red-700 bg-red-100 rounded-lg shadow border border-red-400">
        <p className="font-bold mb-2 text-xl">🛑 ERROR DE CONEXIÓN PROTEGIDA</p>
        <p className="text-sm">{error}</p>
        <p className="mt-2 text-xs text-red-500">
          Revisa la consola del navegador y el log de Laravel para más detalles.
        </p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-green-50 shadow-xl rounded-xl border border-green-300 mt-6">
      <h2 className="text-2xl font-extrabold mb-4 text-green-700 border-b-2 border-green-400 pb-2">
        ✅ Conexión Protegida Exitosa (/api/medicos)
      </h2>
      
      {medicos.length === 0 ? (
        <p className="text-green-800 font-medium">
          El token JWT funcionó al 100% y accedió al endpoint protegido. 
          <br/>
          *No hay médicos registrados en la base de datos, lo cual es normal después de un `migrate:fresh`.*
        </p>
      ) : (
        <>
          <p className="text-gray-600 mb-3 font-semibold">Médicos Encontrados ({medicos.length}):</p>
          <ul className="space-y-3">
            {medicos.map((medico, index) => (
              <li key={medico.id || index} className="p-3 bg-white rounded-md border border-gray-200 hover:shadow-md transition">
                <span className="font-bold text-blue-600">ID: {medico.id}</span> - {medico.nombre || 'Nombre no disponible'}
              </li>
            ))}
          </ul>
        </>
      )}
      
      <p className="mt-6 text-sm text-green-600">
        ¡Tu configuración de React (Axios Interceptor) y Laravel (Middleware 'auth:api') están sincronizadas y funcionando!
      </p>
    </div>
  );
}