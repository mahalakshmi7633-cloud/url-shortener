import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { urlsAPI } from '../utils/api';
import { formatDistanceToNow } from 'date-fns';

const UrlCard = ({ url, onDelete, addToast }) => {
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const shortUrl = url.shortUrl || `${process.env.REACT_APP_BASE_URL || 'http://localhost:5000'}/r/${url.shortCode}`;
  const isExpired = url.isExpired || (url.expiresAt && new Date() > new Date(url.expiresAt));

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      addToast('Copied to clipboard!', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      addToast('Failed to copy', 'error');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this short URL? This action cannot be undone.')) return;
    setDeleting(true);
    try {
      await urlsAPI.delete(url._id);
      addToast('URL deleted', 'success');
      onDelete(url._id);
    } catch {
      addToast('Failed to delete', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const domain = (() => {
    try { return new URL(url.originalUrl).hostname; } catch { return url.originalUrl; }
  })();

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-lg)',
      padding: '20px 24px',
      transition: 'border-color 0.2s, box-shadow 0.2s',
      position: 'relative',
      overflow: 'hidden',
    }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--border)';
        e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.3)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--border-subtle)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Status line */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 2,
        background: isExpired ? 'var(--error)' : 'var(--gradient)',
        opacity: isExpired ? 0.6 : 0.8,
      }} />

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
        {/* Favicon */}
        <div style={{
          width: 36, height: 36, borderRadius: 8, background: 'var(--bg-elevated)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, overflow: 'hidden', border: '1px solid var(--border-subtle)',
          marginTop: 2,
        }}>
          <img
            src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
            alt=""
            style={{ width: 20, height: 20 }}
            onError={(e) => { e.target.style.display = 'none'; e.target.parentNode.textContent = '🔗'; }}
          />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Short URL row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
            <a
              href={shortUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 15, fontWeight: 700,
                color: 'var(--accent)',
                letterSpacing: '-0.01em',
              }}
            >
              {shortUrl.replace(/^https?:\/\//, '')}
            </a>
            {isExpired && <span className="badge badge-error">Expired</span>}
            {url.customAlias && <span className="badge badge-accent">Custom</span>}
          </div>

          {/* Original URL */}
          <div className="truncate" style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: '100%', marginBottom: 12 }}>
            {url.originalUrl}
          </div>

          {/* Stats row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
            <Stat icon="👆" value={url.clicks} label="clicks" accent />
            <Stat icon="📅" value={formatDistanceToNow(new Date(url.createdAt), { addSuffix: true })} />
            {url.lastVisited && (
              <Stat icon="🕐" value={formatDistanceToNow(new Date(url.lastVisited), { addSuffix: true })} label="last visit" />
            )}
            {url.expiresAt && !isExpired && (
              <Stat icon="⏳" value={formatDistanceToNow(new Date(url.expiresAt), { addSuffix: true })} label="expires" />
            )}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 6, flexShrink: 0, alignItems: 'center' }}>
          <button
            className="btn btn-ghost btn-sm"
            onClick={handleCopy}
            title="Copy short URL"
            style={{ color: copied ? 'var(--success)' : undefined }}
          >
            {copied ? '✓' : '⎘'}
          </button>

          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setShowQR(!showQR)}
            title="Show QR code"
            style={{ color: showQR ? 'var(--accent)' : undefined }}
          >
            ◫
          </button>

          <Link to={`/analytics/${url._id}`}>
            <button className="btn btn-ghost btn-sm" title="View analytics">📊</button>
          </Link>

          <button
            className="btn btn-ghost btn-sm"
            onClick={handleDelete}
            disabled={deleting}
            title="Delete"
            style={{ color: 'var(--error)' }}
          >
            {deleting ? <div className="spinner" style={{ width: 12, height: 12 }} /> : '🗑'}
          </button>
        </div>
      </div>

      {/* QR Code Panel */}
      {showQR && (
        <div style={{
          marginTop: 16, padding: 16,
          background: 'var(--bg-elevated)', borderRadius: 10,
          display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap',
        }}>
          <div style={{ background: 'white', padding: 8, borderRadius: 8, display: 'inline-block' }}>
            <QRCodeSVG value={shortUrl} size={100} level="M" />
          </div>
          <div>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>
              Scan to visit this link
            </p>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                const svgEl = document.querySelector(`[data-qr="${url._id}"]`);
                if (svgEl) {
                  // Simple download approach
                  const svgData = new XMLSerializer().serializeToString(svgEl);
                  const blob = new Blob([svgData], { type: 'image/svg+xml' });
                  const link = document.createElement('a');
                  link.href = URL.createObjectURL(blob);
                  link.download = `qr-${url.shortCode}.svg`;
                  link.click();
                }
                addToast('QR code downloaded!', 'success');
              }}
            >
              Download QR
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const Stat = ({ icon, value, label, accent }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: accent ? 'var(--text)' : 'var(--text-muted)' }}>
    <span>{icon}</span>
    <span style={{ fontWeight: accent ? 700 : 400, color: accent ? 'var(--text)' : undefined, fontFamily: accent ? 'var(--font-mono)' : undefined }}>
      {value}
    </span>
    {label && <span style={{ color: 'var(--text-dim)' }}>{label}</span>}
  </div>
);

export default UrlCard;
