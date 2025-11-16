import React, { useState, useMemo } from 'react';

// --- DATOS DE EJEMPLO (MOCK DATA) ---
// En una aplicación real, estos datos vendrían de una API (backend)
const CLINICAS_MOCK_DATA = [
    { id: 1, nombre: 'Hospital Central Metropolitano', estado: 'Ciudad de México', ciudad: 'Cuauhtémoc', telefono: '55-1234-5678', director: 'Dr. Javier Soto' },
    { id: 2, nombre: 'Clínica San Vicente', estado: 'Estado de México', ciudad: 'Nezahualcóyotl', telefono: '55-9876-5432', director: 'Dra. María Lopez' },
    { id: 3, nombre: 'Centro Médico del Valle', estado: 'Jalisco', ciudad: 'Guadalajara', telefono: '33-2233-4455', director: 'Dr. Ricardo Mendiola' },
    { id: 4, nombre: 'Hospital IMSS #45', estado: 'Nuevo León', ciudad: 'Monterrey', telefono: '81-5678-1234', director: 'Dra. Ana Torres' },
    { id: 5, nombre: 'Unidad de Diagnóstico Querétaro', estado: 'Querétaro', ciudad: 'Santiago de Querétaro', telefono: '442-1122-3344', director: 'Lic. Elena Díaz' },
];

// *****************************************************************
// COMPONENTE PRINCIPAL
// *****************************************************************
const Clinicas = () => {
  const [searchTerm, setSearchTerm] = useState('');

  // Lógica de filtrado de datos
  const filteredClinicas = useMemo(() => {
    // Si el término de búsqueda está vacío, mostramos todos los datos
    if (!searchTerm) {
      return CLINICAS_MOCK_DATA;
    }

    const lowerCaseSearch = searchTerm.toLowerCase();

    return CLINICAS_MOCK_DATA.filter(clinica => {
      // Filtra si el término de búsqueda coincide con nombre, estado o ciudad
      return (
        clinica.nombre.toLowerCase().includes(lowerCaseSearch) ||
        clinica.estado.toLowerCase().includes(lowerCaseSearch) ||
        clinica.ciudad.toLowerCase().includes(lowerCaseSearch)
      );
    });
  }, [searchTerm]); // Se recalcula solo cuando cambia 'searchTerm'

  return (
    <div className="p-8">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">🏥 Directorio de Clínicas y Hospitales</h1>
        <p className="text-gray-600">Busca y administra las clínicas y hospitales asociados por nombre o ubicación.</p>
      </header>

      {/* Barra de Búsqueda */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Buscar por Nombre, Estado o Ciudad..."
          className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Resultados de la Búsqueda / Tabla */}
      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ciudad</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Teléfono</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Director</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredClinicas.length > 0 ? (
              filteredClinicas.map((clinica) => (
                <tr key={clinica.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{clinica.nombre}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{clinica.estado}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{clinica.ciudad}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{clinica.telefono}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{clinica.director}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">
                  No se encontraron clínicas que coincidan con la búsqueda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Clinicas;