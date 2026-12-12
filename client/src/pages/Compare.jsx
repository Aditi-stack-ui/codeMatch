import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import useThresholds from '../hooks/useThresholds';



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

const statusText = { pending: 'Not reviewed', confirmed: 'Confirmed copy', cleared: 'Cleared' };

export default function Compare() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pair, setPair] = useState(null);
  const leftRef = useRef(null);
  const rightRef = useRef(null);
  const busy = useRef(false);

  useEffect(() => {
    api.get(`/assignments/pair/${id}`).then((res) => setPair(res.data));
  }, [id]);

  const sync = (from, to) => () => {
    if (busy.current) { busy.current = false; return; }
    busy.current = true;
    to.current.scrollTop = from.current.scrollTop;
  };

  const setStatus = async (status) => {
    await api.patch(`/assignments/pair/${id}/status`, { status });
    setPair((p) => ({ ...p, status }));
  };
  const { level: levelOf, flagAt, reviewAt } = useThresholds();

  if (!pair) return <p>Loading...</p>;

  const s = pair.similarity;
  const level = levelOf(s);
const verdict = s >= flagAt ? 'Very likely copied' : s >= reviewAt ? 'Needs manual review' : 'Likely original';
  const status = pair.status || 'pending';

  return (
    <div>
      <button className="back" onClick={() => navigate(-1)}>← Back</button>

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

      <div className="status-actions">
        <span className={`status ${status}`}>{statusText[status]}</span>
        <button className="sbtn red" onClick={() => setStatus('confirmed')}>Confirm copied</button>
        <button className="sbtn green" onClick={() => setStatus('cleared')}>Mark original</button>
        <button className="ghost" onClick={() => setStatus('pending')}>Reset</button>
      </div>

      <div className="legend">
        <span className="swatch" /> Highlighted lines have matching structure
      </div>

      <div className="split">
        <CodePanel title={pair.a.studentName} code={pair.a.code} matched={pair.matchedLinesA} innerRef={leftRef} onScroll={sync(leftRef, rightRef)} />
        <CodePanel title={pair.b.studentName} code={pair.b.code} matched={pair.matchedLinesB} innerRef={rightRef} onScroll={sync(rightRef, leftRef)} />
      </div>
    </div>
  );
}