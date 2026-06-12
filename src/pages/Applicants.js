import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';
import Icon from '../components/Icon';

const STATUS_COLORS = { applied: '#2563eb', shortlisted: '#16a34a', rejected: '#dc2626', interview: '#d97706' };

const Applicants = () => {
  const { jobId } = useParams();
  const [applications, setApplications] = useState([]);
  const [jobTitle, setJobTitle] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get(`/jobs/${jobId}/`).then(({ data }) => setJobTitle(data.title));
    api.get(`/jobs/${jobId}/applications/`).then(({ data }) => setApplications(data));
  }, [jobId]);

  const updateStatus = async (appId, newStatus) => {
    try {
      const { data } = await api.patch(`/jobs/applications/${appId}/status/`, { status: newStatus });
      setApplications(applications.map(a => a.id === appId ? data : a));
      setMessage(`Status updated to "${newStatus}".`);
    } catch {
      setMessage('Failed to update status.');
    }
  };

  return (
    <Layout title="Applicants">
      <p style={{ color: '#667085', marginBottom: '1.5rem' }}>{jobTitle}</p>
      {message && <div className="alert-success">{message}</div>}
      {applications.length === 0 && <p style={{ textAlign: 'center', color: '#98a2b3', padding: '3rem' }}>No applicants yet.</p>}
      {applications.map(app => (
        <div key={app.id} className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem', gap: '1rem' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px' }}>{app.candidate?.username}</h3>
              <p style={{ color: '#667085', fontSize: '13px', margin: '4px 0' }}>{app.candidate?.email}</p>
              {app.candidate?.headline && <p style={{ color: '#475467', fontSize: '14px', margin: 0 }}>{app.candidate.headline}</p>}
            </div>
            <span className="badge" style={{ background: STATUS_COLORS[app.status] || '#667085', color: '#fff' }}>{app.status}</span>
          </div>
          {app.candidate?.skills?.length > 0 && (
            <div className="tag-container" style={{ marginBottom: '0.75rem' }}>
              {app.candidate.skills.map(s => <span key={s.id} className="tag">{s.name}</span>)}
            </div>
          )}
          {app.cover_letter && <p style={{ fontSize: '14px', color: '#475467', marginBottom: '0.5rem' }}><strong>Cover Letter:</strong> {app.cover_letter}</p>}
          <p style={{ fontSize: '12px', color: '#667085', marginBottom: '0.75rem' }}>Applied: {new Date(app.applied_at).toLocaleDateString()}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '13px', color: '#667085' }}>Update:</span>
            {['shortlisted', 'interview', 'rejected'].map(st => (
              <button key={st} style={{ padding: '4px 12px', background: STATUS_COLORS[st], color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', opacity: app.status === st ? 1 : 0.72 }}
                onClick={() => updateStatus(app.id, st)}>{st}</button>
            ))}
            {app.candidate?.resumes?.filter(r => r.is_active).map(r => (
              <a key={r.id} href={`http://127.0.0.1:8000${r.file}`} target="_blank" rel="noreferrer" style={{ padding: '4px 10px', background: '#fff', border: '1px solid #d8dee8', borderRadius: '8px', fontSize: '13px', color: '#344054', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Icon name="fileText" size={15} /> Resume
              </a>
            ))}
          </div>
        </div>
      ))}
    </Layout>
  );
};

export default Applicants;
