import React, { useState } from 'react';
import { urlsAPI } from '../utils/api';

const CreateUrlModal = ({ onClose, onCreated, addToast }) => {
  const [form, setForm] = useState({
    originalUrl: '', customAlias: '', expiresAt: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.originalUrl) {
      e.originalUrl = 'URL is required';
    } else {
      try {
        const u = new URL(form.originalUrl);
        if (!['http:', 'https:'].includes(u.protocol)) e.originalUrl = 'URL must start with http:// or https://';
      } catch {
        e.originalUrl = 'Please enter a valid URL';
      }
    }
    if (form.customAlias && !/^[a-zA-Z0-9_-]{3,20}$/.test(form.customAlias)) {
      e.customAlias = 'Alias: 3-20 chars, letters/numbers/hyphens/underscores only';
    }
    if (form.expiresAt && new Date(form.expiresAt) <= new Date()) {
      e.expiresAt = 'Expiry date must be in the future';
    }
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) return setErrors(errs);
    setLoading(true);
    setErrors({});
    try {
      const payload = { originalUrl: form.originalUrl };
      if (form.customAlias) payload.customAlias = form.customAlias;
      if (form.expiresAt) payload.expiresAt = form.expiresAt;
      const { data } = await urlsAPI.create(payload);
      addToast('Short URL created!', 'success');
      onCreated(data.data);
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create URL';
      setErrors({ general: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
    }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="card" style={{
        width: '100%', maxWidth: 520,
        boxShadow: 'var(--shadow-glow)',
        animation: 'slideIn 0.25s ease',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800 }}>Create Short URL</h2>
          <button className="btn btn-ghost" onClick={onClose} style={{ fontSize: 18, padding: '4px 8px' }}>✕</button>
        </div>

        {errors.general && (
          <div style={{
            padding: '10px 14px', borderRadius: 8, marginBottom: 16,
            background: 'var(--error-bg)', border: '1px solid rgba(255,91,91,0.3)',
            color: 'var(--error)', fontSize: 13,
          }}>{errors.general}</div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="input-group">
            <label>Destination URL *</label>
            <input
              className={`input ${errors.originalUrl ? 'error' : ''}`}
              type="text"
              placeholder="https://example.com/very/long/url"
              value={form.originalUrl}
              onChange={(e) => setForm({ ...form, originalUrl: e.target.value })}
              autoFocus
            />
            {errors.originalUrl && <span className="error-msg">{errors.originalUrl}</span>}
          </div>

          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            style={{
              background: 'none', border: '1px dashed var(--border)', borderRadius: 8,
              color: 'var(--text-muted)', fontSize: 12, padding: '8px',
              display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center',
            }}
          >
            <span style={{ transform: showAdvanced ? 'rotate(180deg)' : 'none', display: 'inline-block', transition: '0.2s' }}>▼</span>
            Advanced Options
          </button>

          {showAdvanced && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: '16px', background: 'var(--bg-elevated)', borderRadius: 10 }}>
              <div className="input-group">
                <label>Custom Alias (optional)</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 0, background: 'var(--bg-elevated)', borderRadius: 8, border: `1px solid ${errors.customAlias ? 'var(--error)' : 'var(--border)'}` }}>
                  <span style={{ padding: '12px 12px', color: 'var(--text-dim)', fontSize: 12, fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap', borderRight: '1px solid var(--border)' }}>
                    /r/
                  </span>
                  <input
                    style={{ background: 'none', border: 'none', outline: 'none', padding: '12px 14px', color: 'var(--text)', fontSize: 14, fontFamily: 'var(--font-mono)', flex: 1 }}
                    placeholder="my-link"
                    value={form.customAlias}
                    onChange={(e) => setForm({ ...form, customAlias: e.target.value })}
                  />
                </div>
                {errors.customAlias && <span className="error-msg">{errors.customAlias}</span>}
              </div>

              <div className="input-group">
                <label>Expires At (optional)</label>
                <input
                  className={`input ${errors.expiresAt ? 'error' : ''}`}
                  type="datetime-local"
                  value={form.expiresAt}
                  min={new Date().toISOString().slice(0, 16)}
                  onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                  style={{ colorScheme: 'dark' }}
                />
                {errors.expiresAt && <span className="error-msg">{errors.expiresAt}</span>}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} style={{ flex: 1, justifyContent: 'center' }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 2, justifyContent: 'center' }}>
              {loading ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Creating...</> : '⚡ Create Short URL'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateUrlModal;
