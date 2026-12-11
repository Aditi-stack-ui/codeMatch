import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

function level(score) {
  if (score >= 60) return 'high';
  if (score >= 20) return 'medium';
  return 'low';
}

export default function Dashboard() {
  const [list, setList] = useState(null);

  const load = () => api.get('/assignments').then((res) => setList(res.data));
  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    if (!window.confirm('Delete this assignment and all its results?')) return;
    await api.delete(`/assignments/${id}`);
    load();
  };

  if (!list) return <p>Loading...</p>;

  return (
    <div>
      <div className="dash-head">
        <h2>Your Assignments</h2>
        <Link to="/new" className="btn-link">+ New check</Link>
      </div>

      {list.length === 0 && (
        <div className="card">
          <p className="muted">No assignments yet. Click "New check" to upload submissions.</p>
        </div>
      )}

      <div className="dash-grid">
        {list.map((a) => (
          <div className="card" key={a._id}>
            <h3>{a.title}</h3>
            <p className="muted">
              {a.templateName && <p className="muted">Template ignored: {a.templateName}</p>}
            </p>
            <p>
              Highest similarity:{' '}
              <span className={`badge ${level(a.maxSimilarity)}`}>{a.maxSimilarity}%</span>
            </p>
            <div className="dash-actions">
              <Link to={`/results/${a._id}`}>Results</Link>
              <Link to={`/matrix/${a._id}`}>Matrix</Link>
              <button className="danger" onClick={() => remove(a._id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}