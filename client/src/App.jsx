import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Layout from './components/Layout';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import Results from './pages/Results';
import Compare from './pages/Compare';
import Matrix from './pages/Matrix';
import Flagged from './pages/Flagged';
import Profile from './pages/Profile';
import HowItWorks from './pages/HowItWorks';
import Clusters from './pages/Clusters';

function Protected({ children }) {
  const user = useSelector((s) => s.auth.user);
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const user = useSelector((s) => s.auth.user);

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Auth mode="login" />} />
      <Route path="/register" element={user ? <Navigate to="/" replace /> : <Auth mode="register" />} />

      <Route element={<Protected><Layout /></Protected>}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/new" element={<Upload />} />
        <Route path="/flagged" element={<Flagged />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/results/:id" element={<Results />} />
        <Route path="/compare/:id" element={<Compare />} />
        <Route path="/matrix/:id" element={<Matrix />} />
        <Route path="/clusters/:id" element={<Clusters />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}