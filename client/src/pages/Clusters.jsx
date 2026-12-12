import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api';

// members drawn on a circle, one line per flagged pair
function Graph({ cluster, onOpen }) {
  const n = cluster.members.length;
  const R = 78, cx = 130, cy = 100;
  const pos = {};
  cluster.members.forEach((m, i) => {
    const ang = (2 * Math.PI * i) / n - Math.PI / 2;
    pos[m._id] = { x: cx + R * Math.cos(ang), y: cy + R * Math.sin(ang) };
  });

  return (
    <svg viewBox="0 0 260 200" className="graph">
      {cluster.pairs.map((p) => {
        const A = pos[p.a];
        const B = pos[p.b];
        return (
          <g key={p.resultId} className="edge" onClick={() => onOpen(p.resultId)}>
            <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} strokeWidth={1.5 + p.similarity / 30} />
            <text x={(A.x + B.x) / 2} y={(A.y + B.y) / 2 - 4} textAnchor="middle">
              {Math.round(p.similarity)}
            </text>
          </g>
        );
      })}
      {cluster.members.map((m) => (
        <g key={m._id}>
          <circle cx={pos[m._id].x} cy={pos[m._id].y} r="15" className="node" />
          <text x={pos[m._id].x} y={pos[m._id].y + 3} textAnchor="middle" className="node-text">
            {m.studentName.slice(0, 3)}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function Clusters() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get(`/assignments/${id}/clusters`).then((res) => setData(res.data));
  }, [id]);

  if (!data) return <p>Loading...</p>;
  const { threshold, clusters } = data;

  return (
    <div>
      <Link to={`/results/${id}`} className="back">← Back to results</Link>
      <h2 className="page-title">Copy groups</h2>
      <p className="lead">
        Students linked by pairs of {threshold}% similarity or more. Click a line to open that comparison.
      </p>

      {clusters.length === 0 ? (
        <div className="card">
          <p className="muted">No copy groups found. No pair reached {threshold}%.</p>
        </div>
      ) : (
        <div className="cluster-grid">
          {clusters.map((c, i) => (
            <div className="card" key={i}>
              <div className="cluster-head">
                <h3>Group {i + 1}</h3>
                <span className="badge high">{c.members.length} students</span>
              </div>
              <Graph cluster={c} onOpen={(rid) => navigate(`/compare/${rid}`)} />
              <div className="chips">
                {c.members.map((m) => (
                  <span className="chip" key={m._id}>{m.studentName}</span>
                ))}
              </div>
              <p className="muted">Average {c.avg}% · Highest {c.max}%</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}