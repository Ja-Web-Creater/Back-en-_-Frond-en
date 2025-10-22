import Layout from '../components/Layout';

export default function Pacientes() {
  return (
    <Layout>
      <div className="p-8">
        <h1 className="text-3xl font-bold text-gray-800">Pacientes</h1>
        <p className="mt-4 text-gray-600">Aquí podrás ver y gestionar los pacientes registrados.</p>
      </div>
    </Layout>
  );
}
