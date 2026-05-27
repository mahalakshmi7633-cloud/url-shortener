import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { QRCodeSVG } from 'qrcode.react';
import { urlsAPI } from '../utils/api';
import { format, parseISO } from 'date-fns';

const COLORS = ['#6c63ff', '#22d3a5', '#ffa847', '#ff5b5b', '#a855f7', '#38bdf8'];

const StatBox = ({ label, value, sub }) => (
  <div className="card" style={{ flex: 1, minWidth: 140 }}>
    <div style={{ fontSize: 26, fontWeight: 800, fontFamily: 'var(--font-mono)', letterSpacing: '-0.04em', color: 'var(--accent)' }}>
      {value}
    </div>
    <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 4 }}>
      {label}
    </div>
    {sub && <div style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 2 }}>{sub}</div>}
  </div>
);

const AnalyticsPage = ({ addToast }) => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data: res } = await urlsAPI.getAnalytics(id);
        setData(res.data);
      } catch {
        addToast('Failed to load analytics', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '120px 0' }}>
      <div className="spinner" style={{ width: 40, height: 40 }} />
    </div>
  );

  if (!data) return (
    <div style={{ textAlign: 'center', padding: '80px 24px' }}>
      <h2>URL not found</h2>
      <Link to="/dashboard" className="btn btn-secondary" style={{ marginTop: 16 }}>← Back</Link>
    </div>
  );

  const { url, analytics } = data;
  const shortUrl = url.shortUrl;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    addToast('Copied!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const chartData = analytics.dailyTrend.map((d) => ({
    date: d.date,
    label: format(parseISO(d.date), 'MMM d'),
    clicks: d.clicks,
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 14px', fontSize: 12 }}>
        <p style={{ color: 'var(--text-muted)' }}>{label}</p>
        <p style={{ color: 'var(--accent)', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{payload[0].value} clicks</p>
      </div>
    );
  };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <Link to="/dashboard" style={{ fontSize: 13, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4, marginBottom: 16 }}>
          ← Back to Dashboard
        </Link>
        <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 8 }}>
          Link Analytics
        </h1>
      </div>

      {/* URL Info Card */}
      <div className="card" style={{ marginBottom: 24, boxShadow: 'var(--shadow-glow)' }}>
        <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div style={{ background: 'white', padding: 6, borderRadius: 8 }}>
            <QRCodeSVG value={shortUrl} size={80} level="M" />
          </div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
              <a href={shortUrl} target="_blank" rel="noopener noreferrer"
                style={{ fontSize: 18, fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--accent)' }}>
                {shortUrl.replace(/^https?:\/\//, '')}
              </a>
              {url.customAlias && <span className="badge badge-accent">Custom</span>}
              {url.isExpired && <span className="badge badge-error">Expired</span>}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 10, wordBreak: 'break-all' }}>
              → {url.originalUrl}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn btn-secondary btn-sm" onClick={handleCopy} style={{ color: copied ? 'var(--success)' : undefined }}>
                {copied ? '✓ Copied' : '⎘ Copy Link'}
              </button>
              <a href={url.originalUrl} target="_blank" rel="noopener noreferrer">
                <button className="btn btn-ghost btn-sm">↗ Visit Original</button>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
        <StatBox label="Total Clicks" value={analytics.totalClicks.toLocaleString()} />
        <StatBox
          label="Last Visited"
          value={analytics.lastVisited ? format(new Date(analytics.lastVisited), 'MMM d, yyyy') : '—'}
          sub={analytics.lastVisited ? format(new Date(analytics.lastVisited), 'h:mm a') : 'Never visited'}
        />
        <StatBox
          label="Created"
          value={format(new Date(url.createdAt), 'MMM d, yyyy')}
        />
        {url.expiresAt && (
          <StatBox
            label="Expires"
            value={format(new Date(url.expiresAt), 'MMM d, yyyy')}
            sub={url.isExpired ? 'Expired' : 'Active'}
          />
        )}
      </div>

      {/* Area Chart */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 20 }}>
          Daily Clicks — Last 30 Days
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="clickGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6c63ff" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6c63ff" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
            <XAxis dataKey="label" tick={{ fill: 'var(--text-dim)', fontSize: 11 }} tickLine={false} interval={4} />
            <YAxis tick={{ fill: 'var(--text-dim)', fontSize: 11 }} tickLine={false} allowDecimals={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="clicks" stroke="#6c63ff" strokeWidth={2} fill="url(#clickGrad)" dot={false} activeDot={{ r: 4, fill: '#6c63ff' }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Bottom Grid: Pie Charts + Recent Visits */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20, marginBottom: 24 }}>
        {/* Browser breakdown */}
        {analytics.browsers.length > 0 && (
          <div className="card">
            <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>Browsers</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={analytics.browsers} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={70} paddingAngle={3}>
                  {analytics.browsers.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => [v, 'clicks']} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* OS breakdown */}
        {analytics.operatingSystems.length > 0 && (
          <div className="card">
            <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>Operating Systems</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={analytics.operatingSystems} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={70} paddingAngle={3}>
                  {analytics.operatingSystems.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => [v, 'clicks']} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Recent Visits Table */}
      {analytics.recentVisits.length > 0 && (
        <div className="card">
          <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>
            Recent Visit History
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr>
                  {['Timestamp', 'Browser', 'OS', 'Device', 'Referer'].map((h) => (
                    <th key={h} style={{ textAlign: 'left', padding: '8px 12px', color: 'var(--text-dim)', fontWeight: 600, borderBottom: '1px solid var(--border-subtle)', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {analytics.recentVisits.map((v, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>
                      {format(new Date(v.timestamp), 'MMM d, h:mm a')}
                    </td>
                    <td style={{ padding: '10px 12px' }}>{v.browser}</td>
                    <td style={{ padding: '10px 12px' }}>{v.os}</td>
                    <td style={{ padding: '10px 12px' }}>{v.device || 'Desktop'}</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', maxWidth: 180 }}>
                      <span className="truncate" style={{ display: 'block' }}>{v.referer || '—'}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalyticsPage;
