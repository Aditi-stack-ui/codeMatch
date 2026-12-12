import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { authenticate, clearError } from '../store/authSlice';

const demo = ['int total = 0;', 'for (int j = 0; j < n; j++)', '  total += nums[j];', 'return total;'];

export default function Auth({ mode }) {
  const isRegister = mode === 'register';
  const dispatch = useDispatch();
  const { loading, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  useEffect(() => {
    dispatch(clearError());
  }, [mode, dispatch]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const submit = () => dispatch(authenticate({ mode: isRegister ? 'register' : 'login', form }));
  const onEnter = (e) => { if (e.key === 'Enter') submit(); };

  return (
    <div className="auth-wrap">
      <div className="orb o1" />
      <div className="orb o2" />

      <div className="auth-hero">
        <div className="logo big">◈ CodeMatch</div>
        <h1>
          Catch copied code, <span className="grad">not just copied text.</span>
        </h1>

        <div className="mini-code">
          <div className="mini-head">b.java ⟷ a.java · <b>100% match</b></div>
          {demo.map((line, i) => (
            <div key={i} className={`ln ${i > 0 ? 'hl' : ''}`} style={{ animationDelay: `${i * 0.25}s` }}>
              {line}
            </div>
          ))}
        </div>

        <div className="chips">
          <span className="chip">Ranked pairs</span>
          <span className="chip">Similarity matrix</span>
          <span className="chip">Side-by-side view</span>
        </div>
      </div>

      <div className="auth-side">
        <div className="card auth-card">
          <h2>{isRegister ? 'Create your account' : 'Welcome back'}</h2>
          <p className="muted">
            {isRegister ? 'Register as a teacher to start checking.' : 'Login to see your assignments.'}
          </p>

          {isRegister && (
            <>
              <label>Name</label>
              <input type="text" placeholder="Your name" value={form.name} onChange={set('name')} onKeyDown={onEnter} />
            </>
          )}

          <label>Email</label>
          <input type="email" placeholder="teacher@college.edu" value={form.email} onChange={set('email')} onKeyDown={onEnter} />

          <label>Password</label>
          <input type="password" placeholder="Minimum 6 characters" value={form.password} onChange={set('password')} onKeyDown={onEnter} />

          {error && <p className="error">{error}</p>}

          <button className="full" onClick={submit} disabled={loading}>
            {loading ? 'Please wait...' : isRegister ? 'Register' : 'Login'}
          </button>

          <p className="auth-switch">
            {isRegister ? (
              <>Already have an account? <Link to="/login">Login</Link></>
            ) : (
              <>New here? <Link to="/register">Create an account</Link></>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}