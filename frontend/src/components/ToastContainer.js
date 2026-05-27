import React from 'react';

const ICONS = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
  warning: '⚠',
};

const COLORS = {
  success: '#22d3a5',
  error: '#ff5b5b',
  info: '#6c63ff',
  warning: '#ffa847',
};

const ToastContainer = ({ toasts, removeToast }) => {
  if (!toasts.length) return null;
  return (
    <div className="toast">
      {toasts.map((t) => (
        <div key={t.id} className={`toast-item ${t.type}`} onClick={() => removeToast(t.id)} style={{ cursor: 'pointer' }}>
          <span style={{
            width: 22, height: 22, borderRadius: '50%',
            background: `${COLORS[t.type]}22`,
            color: COLORS[t.type],
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 700, flexShrink: 0,
          }}>
            {ICONS[t.type]}
          </span>
          <span style={{ fontSize: 13, color: 'var(--text)', flex: 1 }}>{t.message}</span>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
