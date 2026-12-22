import { Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell.jsx';
import { ProtectedRoute, PublicOnlyRoute } from './components/RouteGuards.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Schedule from './pages/Schedule.jsx';
import SessionFormPage from './pages/SessionFormPage.jsx';
import CalendarPage from './pages/CalendarPage.jsx';
import Subjects from './pages/Subjects.jsx';
import Analytics from './pages/Analytics.jsx';
import Insights from './pages/Insights.jsx';
import Focus from './pages/Focus.jsx';
import Settings from './pages/Settings.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />

      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/sessions/new" element={<SessionFormPage />} />
          <Route path="/sessions/:id/edit" element={<SessionFormPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/subjects" element={<Subjects />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
        {/* Focus mode is full-screen, so it lives outside the sidebar layout. */}
        <Route path="/focus" element={<Focus />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
