import React, { useState, useEffect, useCallback } from 'react';
import { urlsAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import UrlCard from '../components/UrlCard';
import CreateUrlModal from '../components/CreateUrlModal';

const StatCard = ({ icon, label, value, accent }) => (
  <div className="card" style={{ flex: 1, minWidth: 140, position: 'relative', overflow: 'hidden' }}>
    <div style={{ fontSize: 22, marginBottom: 8 }}>{icon}</div>
    <div style={{
      fontSize: 28, fontWeight: 800, fontFamily: 'var(--font-mono)',
      color: accent ? 'var(--accent)' : 'var(--text)',
      letterSpacing: '-0.04em', lineHeight: 1,
    }}>{value}</div>
    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
  </div>
);

const DashboardPage = ({ addToast }) => {
  const { user } = useAuth();
  const [urls, setUrls] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  const fetchUrls = useCallback(async (page = 1, q = search) => {
    setLoading(true);
    try {
      const { data } = await urlsAPI.getAll({ page, limit: 10, search: q });
      setUrls(data.data.urls);
      setPagination(data.data.pagination);
    } catch {
      addToast('Failed to load URLs', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, addToast]);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await urlsAPI.getStats();
      setStats(data.data);
    } catch {}
  }, []);

  useEffect(() => { fetchUrls(1); fetchStats(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    fetchUrls(1, searchInput);
  };

  const handleCreated = (newUrl) => {
    setUrls((prev) => [newUrl, ...prev]);
    fetchStats();
  };

  const handleDelete = (id) => {
    setUrls((prev) => prev.filter((u) => u._id !== id));
    fetchStats();
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 4 }}>
            Dashboard
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
            Welcome back, <span style={{ color: 'var(--text)', fontWeight: 600 }}>{user?.name}</span>
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setShowModal(true)}
          style={{ fontSize: 14 }}
        >
          ⚡ New Short URL
        </button>
      </div>

      {/* Stats Row */}
      {stats && (
        <div style={{ display: 'flex', gap: 16, marginBottom: 32, flexWrap: 'wrap' }}>
          <StatCard icon="🔗" label="Total Links" value={stats.totalUrls} />
          <StatCard icon="👆" label="Total Clicks" value={stats.totalClicks.toLocaleString()} accent />
          <StatCard icon="🔥" label="Top Link Clicks" value={stats.topUrls?.[0]?.clicks ?? 0} />
        </div>
      )}

      {/* Search */}
      <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
        <input
          className="input"
          placeholder="Search URLs..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          style={{ flex: 1, maxWidth: 400 }}
        />
        <button type="submit" className="btn btn-secondary" style={{ padding: '10px 20px' }}>Search</button>
        {search && (
          <button type="button" className="btn btn-ghost" onClick={() => { setSearch(''); setSearchInput(''); fetchUrls(1, ''); }}>
            Clear
          </button>
        )}
      </form>

      {/* URL List */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '80px 0' }}>
          <div className="spinner" style={{ width: 36, height: 36 }} />
        </div>
      ) : urls.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '80px 24px',
          background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)',
          border: '1px dashed var(--border)',
        }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>⚡</div>
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>No URLs yet</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24 }}>
            {search ? 'No results match your search.' : 'Create your first short URL to get started.'}
          </p>
          {!search && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              ⚡ Create First URL
            </button>
          )}
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {urls.map((url) => (
              <UrlCard key={url._id} url={url} onDelete={handleDelete} addToast={addToast} />
            ))}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 32 }}>
              <button
                className="btn btn-secondary btn-sm"
                disabled={pagination.page <= 1}
                onClick={() => fetchUrls(pagination.page - 1)}
              >← Prev</button>
              <span style={{ padding: '6px 16px', fontSize: 13, color: 'var(--text-muted)' }}>
                {pagination.page} / {pagination.pages}
              </span>
              <button
                className="btn btn-secondary btn-sm"
                disabled={pagination.page >= pagination.pages}
                onClick={() => fetchUrls(pagination.page + 1)}
              >Next →</button>
            </div>
          )}
        </>
      )}

      {showModal && (
        <CreateUrlModal
          onClose={() => setShowModal(false)}
          onCreated={handleCreated}
          addToast={addToast}
        />
      )}
    </div>
  );
};

export default DashboardPage;
