import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(10,10,15,0.85)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--border-subtle)',
    }}>
      <div style={{
        maxWidth: 1200, margin: '0 auto', padding: '0 24px',
        height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{
            width: 34, height: 34, borderRadius: 8,
            background: 'var(--gradient)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, boxShadow: '0 0 16px var(--accent-glow)',
          }}>⚡</div>
          <span style={{ fontSize: 18, fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.02em' }}>
            Snap<span style={{ color: 'var(--accent)' }}>URL</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {user ? (
            <>
              <NavLink to="/dashboard" active={location.pathname === '/dashboard'}>Dashboard</NavLink>
              <div style={{ width: 1, height: 20, background: 'var(--border)', margin: '0 4px' }} />
              <span style={{ fontSize: 13, color: 'var(--text-muted)', padding: '0 8px' }}>
                {user.name}
              </span>
              <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" active={location.pathname === '/login'}>Login</NavLink>
              <Link to="/signup">
                <button className="btn btn-primary btn-sm">Sign Up Free</button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

const NavLink = ({ to, children, active }) => (
  <Link to={to} style={{
    padding: '6px 12px',
    fontSize: 13,
    fontWeight: 600,
    color: active ? 'var(--accent)' : 'var(--text-muted)',
    background: active ? 'var(--accent-glow)' : 'transparent',
    borderRadius: 8,
    transition: 'all 0.2s',
    textDecoration: 'none',
    border: active ? '1px solid rgba(108,99,255,0.3)' : '1px solid transparent',
  }}>
    {children}
  </Link>
);

export default Navbar;
