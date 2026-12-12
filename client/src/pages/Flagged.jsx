import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

const statusText = { pending: 'Not reviewed', confirmed: 'Confirmed copy', cleared: 'Cleared' };

export default function Flagged() {
  const [list, setList] = useState(null);

  useEffect(() => {
    api.get('/assignments/flagged').then((res) => setList(res.data));
  }, []);

  if (!list) return <p>Loading...</p>;

  return (
    <div className="card">
      <h2 className="page-title">Flagged Pairs</h2>
      <p className="lead">The most suspicious pairs (60% or more) from all your assignments.</p>

      {list.length === 0 ? (
        <p className="muted">Nothing flagged yet. Good news, or upload more assignments.</p>
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Assignment</th>
                <th>Student A</th>
                <th>Student B</th>
                <th>Similarity</th>
                <th>Review</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r._id}>
                  <td>{r.assignmentId?.title}</td>
                  <td>{r.a.studentName}</td>
                  <td>{r.b.studentName}</td>
                  <td><span className="badge high">{r.similarity}%</span></td>
                  <td><span className={`status ${r.status || 'pending'}`}>{statusText[r.status || 'pending']}</span></td>
                  <td><Link className="pill" to={`/compare/${r._id}`}>View code →</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}