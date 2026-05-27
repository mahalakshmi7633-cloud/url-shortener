import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const features = [
  { icon: '⚡', title: 'Instant Shortening', desc: 'Generate short links in milliseconds with optional custom aliases.' },
  { icon: '📊', title: 'Deep Analytics', desc: 'Track clicks, browsers, OS, devices, and daily trends with rich charts.' },
  { icon: '◫', title: 'QR Code Generation', desc: 'Every link gets a QR code ready for print, presentations, or sharing.' },
  { icon: '⏳', title: 'Link Expiry', desc: 'Set expiration dates so links automatically stop working after a deadline.' },
  { icon: '🔐', title: 'Secure & Private', desc: 'Your links are private by default — only you can see and manage them.' },
  { icon: '📈', title: 'Visit History', desc: 'View a full log of recent visits with timestamp and device details.' },
];

const HomePage = () => {
  const { user } = useAuth();

  return (
    <div>
      {/* Hero */}
      <section style={{
        padding: '100px 24px 80px',
        textAlign: 'center',
        background: 'radial-gradient(ellipse at 50% -20%, rgba(108,99,255,0.15) 0%, transparent 60%)',
        borderBottom: '1px solid var(--border-subtle)',
      }}>
        <div style={{ maxWidth: 680, margin: '0 auto' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 14px',
            background: 'var(--accent-glow)', border: '1px solid rgba(108,99,255,0.3)',
            borderRadius: 20, fontSize: 12, color: 'var(--accent)', fontWeight: 600,
            marginBottom: 28, letterSpacing: '0.06em', textTransform: 'uppercase',
          }}>
            ⚡ URL Shortener + Analytics
          </div>

          <h1 style={{
            fontSize: 'clamp(36px, 6vw, 64px)',
            fontWeight: 800,
            letterSpacing: '-0.04em',
            lineHeight: 1.1,
            marginBottom: 20,
          }}>
            Shorten URLs.<br />
            <span style={{ background: 'var(--gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Track everything.
            </span>
          </h1>

          <p style={{ fontSize: 18, color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: 40 }}>
            Create short, memorable links and understand exactly how your audience engages with them.
            Built for marketers, developers, and creators.
          </p>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to={user ? '/dashboard' : '/signup'}>
              <button className="btn btn-primary" style={{ padding: '14px 32px', fontSize: 16 }}>
                {user ? 'Go to Dashboard →' : 'Get Started Free →'}
              </button>
            </Link>
            {!user && (
              <Link to="/login">
                <button className="btn btn-secondary" style={{ padding: '14px 32px', fontSize: 16 }}>
                  Sign In
                </button>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 24px' }}>
        <h2 style={{ textAlign: 'center', fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 8 }}>
          Everything you need
        </h2>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: 48 }}>
          A complete link management platform in one place.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
          {features.map((f) => (
            <div key={f.title} className="card" style={{
              transition: 'transform 0.2s, border-color 0.2s',
            }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
            >
              <div style={{ fontSize: 28, marginBottom: 12 }}>{f.icon}</div>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>{f.title}</h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section style={{
          textAlign: 'center', padding: '80px 24px',
          background: 'var(--bg-card)', borderTop: '1px solid var(--border-subtle)',
        }}>
          <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 12 }}>
            Ready to get started?
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 32 }}>
            Free to use. No credit card required.
          </p>
          <Link to="/signup">
            <button className="btn btn-primary" style={{ padding: '14px 40px', fontSize: 16 }}>
              Create Free Account →
            </button>
          </Link>
        </section>
      )}

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--border-subtle)',
        padding: '24px',
        textAlign: 'center',
        fontSize: 12,
        color: 'var(--text-dim)',
      }}>
        <p>SnapURL — This project is a part of a hackathon run by <a href="https://katomaran.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>https://katomaran.com</a></p>
      </footer>
    </div>
  );
};

export default HomePage;
