import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { PageLoader } from '../ui/Spinner';

export default function ProtectedRoute({ children }) {
  const { user, bootstrapping } = useAuth();
  const location = useLocation();

  if (bootstrapping) {
    return (
      <div className="grid min-h-screen place-items-center">
        <PageLoader label="Restoring your EventSphere session…" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return children;
}

export function RoleRoute({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to="/app/dashboard" replace />;
  return children;
}

export function GuestRoute({ children }) {
  const { user, bootstrapping } = useAuth();
  if (bootstrapping) {
    return (
      <div className="grid min-h-screen place-items-center">
        <PageLoader label="Checking your session…" />
      </div>
    );
  }
  if (user) return <Navigate to="/app/dashboard" replace />;
  return children;
}
