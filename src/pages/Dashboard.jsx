import Layout from '../components/Layout';

export default function Dashboard() {
  return (
    <Layout>
      <div className="p-8">
        <h1 className="text-3xl font-bold mb-6 text-gray-800">Panel principal</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded shadow p-6">
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Citas de hoy</h3>
            <p className="text-gray-600">0 pacientes agendados</p>
          </div>
          <div className="bg-white rounded shadow p-6">
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Consultas pendientes</h3>
            <p className="text-gray-600">0 por revisar</p>
          </div>
          <div className="bg-white rounded shadow p-6">
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Mensajes nuevos</h3>
            <p className="text-gray-600">0 sin responder</p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
