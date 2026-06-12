import { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import api from '../api/axios';

const BASE = 'http://127.0.0.1:8000';

const RecruiterProfile = () => {
  const { user, setUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ first_name: user?.first_name || '', last_name: user?.last_name || '', phone: user?.phone || '' });
  const [message, setMessage] = useState({ text: '', type: '' });
  const avatarRef = useRef();

  const showMsg = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 4000);
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    const { data } = await api.patch('/auth/profile/', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    setUser(data);
    showMsg('Profile picture updated.');
  };

  const handleAvatarDelete = async () => {
    try {
      const { data } = await api.delete('/auth/avatar/delete/');
      setUser(data);
      showMsg('Profile picture removed.');
    } catch {
      showMsg('Delete failed.', 'error');
    }
  };

  const handleSave = async () => {
    const { data } = await api.patch('/auth/profile/', form);
    setUser(data);
    setEditing(false);
    showMsg('Profile updated successfully.');
  };

  return (
    <Layout title="My Profile">
      {message.text && <div className={message.type === 'error' ? 'alert-error' : 'alert-success'}>{message.text}</div>}

      <div className="card">
        <div style={s.profileTop}>
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div style={s.avatarWrap} onClick={() => avatarRef.current.click()}>
              {user?.avatar
                ? <img src={`${BASE}${user.avatar}`} alt="avatar" style={s.avatarImg} />
                : <div style={s.avatarPlaceholder}>{user?.username?.charAt(0).toUpperCase()}</div>
              }
              <div style={s.avatarOverlay}><Icon name="camera" size={14} /></div>
              <input ref={avatarRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarChange} />
            </div>
            {user?.avatar && (
              <button className="btn-danger" style={s.avatarDeleteBtn} onClick={handleAvatarDelete} title="Remove photo">
                <Icon name="trash" size={13} />
              </button>
            )}
          </div>

          <div style={s.profileInfo}>
            <div style={s.nameRow}>
              <h2 style={{ margin: 0 }}>{user?.username}</h2>
              <span className="badge" style={{ background: '#f0fdf4', color: '#16a34a' }}>{user?.role}</span>
            </div>
            <p style={{ color: '#667085', margin: '4px 0' }}>{user?.email}</p>
            {(user?.first_name || user?.last_name) && (
              <p style={{ color: '#344054', marginTop: '4px' }}>{user?.first_name} {user?.last_name}</p>
            )}
            {user?.phone && (
              <p style={{ color: '#667085', fontSize: '13px', display: 'flex', alignItems: 'center', gap: 5 }}>
                <Icon name="phone" size={14} /> {user.phone}
              </p>
            )}
          </div>

          <button className="btn-primary" style={s.editBtn} onClick={() => setEditing(!editing)}>
            {editing ? 'Cancel' : <><Icon name="edit" size={16} /> Edit</>}
          </button>
        </div>

        {editing && (
          <div style={{ marginTop: '1.5rem', borderTop: '1px solid #e6eaf0', paddingTop: '1.25rem' }}>
            <div className="form-row">
              <div className="form-group">
                <label>First Name</label>
                <input value={form.first_name} onChange={e => setForm({ ...form, first_name: e.target.value })} placeholder="First name" />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input value={form.last_name} onChange={e => setForm({ ...form, last_name: e.target.value })} placeholder="Last name" />
              </div>
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="Phone number" />
            </div>
            <button className="btn-primary" onClick={handleSave}>Save Changes</button>
          </div>
        )}
      </div>
    </Layout>
  );
};

const s = {
  profileTop: { display: 'flex', alignItems: 'flex-start', gap: '1.25rem', flexWrap: 'wrap' },
  avatarWrap: { position: 'relative', cursor: 'pointer' },
  avatarImg: { width: 90, height: 90, borderRadius: '50%', objectFit: 'cover', border: '3px solid #e6eaf0' },
  avatarPlaceholder: { width: 90, height: 90, borderRadius: '50%', background: '#16a34a', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 700, border: '3px solid #e6eaf0' },
  avatarOverlay: { position: 'absolute', bottom: 4, right: 4, background: '#111827', color: '#fff', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  avatarDeleteBtn: { position: 'absolute', top: -6, right: -6, padding: '3px 5px', minHeight: 'unset', borderRadius: '50%', width: 24, height: 24 },
  profileInfo: { flex: 1, minWidth: 0 },
  nameRow: { display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' },
  editBtn: { marginLeft: 'auto', flexShrink: 0 },
};

export default RecruiterProfile;
