import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { SessionsProvider } from '../context/SessionsContext.jsx';
import { ErrorState, FullScreenLoader } from './States.jsx';

/** Private pages: only available after login. Also loads the student's sessions once. */
export function ProtectedRoute() {
  const { status, error, retry } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <FullScreenLoader label="Restoring your session..." />;

  if (status === 'error') {
    return (
      <div className="fullscreen-state">
        <ErrorState message={error} onRetry={retry} />
      </div>
    );
  }

  if (status !== 'authed') return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;

  return (
    <SessionsProvider>
      <Outlet />
    </SessionsProvider>
  );
}

/** Login / register pages: logged-in users are sent straight to the dashboard. */
export function PublicOnlyRoute() {
  const { status } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <FullScreenLoader label="Loading..." />;
  // After a successful login/registration this sends the user back to the page they originally wanted.
  if (status === 'authed') return <Navigate to={location.state?.from || '/dashboard'} replace />;
  return <Outlet />;
}
