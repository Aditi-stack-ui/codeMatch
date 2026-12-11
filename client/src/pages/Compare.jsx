import { useEffect, useRef, useState } from 'react';

import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';

function CodePanel({ title, code, matched, innerRef, onScroll }) {
  const set = new Set(matched);
  return (
    <div className="panel">
      <div className="panel-title">{title}</div>
      <div className="code" ref={innerRef} onScroll={onScroll}>
        {code.split('\n').map((text, i) => (
          <div key={i} className={`line ${set.has(i + 1) ? 'match' : ''}`}>
            <span className="num">{i + 1}</span>
            <span className="text">{text || ' '}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Compare() {
  const { id } = useParams();
  const [pair, setPair] = useState(null);
  const leftRef = useRef(null);
  const rightRef = useRef(null);
  const busy = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/assignments/pair/${id}`).then((res) => setPair(res.data));
  }, [id]);

  // keep both panels scrolling together
  const sync = (from, to) => () => {
    if (busy.current) { busy.current = false; return; }
    busy.current = true;
    to.current.scrollTop = from.current.scrollTop;
  };

  if (!pair) return <p>Loading...</p>;

  const s = pair.similarity;
  const level = s >= 60 ? 'high' : s >= 20 ? 'medium' : 'low';
  const verdict =
    s >= 60 ? 'Very likely copied' : s >= 20 ? 'Needs manual review' : 'Likely original';

  return (
    <div>
      <button className="back" onClick={() => navigate(-1)}>← Back to results</button>

      <div className="card summary">
        <div>
          <h2>{pair.a.studentName} vs {pair.b.studentName}</h2>
          <p className="muted">
            {pair.matchedLinesA.length} lines matched in A · {pair.matchedLinesB.length} lines matched in B
          </p>
        </div>
        <div className={`score ${level}`}>
          <div className="score-num">{s}%</div>
          <div className="score-text">{verdict}</div>
        </div>
      </div>

      <div className="legend">
        <span className="swatch" /> Highlighted lines have matching structure
      </div>

      <div className="split">
        <CodePanel
          title={pair.a.studentName}
          code={pair.a.code}
          matched={pair.matchedLinesA}
          innerRef={leftRef}
          onScroll={sync(leftRef, rightRef)}
        />
        <CodePanel
          title={pair.b.studentName}
          code={pair.b.code}
          matched={pair.matchedLinesB}
          innerRef={rightRef}
          onScroll={sync(rightRef, leftRef)}
        />
      </div>
    </div>
  );
}