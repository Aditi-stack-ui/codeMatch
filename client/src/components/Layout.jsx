import { useEffect } from 'react';
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toggleSidebar, closeSidebar } from '../store/uiSlice';
import { logoutUser } from '../store/authSlice';
import Avatar from './Avatar';
import { fetchConfig } from '../store/configSlice';

const links = [
  { to: '/', label: 'Dashboard', icon: '▦', end: true },
  { to: '/new', label: 'New Check', icon: '＋' },
  { to: '/flagged', label: 'Flagged Pairs', icon: '⚑' },
  { to: '/how-it-works', label: 'How it works', icon: '◈' },
  { to: '/profile', label: 'Profile', icon: '☺' },
];

export default function Layout() {
  const dispatch = useDispatch();
  const open = useSelector((s) => s.ui.sidebarOpen);
  const user = useSelector((s) => s.auth.user);
  const { pathname } = useLocation();

  // on phones, close the drawer after going to another page
 useEffect(() => {
  dispatch(fetchConfig());
}, [dispatch]);

  return (
    <div className={`shell ${open ? 'open' : ''}`}>
      <aside className="sidebar">
        <div className="side-top">
          <Link to="/" className="logo">◈ CodeMatch</Link>
        </div>

        <nav className="side-nav">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
            >
              <span className="ico">{l.icon}</span>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="side-user">
          <Link to="/profile" className="side-user-info">
            <Avatar user={user} size={42} />
            <div>
              <div className="su-name">{user?.name}</div>
              <div className="su-mail">{user?.email}</div>
            </div>
          </Link>
          <button className="logout" onClick={() => dispatch(logoutUser())}>⏻ Logout</button>
        </div>
      </aside>

      {open && <div className="backdrop" onClick={() => dispatch(closeSidebar())} />}

      <div className="main">
        <header className="topbar">
          <button className="burger" onClick={() => dispatch(toggleSidebar())} aria-label="Menu">☰</button>
          <span className="tag">Structure-based plagiarism detection</span>
          <div className="spacer" />
          <Link to="/profile"><Avatar user={user} size={36} /></Link>
        </header>
        <div className="container">
          <Outlet />
        </div>
      </div>
    </div>
  );
}