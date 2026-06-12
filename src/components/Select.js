import { useState, useRef, useEffect } from 'react';
import Icon from './Icon';

const Select = ({ value, onChange, options, placeholder = 'Select...', style }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef();

  const selected = options.find(o => String(o.value) === String(value));

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSelect = (val) => {
    onChange({ target: { value: val } });
    setOpen(false);
  };

  return (
    <div ref={ref} style={{ position: 'relative', width: '100%', ...style }}>
      <div onClick={() => setOpen(o => !o)} style={{ ...s.trigger, borderColor: open ? '#2563eb' : '#d8dee8', boxShadow: open ? '0 0 0 3px rgba(37,99,235,0.12)' : 'none' }}>
        <span style={{ color: selected ? '#172033' : '#98a2b3', fontSize: 14, flex: 1 }}>
          {selected ? selected.label : placeholder}
        </span>
        <span style={{ ...s.arrow, transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}>
          <Icon name="chevronDown" size={16} />
        </span>
      </div>

      {open && (
        <div style={s.dropdown}>
          {!value && (
            <div style={{ ...s.option, color: '#98a2b3' }} onClick={() => handleSelect('')}>
              {placeholder}
            </div>
          )}
          {options.map((opt, i) => (
            <div key={i} onClick={() => handleSelect(opt.value)}
              className="select-option"
              style={{ ...s.option, background: String(opt.value) === String(value) ? '#eff6ff' : '#fff', color: String(opt.value) === String(value) ? '#1d4ed8' : '#172033', fontWeight: String(opt.value) === String(value) ? 600 : 400 }}>
              {String(opt.value) === String(value) && <Icon name="check" size={14} />}
              {opt.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const s = {
  trigger: {
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '0.68rem 0.78rem',
    border: '1px solid #d8dee8', borderRadius: 8,
    background: '#fff', cursor: 'pointer',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    userSelect: 'none',
  },
  arrow: { color: '#667085', flexShrink: 0, transition: 'transform 0.2s', display: 'flex' },
  dropdown: {
    position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0,
    background: '#fff', border: '1px solid #e6eaf0',
    borderRadius: 8, boxShadow: '0 8px 24px rgba(16,24,40,0.12)',
    zIndex: 200, maxHeight: 240, overflowY: 'auto',
    scrollbarWidth: 'none',
  },
  option: {
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '0.6rem 0.85rem', fontSize: 14,
    cursor: 'pointer', transition: 'background 0.15s',
  },
};

export default Select;
