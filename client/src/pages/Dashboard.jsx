import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAssignments, deleteAssignment } from '../store/assignmentsSlice';
import useThresholds from '../hooks/useThresholds';


export default function Dashboard() {
  const { level, flagAt } = useThresholds()
  const dispatch = useDispatch();
  const list = useSelector((s) => s.assignments.list);
  const user = useSelector((s) => s.auth.user);

  useEffect(() => {
    dispatch(fetchAssignments());
  }, [dispatch]);

  const remove = (id) => {
    if (window.confirm('Delete this assignment and all its results?')) dispatch(deleteAssignment(id));
  };

  if (!list) return <p>Loading...</p>;

  const totalFiles = list.reduce((n, a) => n + a.files, 0);
  const totalFlagged = list.reduce((n, a) => n + (a.flagged || 0), 0);

  return (
    <div>
      <div className="dash-head">
        <div>
          <h2>Welcome back, {user.name.split(' ')[0]}</h2>
          <p className="muted" style={{ margin: 0 }}>Here is what has been checked so far.</p>
        </div>
        {list.length > 0 && <Link to="/new" className="btn-link">+ New check</Link>}
      </div>

      {list.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">◈</div>
          <h3>Check your first assignment</h3>
          <p className="muted">Upload a ZIP of student code and CodeMatch will find the copies.</p>
          <div className="steps">
            <div className="step"><span>1</span>Upload ZIP</div>
            <div className="step"><span>2</span>Analyze structure</div>
            <div className="step"><span>3</span>Review matches</div>
          </div>
          <Link to="/new" className="btn-link">+ New check</Link>
        </div>
      ) : (
        <>
          <div className="stats">
            <div className="stat"><div className="stat-num">{list.length}</div><div className="stat-label">Assignments</div></div>
            <div className="stat"><div className="stat-num">{totalFiles}</div><div className="stat-label">Files checked</div></div>
            <div className="stat"><div className="stat-num">{totalFlagged}</div><div className="stat-label">Pairs flagged ({flagAt}%+)</div></div>
          </div>

          <div className="dash-grid">
            {list.map((a) => (
              <div className="card" key={a._id}>
                <h3>{a.title}</h3>
                <p className="muted">{a.files} files · {new Date(a.createdAt).toLocaleDateString()}</p>
                {a.templateName && <p className="muted">Template ignored: {a.templateName}</p>}
                <p>
                  Highest: <span className={`badge ${level(a.maxSimilarity)}`}>{a.maxSimilarity}%</span>
                  {'  '}Flagged: <b>{a.flagged || 0}</b>
                </p>
                <div className="dash-actions">
                  <Link to={`/results/${a._id}`}>Results</Link>
                  <Link to={`/matrix/${a._id}`}>Matrix</Link>
                  <button className="danger" onClick={() => remove(a._id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}