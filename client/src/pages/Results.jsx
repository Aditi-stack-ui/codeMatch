import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';

function level(score) {
  if (score >= 60) return 'high';
  if (score >= 20) return 'medium';
  return 'low';
}

export default function Results() {
  const { id } = useParams();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/assignments/${id}/results`).then((res) => {
      setResults(res.data);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <p>Loading...</p>;

  const students = new Set();
  results.forEach((r) => {
    students.add(r.a._id);
    students.add(r.b._id);
  });
  const flagged = results.filter((r) => r.similarity >= 70).length;

  return (
    <div>
      <div className="stats">
        <div className="stat">
          <div className="stat-num">{students.size}</div>
          <div className="stat-label">Files checked</div>
        </div>
        <div className="stat">
          <div className="stat-num">{results.length}</div>
          <div className="stat-label">Pairs compared</div>
        </div>
        <div className="stat">
          <div className="stat-num">{flagged}</div>
          <div className="stat-label">Flagged (70%+)</div>
        </div>
      </div>

      <div className="card">
        <div className="actions">
          <Link to={`/matrix/${id}`}>View similarity matrix →</Link>
        </div>
        <h2>Suspicious Pairs (highest first)</h2>

        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Student A</th>
              <th>Student B</th>
              <th>Similarity</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {results.map((r, i) => (
              <tr key={r._id}>
                <td>{i + 1}</td>
                <td>{r.a.studentName}</td>
                <td>{r.b.studentName}</td>
                <td>
                  <span className={`badge ${level(r.similarity)}`}>
                    {r.similarity}%
                  </span>
                </td>
                <td>
                  <Link to={`/compare/${r._id}`}>View code</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}