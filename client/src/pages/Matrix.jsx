import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';

export default function Matrix() {
  const { id } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get(`/assignments/${id}/matrix`).then((res) => setData(res.data));
  }, [id]);

  if (!data) return <p>Loading...</p>;

  const { students, results } = data;

  // lookup: "idA-idB" -> { sim, rid }
  const map = {};
  results.forEach((r) => {
    map[`${r.a}-${r.b}`] = { sim: r.similarity, rid: r._id };
    map[`${r.b}-${r.a}`] = { sim: r.similarity, rid: r._id };
  });

  return (
    <div className="card">
      <Link to={`/results/${id}`} className="back">← Back to results</Link>
      <h2>Similarity Matrix</h2>
      <p className="muted">Darker red = more similar. Click a cell to see the code.</p>

      <div className="matrix-wrap">
        <table className="matrix">
          <thead>
            <tr>
              <th></th>
              {students.map((s) => (
                <th key={s._id}>{s.studentName}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {students.map((row) => (
              <tr key={row._id}>
                <th>{row.studentName}</th>
                {students.map((col) => {
                  if (row._id === col._id)
                    return <td key={col._id} className="diag">-</td>;
                  const cell = map[`${row._id}-${col._id}`];
                  if (!cell) return <td key={col._id}>-</td>;
                  return (
                    <td
                      key={col._id}
                      style={{
                        background: `rgba(220, 38, 38, ${cell.sim / 100})`,
                        color: cell.sim > 55 ? '#fff' : '#1f2937',
                      }}
                    >
                      <Link to={`/compare/${cell.rid}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                        {Math.round(cell.sim)}
                      </Link>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}