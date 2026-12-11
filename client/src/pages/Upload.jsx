import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function Upload() {
  const [title, setTitle] = useState('');
  const [files, setFiles] = useState([]);
  const [template, setTemplate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (files.length < 2) {
      setError('Please select at least 2 files');
      return;
    }
    setError('');
    setLoading(true);

    const formData = new FormData();
    formData.append('title', title);
    files.forEach((f) => formData.append('files', f));
    if (template) formData.append('template', template);

    try {
      const res = await api.post('/assignments', formData);
      navigate(`/results/${res.data.assignmentId}`);
    } catch (err) {
      setError('Upload failed. Is the server running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>New Assignment Check</h2>

      <label>Assignment title</label>
      <input
        type="text"
        placeholder="e.g. DSA Lab 3"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <label>Student submissions (select many files)</label>
      <input
        type="file"
        multiple
        accept=".java,.py,.c,.cpp,.js"
        onChange={(e) => setFiles(Array.from(e.target.files))}
      />
      {files.length > 0 && <p className="muted">{files.length} files selected</p>}

      <label>Template / skeleton code (optional)</label>
      <input
        type="file"
        accept=".java,.py,.c,.cpp,.js"
        onChange={(e) => setTemplate(e.target.files[0] || null)}
      />
      <p className="muted">Code given to students. Matches from this file will be ignored.</p>

      {error && <p className="error">{error}</p>}

      <button onClick={handleSubmit} disabled={loading}>
        {loading ? 'Analyzing...' : 'Analyze'}
      </button>
    </div>
  );
}