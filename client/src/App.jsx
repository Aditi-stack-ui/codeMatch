import { Routes, Route, Link } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import Results from './pages/Results';
import Compare from './pages/Compare';
import Matrix from './pages/Matrix';

export default function App() {
  return (
    <div className="container">
      <header>
        <Link to="/" className="logo">CodeMatch</Link>
        <span className="tag">Structure-based plagiarism detection</span>
      </header>

      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/new" element={<Upload />} />
        <Route path="/results/:id" element={<Results />} />
        <Route path="/compare/:id" element={<Compare />} />
        <Route path="/matrix/:id" element={<Matrix />} />
      </Routes>
    </div>
  );
}