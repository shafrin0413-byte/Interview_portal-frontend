import { useState, useEffect } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import Select from '../components/Select';

const initialForm = {
  title: '', company: '', location: '', description: '', requirements: '',
  skills_required: '', status: 'open', work_mode: 'on-site', job_type: 'full-time',
  experience: 'fresher', salary: '', expires_at: ''
};

const STATUS_COLORS = { open: { bg: '#dcfce7', color: '#166534' }, closed: { bg: '#fee2e2', color: '#991b1b' }, draft: { bg: '#f1f5f9', color: '#475467' }, expired: { bg: '#fff7ed', color: '#c2410c' } };

const TAG_COLORS = {
  'remote': { bg: '#eff6ff', color: '#1d4ed8' },
  'hybrid': { bg: '#f0fdf4', color: '#166534' },
  'on-site': { bg: '#fef9c3', color: '#854d0e' },
  'full-time': { bg: '#f5f3ff', color: '#6d28d9' },
  'part-time': { bg: '#fff7ed', color: '#c2410c' },
  'contract': { bg: '#fdf4ff', color: '#86198f' },
  'internship': { bg: '#ecfeff', color: '#0e7490' },
  'fresher': { bg: '#f0fdf4', color: '#166534' },
  '1-2': { bg: '#eff6ff', color: '#1d4ed8' },
  '3-5': { bg: '#fff7ed', color: '#c2410c' },
  '5+': { bg: '#fdf4ff', color: '#86198f' },
};

const Tag = ({ val }) => {
  const c = TAG_COLORS[val] || { bg: '#f1f5f9', color: '#475467' };
  return <span style={{ background: c.bg, color: c.color, padding: '3px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600 }}>{val}</span>;
};

const JobManagement = () => {
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState('');
  const [expanded, setExpanded] = useState(null);

  const fetchJobs = () => api.get('/jobs/').then(({ data }) => setJobs(data));
  useEffect(() => { fetchJobs(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSelect = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) { await api.patch(`/jobs/${editId}/`, form); setMessage('Job updated.'); }
      else { await api.post('/jobs/', form); setMessage('Job created.'); }
      setForm(initialForm); setEditId(null); setShowForm(false); fetchJobs();
    } catch { setMessage('Failed to save job.'); }
  };

  const handleEdit = (job) => {
    setForm({
      title: job.title, company: job.company, location: job.location,
      description: job.description, requirements: job.requirements,
      skills_required: job.skills_required, status: job.status,
      work_mode: job.work_mode || 'on-site', job_type: job.job_type || 'full-time',
      experience: job.experience || 'fresher', salary: job.salary || '',
      expires_at: job.expires_at ? job.expires_at.slice(0, 16) : ''
    });
    setEditId(job.id); setShowForm(true); setExpanded(null);
  };

  const handleDelete = async (id) => {
    await api.delete(`/jobs/${id}/`); setMessage('Job deleted.'); fetchJobs();
  };

  return (
    <Layout title="Job Postings">
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
        <button className="btn-primary" onClick={() => { setShowForm(!showForm); setEditId(null); setForm(initialForm); }}>
          {showForm ? 'Cancel' : '+ New Job'}
        </button>
      </div>

      {message && <div className="alert-success">{message}</div>}

      {showForm && (
        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>{editId ? 'Edit Job' : 'Create New Job'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Job Title *</label>
                <input name="title" placeholder="e.g. Frontend Developer" value={form.title} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Company *</label>
                <input name="company" placeholder="e.g. Acme Corp" value={form.company} onChange={handleChange} required />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Location</label>
                <input name="location" placeholder="e.g. Chennai, India" value={form.location} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Salary / Package</label>
                <input name="salary" placeholder="e.g. ₹4-6 LPA or $60k" value={form.salary} onChange={handleChange} />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Work Mode</label>
                <Select value={form.work_mode} onChange={handleSelect('work_mode')} options={[
                  { value: 'on-site', label: 'On-Site' },
                  { value: 'remote', label: 'Remote' },
                  { value: 'hybrid', label: 'Hybrid' },
                ]} />
              </div>
              <div className="form-group">
                <label>Job Type</label>
                <Select value={form.job_type} onChange={handleSelect('job_type')} options={[
                  { value: 'full-time', label: 'Full-Time' },
                  { value: 'part-time', label: 'Part-Time' },
                  { value: 'contract', label: 'Contract' },
                  { value: 'internship', label: 'Internship' },
                ]} />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Experience Required</label>
                <Select value={form.experience} onChange={handleSelect('experience')} options={[
                  { value: 'fresher', label: 'Fresher' },
                  { value: '1-2', label: '1-2 Years' },
                  { value: '3-5', label: '3-5 Years' },
                  { value: '5+', label: '5+ Years' },
                ]} />
              </div>
              <div className="form-group">
                <label>Status</label>
                <Select value={form.status} onChange={handleSelect('status')} options={[
                  { value: 'open', label: 'Open' },
                  { value: 'closed', label: 'Closed' },
                  { value: 'draft', label: 'Draft' },
                ]} />
              </div>
            </div>

            <div className="form-group">
              <label>Skills Required</label>
              <input name="skills_required" placeholder="e.g. React, Django, SQL" value={form.skills_required} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label>Expiry Date (optional)</label>
              <input name="expires_at" type="datetime-local" value={form.expires_at} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label>Job Description *</label>
              <textarea style={{ minHeight: 100 }} name="description" placeholder="Describe the role..." value={form.description} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label>Requirements</label>
              <textarea style={{ minHeight: 80 }} name="requirements" placeholder="List the requirements..." value={form.requirements} onChange={handleChange} />
            </div>

            <button className="btn-primary" type="submit">{editId ? 'Update Job' : 'Create Job'}</button>
          </form>
        </div>
      )}

      {jobs.length === 0 && !showForm && <p style={s.empty}>No jobs posted yet.</p>}

      {jobs.map(job => (
        <div key={job.id} className="card">
          <div style={s.cardHeader}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h3 style={{ margin: 0, fontSize: 16 }}>{job.title}</h3>
              <p style={s.meta}>{job.company}{job.location && ` · ${job.location}`}</p>
              <div style={s.tags}>
                <Tag val={job.job_type} />
                <Tag val={job.work_mode} />
                <Tag val={job.experience} />
                {job.salary && <span style={s.salary}><Icon name="briefcase" size={13} /> {job.salary}</span>}
              </div>
            </div>
            <div style={s.actions}>
              <span className="badge" style={{ background: STATUS_COLORS[job.status]?.bg, color: STATUS_COLORS[job.status]?.color }}>{job.status}</span>
              <button style={s.btnSm} onClick={() => window.location.href = `/recruiter/jobs/${job.id}/applicants`}>
                <Icon name="users" size={14} /> {job.application_count}
              </button>
              <button style={s.btnSm} onClick={() => setExpanded(expanded === job.id ? null : job.id)}>
                <Icon name={expanded === job.id ? 'chevronUp' : 'chevronDown'} size={14} />
              </button>
              <button style={s.btnSm} onClick={() => handleEdit(job)}><Icon name="edit" size={14} /></button>
              <button style={{ ...s.btnSm, background: '#fee2e2', color: '#dc2626', borderColor: '#fecaca' }} onClick={() => handleDelete(job.id)}>
                <Icon name="trash" size={14} />
              </button>
              {job.status === 'expired' && (
                <button style={{ ...s.btnSm, background: '#eff6ff', color: '#2563eb', borderColor: '#bfdbfe' }}
                  onClick={async () => { await api.patch(`/jobs/${job.id}/`, { status: 'open' }); fetchJobs(); }}>
                  Reopen
                </button>
              )}
            </div>
          </div>

          <p style={s.desc}>{job.description.substring(0, 160)}{job.description.length > 160 ? '...' : ''}</p>

          {job.skills_required && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
              {job.skills_required.split(',').map((sk, i) => (
                <span key={i} className="tag" style={{ fontSize: 12 }}>{sk.trim()}</span>
              ))}
            </div>
          )}

          {expanded === job.id && (
            <div style={s.expandedSection}>
              {job.requirements && (
                <>
                  <p style={s.expandLabel}><Icon name="clipboard" size={14} /> Requirements</p>
                  <p style={s.expandText}>{job.requirements}</p>
                </>
              )}
              <p style={s.expandLabel}><Icon name="calendar" size={14} /> Posted {new Date(job.created_at).toLocaleDateString()}</p>
            </div>
          )}
        </div>
      ))}
    </Layout>
  );
};

const s = {
  empty: { textAlign: 'center', color: '#98a2b3', padding: '3rem' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', marginBottom: 8 },
  meta: { color: '#667085', fontSize: 13, margin: '3px 0 6px' },
  tags: { display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' },
  salary: { fontSize: 12, color: '#475467', display: 'inline-flex', alignItems: 'center', gap: 4, background: '#f8fafc', border: '1px solid #e6eaf0', padding: '3px 10px', borderRadius: 999 },
  actions: { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  btnSm: { padding: '4px 10px', background: '#fff', border: '1px solid #d8dee8', borderRadius: 8, cursor: 'pointer', fontSize: 13, color: '#344054', display: 'inline-flex', alignItems: 'center', gap: 4 },
  desc: { color: '#475467', fontSize: 14, margin: '4px 0 0', lineHeight: 1.6 },
  expandedSection: { marginTop: 12, paddingTop: 12, borderTop: '1px solid #e6eaf0' },
  expandLabel: { fontSize: 13, fontWeight: 600, color: '#344054', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4, marginTop: 8 },
  expandText: { fontSize: 14, color: '#475467', lineHeight: 1.7, whiteSpace: 'pre-line' },
};

export default JobManagement;
