import { useEffect } from 'react';
import Icon from './Icon';

const ICONS = { success: 'check', error: 'x', info: 'bot' };
const COLORS = {
  success: { bg: '#f0fdf4', border: '#bbf7d0', color: '#166534', icon: '#16a34a' },
  error:   { bg: '#fef2f2', border: '#fecaca', color: '#991b1b', icon: '#dc2626' },
  info:    { bg: '#eff6ff', border: '#bfdbfe', color: '#1e40af', icon: '#2563eb' },
};

const Toast = ({ toasts, remove }) => (
  <div style={s.wrap}>
    {toasts.map(t => {
      const c = COLORS[t.type] || COLORS.info;
      return (
        <div key={t.id} style={{ ...s.toast, background: c.bg, border: `1px solid ${c.border}`, color: c.color }}>
          <span style={{ color: c.icon, flexShrink: 0 }}><Icon name={ICONS[t.type] || 'bot'} size={17} /></span>
          <span style={s.msg}>{t.message}</span>
          <button onClick={() => remove(t.id)} style={{ ...s.close, color: c.color }}>
            <Icon name="x" size={14} />
          </button>
        </div>
      );
    })}
  </div>
);

export const useToast = (setToasts) => (message, type = 'success') => {
  const id = Date.now();
  setToasts(p => [...p, { id, message, type }]);
  setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 4000);
};

const s = {
  wrap: { position: 'fixed', top: 20, right: 20, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 360 },
  toast: { display: 'flex', alignItems: 'flex-start', gap: 10, padding: '0.75rem 1rem', borderRadius: 10, boxShadow: '0 8px 24px rgba(16,24,40,0.1)', fontSize: 14, animation: 'slideIn 0.25s ease' },
  msg: { flex: 1, lineHeight: 1.5 },
  close: { background: 'none', border: 'none', cursor: 'pointer', padding: 2, flexShrink: 0, minHeight: 'unset', opacity: 0.6 },
};

export default Toast;
