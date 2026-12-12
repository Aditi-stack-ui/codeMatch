import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';
import useThresholds from '../hooks/useThresholds';

function CountUp({ to }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let i = 0;
    const t = setInterval(() => {
      i++;
      setN(Math.round((to * i) / 20));
      if (i >= 20) clearInterval(t);
    }, 30);
    return () => clearInterval(t);
  }, [to]);
  return <>{n}</>;
}

const statusText = { confirmed: 'Confirmed copy', cleared: 'Cleared' };

export default function Results() {
  const { level, flagAt } = useThresholds();
  const { id } = useParams();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [min, setMin] = useState(0);

  useEffect(() => {
    api.get(`/assignments/${id}/results`).then((res) => {
      setResults(res.data);
      setLoading(false);
    });
  }, [id]);

  const exportCsv = async () => {
    const res = await api.get(`/assignments/${id}/export`, { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'codematch-results.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <p>Loading...</p>;

  const students = new Set();
  results.forEach((r) => {
    students.add(r.a._id);
    students.add(r.b._id);
  });
  const flagged = results.filter((r) => r.similarity >= flagAt).length;
  const shown = results.filter(
    (r) =>
      r.similarity >= min &&
      `${r.a.studentName} ${r.b.studentName}`.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div>
      <div className="stats">
        <div className="stat"><div className="stat-num"><CountUp to={students.size} /></div><div className="stat-label">Files checked</div></div>
        <div className="stat"><div className="stat-num"><CountUp to={results.length} /></div><div className="stat-label">Pairs compared</div></div>
        <div className="stat"><div className="stat-num"><CountUp to={flagged} /></div><div className="stat-label">Flagged ({flagAt}%+)</div></div>
      </div>

      <div className="card">
        <div className="actions">
          <Link to={`/matrix/${id}`}>View similarity matrix →</Link>
          <Link to={`/clusters/${id}`}>View copy groups →</Link>
        </div>
        <h2>Suspicious Pairs (highest first)</h2>

        <div className="toolbar">
          <input type="text" placeholder="Search student..." value={q} onChange={(e) => setQ(e.target.value)} />
          <label className="range-box">
            Min similarity: <b>{min}%</b>
            <input type="range" min="0" max="100" value={min} onChange={(e) => setMin(Number(e.target.value))} />
          </label>
          <button className="ghost" onClick={exportCsv}>⬇ Export CSV</button>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Student A</th>
                <th>Student B</th>
                <th>Similarity</th>
                <th>Review</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r, i) => (
                <tr key={r._id} className="row-in" style={{ animationDelay: `${Math.min(i, 15) * 40}ms` }}>
                  <td>{results.indexOf(r) + 1}</td>
                  <td>{r.a.studentName}</td>
                  <td>{r.b.studentName}</td>
                  <td>
                    <div className="sim-cell">
                      <div className="bar">
                        <div className={`fill ${level(r.similarity)}`} style={{ width: `${Math.min(r.similarity, 100)}%` }} />
                      </div>
                      <span className={`badge ${level(r.similarity)}`}>{r.similarity}%</span>
                    </div>
                  </td>
                  <td>
                    {statusText[r.status] ? (
                      <span className={`status ${r.status}`}>{statusText[r.status]}</span>
                    ) : (
                      <span className="muted">-</span>
                    )}
                  </td>
                  <td><Link className="pill" to={`/compare/${r._id}`}>View code →</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {shown.length === 0 && <p className="muted">No pairs match this filter.</p>}
      </div>
    </div>
  );
}