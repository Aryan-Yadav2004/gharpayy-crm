import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Pipeline from './pages/Pipeline';
import Visits from './pages/Visits';
import Reminders from './pages/Reminders';
import Login from './pages/Login';
import LeadCapture from './pages/LeadCapture';
import LeadDetails from './pages/LeadDetails';
import { UserProvider, useUser } from './UserContext';
import { Navigate } from 'react-router-dom';
import './index.css';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useUser();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};
import './index.css';

function App() {
  return (
    <UserProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/lead-capture" element={<LeadCapture />} />
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="pipeline" element={<Pipeline />} />
            <Route path="leads/:id" element={<LeadDetails />} />
            <Route path="visits" element={<Visits />} />
            <Route path="reminders" element={<Reminders />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </UserProvider>
  );
}

export default App;
