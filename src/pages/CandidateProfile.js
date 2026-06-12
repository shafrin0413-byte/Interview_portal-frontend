import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import api from '../api/axios';

const BASE = 'http://127.0.0.1:8000';

const SectionTitle = ({ icon, children }) => (
  <h3 style={s.sectionTitle}><Icon name={icon} size={18} /> {children}</h3>
);

const CandidateProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [resumeFile, setResumeFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const avatarRef = useRef();

  useEffect(() => {
    api.get('/candidates/profile/').then(({ data }) => {
      setProfile(data);
      setForm({ headline: data.headline, bio: data.bio, location: data.location, linkedin: data.linkedin, github: data.github });
    });
  }, []);

  const showMsg = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 4000);
  };

  const handleSave = async () => {
    const { data } = await api.patch('/candidates/profile/', form);
    setProfile(data);
    setEditing(false);
    showMsg('Profile updated successfully.');
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    const { data } = await api.patch('/candidates/profile/', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    setProfile(data);
    showMsg('Profile picture updated.');
  };

  const handleResumeUpload = async () => {
    if (!resumeFile) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', resumeFile);
    try {
      const { data } = await api.post('/candidates/resume/upload/', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setProfile(data);
      showMsg('Resume uploaded and parsed successfully!');
    } catch {
      showMsg('Upload failed. Please try again.', 'error');
    }
    setUploading(false);
    setResumeFile(null);
  };

  const handleResumeDelete = async (id) => {
    try {
      await api.delete(`/candidates/resume/${id}/delete/`);
      const { data } = await api.get('/candidates/profile/');
      setProfile(data);
      showMsg('Resume deleted.');
    } catch {
      showMsg('Delete failed.', 'error');
    }
  };

  const handleAvatarDelete = async () => {
    try {
      const { data } = await api.delete('/candidates/avatar/delete/');
      setProfile(data);
      showMsg('Profile picture removed.');
    } catch {
      showMsg('Delete failed.', 'error');
    }
  };

  if (!profile) return <Layout title="My Profile"><div style={{ textAlign: 'center', padding: '3rem' }}>Loading...</div></Layout>;

  return (
    <Layout title="My Profile">
      {message.text && <div className={message.type === 'error' ? 'alert-error' : 'alert-success'}>{message.text}</div>}

      <div className="card">
        <div style={s.profileTop}>
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div style={s.avatarWrap} onClick={() => avatarRef.current.click()}>
              {profile.avatar
                ? <img src={`${BASE}${profile.avatar}`} alt="avatar" style={s.avatarImg} />
                : <div style={s.avatarPlaceholder}>{user?.username?.charAt(0).toUpperCase()}</div>
              }
              <div style={s.avatarOverlay}><Icon name="camera" size={14} /></div>
              <input ref={avatarRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarChange} />
            </div>
            {profile.avatar && (
              <button className="btn-danger" style={s.avatarDeleteBtn} onClick={handleAvatarDelete} title="Remove photo">
                <Icon name="trash" size={13} />
              </button>
            )}
          </div>

          <div style={s.profileInfo}>
            <div style={s.nameRow}>
              <h2 style={{ margin: 0 }}>{profile.username}</h2>
              <span className="badge" style={{ background: '#eff6ff', color: '#1d4ed8' }}>{user?.role}</span>
            </div>
            <p style={{ color: '#667085', margin: '4px 0' }}>{profile.email}</p>
            {profile.headline && <p style={{ color: '#344054', marginTop: '4px' }}>{profile.headline}</p>}
            {profile.location && <p style={{ color: '#667085', fontSize: '13px', display: 'flex', alignItems: 'center', gap: 5 }}><Icon name="mapPin" size={14} /> {profile.location}</p>}
          </div>

          <button className="btn-primary" style={s.editBtn} onClick={() => setEditing(!editing)}>
            {editing ? 'Cancel' : <><Icon name="edit" size={16} /> Edit</>}
          </button>
        </div>

        {editing && (
          <div style={{ marginTop: '1.5rem', borderTop: '1px solid #e6eaf0', paddingTop: '1.25rem' }}>
            <div className="form-row">
              <div className="form-group">
                <label>Headline</label>
                <input placeholder="e.g. Full Stack Developer" value={form.headline || ''} onChange={e => setForm({ ...form, headline: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Location</label>
                <input placeholder="e.g. New York, USA" value={form.location || ''} onChange={e => setForm({ ...form, location: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label>Bio</label>
              <textarea rows="3" placeholder="Tell us about yourself..." value={form.bio || ''} onChange={e => setForm({ ...form, bio: e.target.value })} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>LinkedIn URL</label>
                <input placeholder="https://linkedin.com/in/..." value={form.linkedin || ''} onChange={e => setForm({ ...form, linkedin: e.target.value })} />
              </div>
              <div className="form-group">
                <label>GitHub URL</label>
                <input placeholder="https://github.com/..." value={form.github || ''} onChange={e => setForm({ ...form, github: e.target.value })} />
              </div>
            </div>
            <button className="btn-primary" onClick={handleSave}>Save Changes</button>
          </div>
        )}

        {!editing && (profile.bio || profile.linkedin || profile.github) && (
          <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #e6eaf0' }}>
            {profile.bio && <p style={{ color: '#475467', fontSize: '14px', marginBottom: '0.5rem' }}>{profile.bio}</p>}
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noreferrer" style={s.socialLink}><Icon name="link" size={15} /> LinkedIn</a>}
              {profile.github && <a href={profile.github} target="_blank" rel="noreferrer" style={s.socialLink}><Icon name="link" size={15} /> GitHub</a>}
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <SectionTitle icon="fileText">Resume</SectionTitle>
        <div style={s.resumeRow}>
          <label style={s.fileLabel}>
            <input type="file" accept=".pdf,.docx" style={{ display: 'none' }} onChange={e => setResumeFile(e.target.files[0])} />
            <span style={s.fileBtn}><Icon name="folder" size={16} /> {resumeFile ? resumeFile.name : 'Choose PDF or DOCX'}</span>
          </label>
          <button className="btn-primary" onClick={handleResumeUpload} disabled={uploading || !resumeFile}>
            {uploading ? 'Uploading...' : 'Upload'}
          </button>
        </div>
        {profile.resumes?.filter(r => r.is_active).map(r => (
          <div key={r.id} style={{ marginTop: '0.75rem', fontSize: '14px', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Icon name="check" size={16} />
            <a href={`${BASE}${r.file}`} target="_blank" rel="noreferrer">View Active Resume</a>
            <span style={{ color: '#667085', fontSize: '12px' }}>uploaded {new Date(r.uploaded_at).toLocaleDateString()}</span>
            <button className="btn-danger" style={{ padding: '3px 8px', minHeight: 'unset', fontSize: 12 }} onClick={() => handleResumeDelete(r.id)}>
              <Icon name="trash" size={13} /> Delete
            </button>
          </div>
        ))}
      </div>

      <div className="card">
        <SectionTitle icon="wrench">Skills</SectionTitle>
        {profile.skills?.length === 0
          ? <p style={{ color: '#98a2b3' }}>No skills extracted yet. Upload a resume.</p>
          : <div className="tag-container">{profile.skills?.map(sk => <span key={sk.id} className="tag">{sk.name}</span>)}</div>
        }
      </div>

      <div className="card">
        <SectionTitle icon="graduation">Education</SectionTitle>
        {profile.education?.length === 0
          ? <p style={{ color: '#98a2b3' }}>No education data extracted yet.</p>
          : profile.education?.map(e => (
            <div key={e.id} className="list-item">
              <strong>{e.degree}</strong> - {e.institution} {e.year && <span style={{ color: '#667085' }}>({e.year})</span>}
            </div>
          ))
        }
      </div>

      <div className="card">
        <SectionTitle icon="award">Certifications</SectionTitle>
        {profile.certifications?.length === 0
          ? <p style={{ color: '#98a2b3' }}>No certifications extracted yet.</p>
          : profile.certifications?.map(c => (
            <div key={c.id} className="list-item">
              <strong>{c.name}</strong>
              {c.issuer && <span style={{ color: '#475467' }}> — {c.issuer}</span>}
              {c.year && <span style={{ color: '#667085', fontSize: '13px' }}> ({c.year})</span>}
            </div>
          ))
        }
      </div>

      <div className="card">
        <SectionTitle icon="briefcase">Experience</SectionTitle>
        {profile.experience?.length === 0
          ? <p style={{ color: '#98a2b3' }}>No experience data extracted yet.</p>
          : profile.experience?.map(e => (
            <div key={e.id} className="list-item">
              <strong>{e.title}</strong> at {e.company}
              {e.duration && <span style={{ color: '#667085', fontSize: '13px' }}> - {e.duration}</span>}
            </div>
          ))
        }
      </div>
    </Layout>
  );
};

const s = {
  profileTop: { display: 'flex', alignItems: 'flex-start', gap: '1.25rem', flexWrap: 'wrap' },
  avatarWrap: { position: 'relative', cursor: 'pointer' },
  avatarDeleteBtn: { position: 'absolute', top: -6, right: -6, padding: '3px 5px', minHeight: 'unset', borderRadius: '50%', width: 24, height: 24 },
  avatarImg: { width: 90, height: 90, borderRadius: '50%', objectFit: 'cover', border: '3px solid #e6eaf0' },
  avatarPlaceholder: { width: 90, height: 90, borderRadius: '50%', background: '#2563eb', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 700, border: '3px solid #e6eaf0' },
  avatarOverlay: { position: 'absolute', bottom: 4, right: 4, background: '#111827', color: '#fff', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  profileInfo: { flex: 1, minWidth: 0 },
  nameRow: { display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' },
  editBtn: { marginLeft: 'auto', flexShrink: 0 },
  sectionTitle: { marginBottom: '0.75rem', fontSize: '16px', display: 'flex', alignItems: 'center', gap: '0.5rem' },
  resumeRow: { display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' },
  fileLabel: { flex: 1, cursor: 'pointer' },
  fileBtn: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.7rem 0.75rem', border: '1px dashed #b8c2d2', borderRadius: 8, fontSize: 14, color: '#475467', background: '#f8fafc', textAlign: 'center' },
  socialLink: { fontSize: '14px', display: 'inline-flex', alignItems: 'center', gap: '4px' },
};

export default CandidateProfile;
