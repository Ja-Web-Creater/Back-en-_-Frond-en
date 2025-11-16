import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/axios'; // Assuming this is your Axios instance
import ConsultorioTable from '../components/ConsultorioTable';
import ConsultorioForm from '../components/ConsultorioForm';

/**
 * Main page for consulting room management (CRUD).
 */
export default function Consultorios() {
    // State for the list of consulting rooms
    const [consultorios, setConsultorios] = useState([]);
    // State to control loading
    const [isLoading, setIsLoading] = useState(true);
    // State of the modal (open/closed)
    const [isModalOpen, setIsModalOpen] = useState(false);
    // State for the consulting room being edited (null if it's a new creation)
    const [editingConsultorio, setEditingConsultorio] = useState(null);

    // Function to fetch consulting room data from the backend
    const fetchConsultorios = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await api.get('/consultorios');
            // Ensure the response has an array of data
            setConsultorios(response.data.data || []);
        } catch (error) {
            console.error("Error al cargar consultorios:", error);
            // You could show an error message to the user
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Load data upon mounting the component
    useEffect(() => {
        fetchConsultorios();
    }, [fetchConsultorios]);


    // Handler to open the modal in edit mode
    const handleEdit = (consultorio) => {
        setEditingConsultorio(consultorio);
        setIsModalOpen(true);
    };

    // Handler to open the modal in creation mode
    const handleCreate = () => {
        setEditingConsultorio(null); // Ensure it's in creation mode
        setIsModalOpen(true);
    };

    // Handler to close the modal
    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingConsultorio(null); // Clear the editing state upon closing
    };

    // Handler executed after saving (Create/Edit) or Deleting
    const handleSaveOrDeleteSuccess = () => {
        handleCloseModal(); // Close the modal if it was open
        fetchConsultorios(); // Reload the list
    };


    return (
        // **********************************************
        // CAMBIO: ml-64 added here to shift content right
        // **********************************************
        <div className="p-8 max-w-7xl mx-auto ml-64">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-6">Gestión de Consultorios</h1>

            {/* Button to open the creation modal */}
            <div className="mb-6">
                <button
                    onClick={handleCreate}
                    className="flex items-center px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg shadow-md hover:bg-indigo-700 transition duration-150"
                >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                    Agregar Nuevo Consultorio
                </button>
            </div>

            {/* Loading state messages */}
            {isLoading ? (
                <div className="text-center py-10 text-lg text-gray-500">Cargando consultorios...</div>
            ) : consultorios.length === 0 ? (
                <div className="text-center py-10 text-lg text-gray-500 border-2 border-dashed border-gray-300 rounded-lg">No hay consultorios registrados. ¡Crea el primero!</div>
            ) : (
                <>
                    <h2 className="text-xl font-semibold text-gray-700 mb-4">Consultorios Registrados ({consultorios.length})</h2>
                    {/* Consulting rooms table */}
                    <ConsultorioTable
                        consultorios={consultorios}
                        onEdit={handleEdit}
                        onDeleteSuccess={handleSaveOrDeleteSuccess}
                    />
                </>
            )}

            {/* Creation/Edition Modal */}
            <ConsultorioForm
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                consultorio={editingConsultorio}
                onSaveSuccess={handleSaveOrDeleteSuccess}
            />
        </div>
    );
}