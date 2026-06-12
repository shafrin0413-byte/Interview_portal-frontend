import { useState, useEffect } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import Icon from '../components/Icon';

const TAG_COLORS = {
  'remote':     { bg: '#eff6ff', color: '#1d4ed8' },
  'hybrid':     { bg: '#f0fdf4', color: '#166534' },
  'on-site':    { bg: '#fef9c3', color: '#854d0e' },
  'full-time':  { bg: '#f5f3ff', color: '#6d28d9' },
  'part-time':  { bg: '#fff7ed', color: '#c2410c' },
  'contract':   { bg: '#fdf4ff', color: '#86198f' },
  'internship': { bg: '#ecfeff', color: '#0e7490' },
  'fresher':    { bg: '#f0fdf4', color: '#166534' },
  '1-2':        { bg: '#eff6ff', color: '#1d4ed8' },
  '3-5':        { bg: '#fff7ed', color: '#c2410c' },
  '5+':         { bg: '#fdf4ff', color: '#86198f' },
};

const Tag = ({ val }) => {
  if (!val) return null;
  const c = TAG_COLORS[val] || { bg: '#f1f5f9', color: '#475467' };
  return <span style={{ background: c.bg, color: c.color, padding: '3px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600 }}>{val}</span>;
};

const JobListings = () => {
  const [jobs, setJobs] = useState([]);
  const [appliedIds, setAppliedIds] = useState([]);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [coverLetter, setCoverLetter] = useState({});
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    api.get('/jobs/').then(({ data }) => setJobs(data));
    api.get('/jobs/my-applications/').then(({ data }) => setAppliedIds(data.map(a => a.job)));
  }, []);

  const showMsg = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 4000);
  };

  const handleApply = async (jobId) => {
    try {
      await api.post(`/jobs/${jobId}/apply/`, { cover_letter: coverLetter[jobId] || '' });
      setAppliedIds([...appliedIds, jobId]);
      showMsg('Applied successfully!');
      if (selectedJob?.id === jobId) setSelectedJob({ ...selectedJob, _applied: true });
    } catch (err) {
      showMsg(err.response?.data?.error || 'Failed to apply.', 'error');
    }
  };

  const isApplied = (jobId) => appliedIds.includes(jobId);

  return (
    <Layout title="Browse Jobs">
      {message.text && <div className={message.type === 'error' ? 'alert-error' : 'alert-success'}>{message.text}</div>}

      {jobs.length === 0 && <p style={s.empty}>No open jobs available.</p>}

      {/* Job Cards */}
      <div style={s.grid}>
        {jobs.map(job => (
          <div key={job.id} className="card" style={s.card} onClick={() => setSelectedJob(job)}>
            <div style={s.cardTop}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <h3 style={s.jobTitle}>{job.title}</h3>
                <p style={s.jobMeta}>{job.company}{job.location && ` · ${job.location}`}</p>
              </div>
              {job.status === 'expired' && (
                <span style={s.expiredBadge}>Expired</span>
              )}
              {isApplied(job.id) && job.status !== 'expired' && (
                <span style={s.appliedBadge}><Icon name="check" size={13} /> Applied</span>
              )}
            </div>

            <div style={s.tags}>
              <Tag val={job.job_type} />
              <Tag val={job.work_mode} />
              <Tag val={job.experience} />
            </div>

            {job.salary && (
              <p style={s.salary}><Icon name="briefcase" size={13} /> {job.salary}</p>
            )}

            <p style={s.desc}>{job.description.substring(0, 120)}{job.description.length > 120 ? '...' : ''}</p>

            {job.skills_required && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 8 }}>
                {job.skills_required.split(',').slice(0, 4).map((sk, i) => (
                  <span key={i} className="tag" style={{ fontSize: 11, padding: '2px 8px' }}>{sk.trim()}</span>
                ))}
                {job.skills_required.split(',').length > 4 && (
                  <span style={{ fontSize: 11, color: '#667085' }}>+{job.skills_required.split(',').length - 4} more</span>
                )}
              </div>
            )}

            <p style={s.postedDate}>{new Date(job.created_at).toLocaleDateString()}</p>
          </div>
        ))}
      </div>

      {/* Job Detail Modal */}
      {selectedJob && (
        <div className="modal-overlay" onClick={() => setSelectedJob(null)}>
          <div style={s.modal} onClick={e => e.stopPropagation()}>

            {/* Modal Header */}
            <div style={s.modalHeader}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <h2 style={{ margin: 0, fontSize: 20 }}>{selectedJob.title}</h2>
                <p style={{ color: '#667085', fontSize: 14, marginTop: 4 }}>
                  {selectedJob.company}{selectedJob.location && ` · ${selectedJob.location}`}
                </p>
              </div>
              <button className="btn-secondary" style={s.closeBtn} onClick={() => setSelectedJob(null)}>
                <Icon name="x" size={18} />
              </button>
            </div>

            {/* Tags row */}
            <div style={{ ...s.tags, margin: '12px 0' }}>
              <Tag val={selectedJob.job_type} />
              <Tag val={selectedJob.work_mode} />
              <Tag val={selectedJob.experience} />
              {selectedJob.salary && (
                <span style={s.salary}><Icon name="briefcase" size={13} /> {selectedJob.salary}</span>
              )}
            </div>

            <div style={s.modalBody}>

              {/* Description */}
              <div style={s.section}>
                <p style={s.sectionTitle}><Icon name="fileText" size={15} /> Job Description</p>
                <p style={s.sectionText}>{selectedJob.description}</p>
              </div>

              {/* Requirements */}
              {selectedJob.requirements && (
                <div style={s.section}>
                  <p style={s.sectionTitle}><Icon name="clipboard" size={15} /> Requirements</p>
                  <p style={s.sectionText}>{selectedJob.requirements}</p>
                </div>
              )}

              {/* Skills */}
              {selectedJob.skills_required && (
                <div style={s.section}>
                  <p style={s.sectionTitle}><Icon name="wrench" size={15} /> Required Skills</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                    {selectedJob.skills_required.split(',').map((sk, i) => (
                      <span key={i} className="tag">{sk.trim()}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Meta info */}
              <div style={s.metaGrid}>
                <div style={s.metaItem}>
                  <span style={s.metaLabel}>Work Mode</span>
                  <Tag val={selectedJob.work_mode} />
                </div>
                <div style={s.metaItem}>
                  <span style={s.metaLabel}>Job Type</span>
                  <Tag val={selectedJob.job_type} />
                </div>
                <div style={s.metaItem}>
                  <span style={s.metaLabel}>Experience</span>
                  <Tag val={selectedJob.experience} />
                </div>
                {selectedJob.salary && (
                  <div style={s.metaItem}>
                    <span style={s.metaLabel}>Salary</span>
                    <span style={{ fontSize: 14, fontWeight: 600, color: '#172033' }}>{selectedJob.salary}</span>
                  </div>
                )}
                <div style={s.metaItem}>
                  <span style={s.metaLabel}>Posted</span>
                  <span style={{ fontSize: 14, color: '#475467' }}>{new Date(selectedJob.created_at).toLocaleDateString()}</span>
                </div>
                <div style={s.metaItem}>
                  <span style={s.metaLabel}>Applicants</span>
                  <span style={{ fontSize: 14, color: '#475467' }}>{selectedJob.application_count}</span>
                </div>
              </div>
            </div>

            {/* Apply section */}
            <div style={s.modalFooter}>
              {selectedJob.status === 'expired' ? (
                <span style={s.expiredBadge}>This job has expired and is no longer accepting applications.</span>
              ) : isApplied(selectedJob.id) ? (
                <span style={s.appliedBadge}><Icon name="check" size={15} /> Already Applied</span>
              ) : (
                <>
                  <textarea
                    style={{ minHeight: 70, marginBottom: 10, fontSize: 14 }}
                    placeholder="Cover letter (optional)"
                    value={coverLetter[selectedJob.id] || ''}
                    onChange={e => setCoverLetter({ ...coverLetter, [selectedJob.id]: e.target.value })}
                  />
                  <button className="btn-primary" style={{ width: '100%' }} onClick={() => handleApply(selectedJob.id)}>
                    Apply Now
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

const s = {
  empty: { textAlign: 'center', color: '#98a2b3', padding: '3rem' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' },
  card: { cursor: 'pointer', transition: 'border-color 0.2s, box-shadow 0.2s, transform 0.2s', marginBottom: 0 },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 6 },
  jobTitle: { margin: 0, fontSize: 15, fontWeight: 700, color: '#172033' },
  jobMeta: { color: '#667085', fontSize: 13, margin: '3px 0 0' },
  tags: { display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 6 },
  salary: { fontSize: 13, color: '#475467', display: 'inline-flex', alignItems: 'center', gap: 4, margin: '4px 0' },
  desc: { color: '#475467', fontSize: 13, lineHeight: 1.6, margin: '6px 0 0' },
  postedDate: { fontSize: 11, color: '#98a2b3', marginTop: 10 },
  appliedBadge: { background: '#f0fdf4', color: '#166534', padding: '4px 10px', borderRadius: 999, fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4, flexShrink: 0 },
  expiredBadge: { background: '#fef2f2', color: '#991b1b', padding: '4px 10px', borderRadius: 999, fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4, flexShrink: 0, border: '1px solid #fecaca' },

  modal: {
    background: '#fff', borderRadius: 12,
    width: 'min(620px, 95vw)', maxHeight: '90vh',
    display: 'flex', flexDirection: 'column',
    boxShadow: '0 24px 60px rgba(15,23,42,0.2)',
    overflow: 'hidden',
  },
  modalHeader: { display: 'flex', alignItems: 'flex-start', gap: '1rem', padding: '1.5rem 1.5rem 0' },
  closeBtn: { padding: '6px 8px', minHeight: 'unset', flexShrink: 0 },
  modalBody: { flex: 1, overflowY: 'auto', padding: '0 1.5rem 1rem', scrollbarWidth: 'none' },
  modalFooter: { padding: '1rem 1.5rem', borderTop: '1px solid #e6eaf0' },

  section: { marginBottom: '1.25rem' },
  sectionTitle: { fontSize: 13, fontWeight: 700, color: '#344054', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 },
  sectionText: { fontSize: 14, color: '#475467', lineHeight: 1.75, whiteSpace: 'pre-line' },

  metaGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', background: '#f8fafc', borderRadius: 8, padding: '1rem', marginTop: 4 },
  metaItem: { display: 'flex', flexDirection: 'column', gap: 4 },
  metaLabel: { fontSize: 11, color: '#98a2b3', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' },
};

export default JobListings;
