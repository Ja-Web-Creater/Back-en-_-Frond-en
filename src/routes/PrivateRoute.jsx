import { Navigate } from 'react-router-dom';

export default function PrivateRoute({ children }) {
  const isAuthenticated = localStorage.getItem('medisys-session') === 'true';
  return isAuthenticated ? children : <Navigate to="/login" />;
}
