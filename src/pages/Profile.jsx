import { useState, useEffect } from 'react';
import Layout from '../components/Layout';

export default function Profile() {
  const [profile, setProfile] = useState({
  name: '',
  email: '',
  specialty: '',
  photoUrl: '',
});


  // Cargar datos guardados al iniciar
  useEffect(() => {
  const saved = JSON.parse(localStorage.getItem('medisys-profile'));
  if (saved) setProfile(saved);
  else {
    setProfile({
      name: 'Dra. Mariana Torres',
      email: 'mariana@medisys.mx',
      specialty: 'Veterinaria general',
      photoUrl: 'https://via.placeholder.com/80',
    });
  }
}, []);


  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
  e.preventDefault();

  // Validaciones básicas
  if (!profile.name.trim()) {
    alert('El nombre no puede estar vacío');
    return;
  }

  if (!profile.email.trim() || !profile.email.includes('@')) {
    alert('Ingresa un correo electrónico válido');
    return;
  }

  if (!profile.specialty.trim()) {
    alert('La especialidad no puede estar vacía');
    return;
  }

  if (!profile.photoUrl.trim() || !profile.photoUrl.startsWith('http')) {
  alert('Ingresa una URL válida para la foto');
  return;
}


  localStorage.setItem('medisys-profile', JSON.stringify(profile));
  alert('Cambios guardados correctamente');
};


  return (
    <Layout>
      <div className="p-8 max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Perfil del usuario</h1>

        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* Foto */}
<div className="flex items-center gap-4">
  <img
    src={profile.photoUrl}
    alt="Foto de perfil"
    className="w-20 h-20 rounded-full object-cover"
  />
  <input
    type="text"
    name="photoUrl"
    value={profile.photoUrl}
    onChange={handleChange}
    placeholder="URL de imagen"
    className="px-4 py-2 border rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
  />
</div>


          {/* Nombre */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Nombre completo</label>
            <input
              type="text"
              name="name"
              value={profile.name}
              onChange={handleChange}
              className="mt-1 block w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Correo */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Correo electrónico</label>
            <input
              type="email"
              name="email"
              value={profile.email}
              onChange={handleChange}
              className="mt-1 block w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Especialidad */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Especialidad</label>
            <input
              type="text"
              name="specialty"
              value={profile.specialty}
              onChange={handleChange}
              className="mt-1 block w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Botón guardar */}
          <button
            type="submit"
            className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700 transition"
          >
            Guardar cambios
          </button>
        </form>
      </div>
    </Layout>
  );
}
