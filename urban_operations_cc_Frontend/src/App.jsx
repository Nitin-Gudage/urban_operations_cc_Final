import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ErrorBoundary from './components/ErrorBoundary';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Incidents from './pages/Incidents';
import IncidentDetail from './pages/IncidentDetail';
import Alerts from './pages/Alerts';
import Sensors from './pages/Sensors';
import Map from './pages/Map';
import CCTV from './pages/CCTV';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';

function PrivateRoute({ children, roles }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const token = localStorage.getItem(import.meta.env.VITE_JWT_STORAGE_KEY || 'auth_token');
  const authed = isAuthenticated || !!token;

  if (!authed) {
    return <Navigate to="/login" replace />;
  }

  if (roles && roles.length > 0) {
    const userRole = user?.role;

    // If authenticated but user profile not yet loaded, allow access for now.
    // Backend will still enforce permissions and 401 will trigger logout.
    if (userRole && !roles.includes(userRole)) {
      // Logged in but not allowed for this route; send to dashboard
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
}

const appRoutes = [
  { path: '/login', element: <Login /> },
  { path: '/register', element: <Register /> },
  {
    path: '/dashboard',
    element: <Dashboard />,
    roles: ['admin', 'operator', 'viewer'],
  },
  {
    path: '/incidents',
    element: <Incidents />,
    roles: ['admin', 'operator', 'viewer'],
  },
  {
    path: '/incidents/:id',
    element: <IncidentDetail />,
    roles: ['admin', 'operator', 'viewer'],
  },
  {
    path: '/alerts',
    element: <Alerts />,
    roles: ['admin', 'operator'],
  },
  {
    path: '/sensors',
    element: <Sensors />,
    roles: ['admin', 'operator', 'viewer'],
  },
  {
    path: '/map',
    element: <Map />,
    roles: ['admin', 'operator', 'viewer'],
  },
  {
    path: '/cctv',
    element: <CCTV />,
    roles: ['admin', 'operator', 'viewer'],
  },
  {
    path: '/analytics',
    element: <Analytics />,
    roles: ['admin', 'operator', 'viewer'],
  },
  {
    path: '/settings',
    element: <Settings />,
    roles: ['admin', 'operator', 'viewer'],
  },
];

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <Routes>
          {appRoutes.map(({ path, element, roles }) => (
            <Route
              key={path}
              path={path}
              element={
                roles ? (
                  <PrivateRoute roles={roles}>{element}</PrivateRoute>
                ) : (
                  element
                )
              }
            />
          ))}
          {/* First page is login when not logged in; any unknown path also goes to login */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}

export default App;

