import { useState, useEffect } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import Select from '../components/Select';
import Toast, { useToast } from '../components/Toast';

const STATUS_COLORS = { scheduled: '#2563eb', completed: '#16a34a', cancelled: '#dc2626', rescheduled: '#7c3aed' };

const DECISION_CONFIG = {
  reject: { label: 'Reject',    icon: 'x',          bg: '#fef2f2', color: '#dc2626', border: '#fecaca', btnBg: '#dc2626' },
  hold:   { label: 'Hold',      icon: 'calendar',   bg: '#fff7ed', color: '#c2410c', border: '#fed7aa', btnBg: '#d97706' },
  hire:   { label: 'Hire',      icon: 'check',      bg: '#f0fdf4', color: '#166534', border: '#bbf7d0', btnBg: '#16a34a' },
};

const DecisionCard = ({ type, interview, onSent }) => {
  const [sending, setSending] = useState(false);
  const cfg = DECISION_CONFIG[type];
  const alreadySent = interview.decision?.decision === type;
  const anyDecisionSent = !!interview.decision;

  const handleSend = async () => {
    setSending(true);
    try {
      const { data } = await api.post(`/interviews/${interview.id}/decision/`, { decision: type });
      onSent(data.message, data.decision);
    } catch (err) {
      onSent(err.response?.data?.error || 'Failed to send email.', null, 'error');
    }
    setSending(false);
  };

  return (
    <div style={{ ...s.decisionCard, background: cfg.bg, border: `1px solid ${cfg.border}` }}>
      <div style={s.decisionTop}>
        <span style={{ ...s.decisionIcon, color: cfg.color }}><Icon name={cfg.icon} size={18} /></span>
        <span style={{ ...s.decisionLabel, color: cfg.color }}>{cfg.label}</span>
        {alreadySent && <span style={{ ...s.sentBadge, background: cfg.bg, color: cfg.color, borderColor: cfg.border }}>
          <Icon name="check" size={12} /> Email Sent
        </span>}
      </div>
      <p style={{ fontSize: 12, color: cfg.color, margin: '4px 0 10px', opacity: 0.8 }}>
        {type === 'reject' && 'Send a professional rejection email to the candidate.'}
        {type === 'hold'   && 'Notify the candidate they are shortlisted and under consideration.'}
        {type === 'hire'   && 'Send an official offer letter email to the candidate.'}
      </p>
      <button
        onClick={handleSend}
        disabled={sending || anyDecisionSent}
        style={{ ...s.decisionBtn, background: anyDecisionSent ? '#e5e7eb' : cfg.btnBg, color: anyDecisionSent ? '#9ca3af' : '#fff', cursor: anyDecisionSent ? 'not-allowed' : 'pointer' }}
      >
        {sending ? <><Icon name="bot" size={14} /> Sending...</> : alreadySent ? <><Icon name="check" size={14} /> Email Sent</> : <><Icon name="mic" size={14} /> Send Email</>}
      </button>
    </div>
  );
};

const InterviewManagement = () => {
  const [interviews, setInterviews] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [activeInterview, setActiveInterview] = useState(null);
  const [generatedQs, setGeneratedQs] = useState([]);
  const [feedbackForm, setFeedbackForm] = useState({ rating: 5, remarks: '', recommendation: 'hire' });
  const [showFeedback, setShowFeedback] = useState(null);
  const [toasts, setToasts] = useState([]);
  const toast = useToast(setToasts);
  const [form, setForm] = useState({ candidate: '', job: '', scheduled_at: '', duration_minutes: 45, meeting_link: '', notes: '' });

  const fetchInterviews = () => api.get('/interviews/').then(({ data }) => setInterviews(data));

  useEffect(() => {
    fetchInterviews();
    api.get('/jobs/').then(({ data }) => setJobs(data));
  }, []);

  const handleCandidateChange = async (candidateId) => {
    setForm({ ...form, candidate: candidateId });
    if (candidateId) {
      const { data } = await api.get(`/interviews/generate-questions/${candidateId}/`);
      setGeneratedQs(data.questions);
    }
  };

  const handleSchedule = async (e) => {
    e.preventDefault();
    try {
      await api.post('/interviews/', form);
      toast('Interview scheduled. Email notification sent to candidate.');
      setShowForm(false);
      setForm({ candidate: '', job: '', scheduled_at: '', duration_minutes: 45, meeting_link: '', notes: '' });
      setGeneratedQs([]);
      fetchInterviews();
    } catch { toast('Failed to schedule interview.', 'error'); }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    await api.patch(`/interviews/${id}/`, { status: newStatus });
    fetchInterviews();
  };

  const handleFeedbackSubmit = async (interviewId) => {
    try {
      await api.post(`/interviews/${interviewId}/feedback/`, feedbackForm);
      toast('Feedback submitted.');
      setShowFeedback(null);
      fetchInterviews();
    } catch { toast('Failed to submit feedback.', 'error'); }
  };

  const loadCandidatesForJob = async (jobId) => {
    if (!jobId) return;
    const { data } = await api.get(`/jobs/${jobId}/applications/`);
    setCandidates(data.map(a => ({ id: a.candidate.id, name: a.candidate.username })));
  };

  const handleDecisionSent = (message, decisionData, type = 'success') => {
    toast(message, type);
    if (decisionData) fetchInterviews();
  };

  return (
    <Layout title="Interview Management">
      <Toast toasts={toasts} remove={id => setToasts(p => p.filter(t => t.id !== id))} />

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Schedule Interview'}
        </button>
      </div>

      {/* Schedule Form */}
      {showForm && (
        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Schedule New Interview</h3>
          <form onSubmit={handleSchedule}>
            <div style={st.row}>
              <div>
                <label style={st.label}>Select Job</label>
                <Select value={form.job} placeholder="-- Select Job --"
                  options={jobs.map(j => ({ value: j.id, label: j.title }))}
                  onChange={e => { setForm({ ...form, job: e.target.value }); loadCandidatesForJob(e.target.value); }} />
              </div>
              <div>
                <label style={st.label}>Select Candidate</label>
                <Select value={form.candidate} placeholder="-- Select Candidate --"
                  options={candidates.map(c => ({ value: c.id, label: c.name }))}
                  onChange={e => handleCandidateChange(e.target.value)} />
              </div>
            </div>
            <div style={st.row}>
              <div>
                <label style={st.label}>Date & Time</label>
                <input style={st.input} type="datetime-local" value={form.scheduled_at}
                  onChange={e => setForm({ ...form, scheduled_at: e.target.value })} required />
              </div>
              <div>
                <label style={st.label}>Duration (minutes)</label>
                <input style={st.input} type="number" value={form.duration_minutes}
                  onChange={e => setForm({ ...form, duration_minutes: e.target.value })} />
              </div>
            </div>
            <input style={st.input} placeholder="Meeting Link (Zoom/Meet URL)" value={form.meeting_link}
              onChange={e => setForm({ ...form, meeting_link: e.target.value })} />
            <textarea style={st.textarea} placeholder="Notes" value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })} />
            {generatedQs.length > 0 && (
              <div style={st.qPreview}>
                <strong style={st.iconLabel}><Icon name="bot" size={16} /> Auto-generated Interview Questions:</strong>
                <ol style={st.qList}>{generatedQs.map((q, i) => <li key={i} style={st.qItem}>{q}</li>)}</ol>
              </div>
            )}
            <button className="btn-primary" type="submit">Schedule & Notify Candidate</button>
          </form>
        </div>
      )}

      {interviews.length === 0 && !showForm && <p style={st.empty}>No interviews scheduled yet.</p>}

      {interviews.map(iv => (
        <div key={iv.id} className="card">
          {/* Header */}
          <div style={st.ivHeader}>
            <div>
              <h3 style={st.ivTitle}>{iv.candidate_name}</h3>
              <p style={st.ivMeta}>{iv.job_title || 'General Interview'} · {new Date(iv.scheduled_at).toLocaleString()}</p>
              <p style={st.ivMeta}>
                {iv.duration_minutes} min
                {iv.meeting_link && <a href={iv.meeting_link} target="_blank" rel="noreferrer" style={st.joinLink}> · <Icon name="link" size={13} /> Join</a>}
              </p>
            </div>
            <span className="badge" style={{ background: STATUS_COLORS[iv.status], color: '#fff' }}>{iv.status}</span>
          </div>

          {/* Generated Questions */}
          {activeInterview === iv.id && iv.generated_questions?.length > 0 && (
            <div style={st.qPreview}>
              <strong style={st.iconLabel}><Icon name="clipboard" size={16} /> Questions for {iv.candidate_name}:</strong>
              <ol style={st.qList}>{iv.generated_questions.map((q, i) => <li key={i} style={st.qItem}>{q}</li>)}</ol>
            </div>
          )}

          {/* Feedback form */}
          {showFeedback === iv.id && (
            <div style={st.feedbackForm}>
              <h4 style={{ marginBottom: '0.75rem' }}>Submit Feedback</h4>
              <div style={st.row}>
                <div>
                  <label style={st.label}>Rating (1-5)</label>
                  <input style={st.input} type="number" min="1" max="5" value={feedbackForm.rating}
                    onChange={e => setFeedbackForm({ ...feedbackForm, rating: e.target.value })} />
                </div>
                <div>
                  <label style={st.label}>Recommendation</label>
                  <Select value={feedbackForm.recommendation}
                    options={[{ value: 'hire', label: 'Hire' }, { value: 'reject', label: 'Reject' }, { value: 'hold', label: 'Hold' }]}
                    onChange={e => setFeedbackForm({ ...feedbackForm, recommendation: e.target.value })} />
                </div>
              </div>
              <textarea style={st.textarea} placeholder="Remarks" value={feedbackForm.remarks}
                onChange={e => setFeedbackForm({ ...feedbackForm, remarks: e.target.value })} />
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn-primary" onClick={() => handleFeedbackSubmit(iv.id)}>Submit Feedback</button>
                <button className="btn-secondary" onClick={() => setShowFeedback(null)}>Cancel</button>
              </div>
            </div>
          )}

          {/* Feedback result */}
          {iv.feedback && (
            <div style={st.feedbackResult}>
              <Icon name="star" size={14} /> <strong>Feedback:</strong> {iv.feedback.rating}/5 · {iv.feedback.recommendation}
              {iv.feedback.remarks && <span> · {iv.feedback.remarks}</span>}
            </div>
          )}

          {/* Reschedule Requests */}
          {iv.reschedule_requests?.length > 0 && (
            <div style={st.reschedSection}>
              <strong style={{ fontSize: 13, color: '#344054' }}><Icon name="calendar" size={14} /> Reschedule Requests</strong>
              {iv.reschedule_requests.map(r => (
                <div key={r.id} style={st.reschedRow}>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: 13, color: '#344054' }}>
                      Requested: <strong>{new Date(r.preferred_date).toLocaleString()}</strong>
                    </span>
                    <p style={{ margin: '3px 0', fontSize: 12, color: '#667085' }}>Reason: {r.reason}</p>
                    <span style={{ ...st.statusChip, background: r.status === 'approved' ? '#f0fdf4' : r.status === 'rejected' ? '#fef2f2' : '#fffbeb', color: r.status === 'approved' ? '#166534' : r.status === 'rejected' ? '#991b1b' : '#92400e' }}>
                      {r.status}
                    </span>
                  </div>
                  {r.status === 'pending' && (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button style={{ ...st.btnSm, background: '#16a34a', color: '#fff', border: 'none' }}
                        onClick={async () => { await api.patch(`/interviews/reschedule/${r.id}/action/`, { action: 'approved' }); toast('Reschedule approved.'); fetchInterviews(); }}>Approve</button>
                      <button style={{ ...st.btnSm, background: '#dc2626', color: '#fff', border: 'none' }}
                        onClick={async () => { await api.patch(`/interviews/reschedule/${r.id}/action/`, { action: 'rejected' }); toast('Reschedule rejected.'); fetchInterviews(); }}>Reject</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* ── Candidate Decision Section ── */}
          {iv.status === 'completed' && (
            <div style={st.decisionSection}>
              <div style={st.decisionHeader}>
                <Icon name="users" size={16} />
                <strong>Candidate Decision</strong>
                {iv.decision && (
                  <span style={{ ...st.decisionSentInfo }}>
                    Decision sent by {iv.decision.sent_by_name} · {new Date(iv.decision.sent_at).toLocaleString()}
                  </span>
                )}
              </div>
              <div style={st.decisionGrid}>
                {['reject', 'hold', 'hire'].map(type => (
                  <DecisionCard key={type} type={type} interview={iv} onSent={handleDecisionSent} />
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div style={st.ivActions}>
            <button className="btn-secondary" style={st.btnSm}
              onClick={() => setActiveInterview(activeInterview === iv.id ? null : iv.id)}>
              <Icon name="clipboard" size={14} /> {activeInterview === iv.id ? 'Hide Questions' : 'Questions'}
            </button>
            {iv.status === 'scheduled' && (
              <>
                <button style={{ ...st.btnSm, background: '#16a34a', color: '#fff', border: 'none' }}
                  onClick={() => handleStatusUpdate(iv.id, 'completed')}>Mark Completed</button>
                <button style={{ ...st.btnSm, background: '#dc2626', color: '#fff', border: 'none' }}
                  onClick={() => handleStatusUpdate(iv.id, 'cancelled')}>Cancel Interview</button>
              </>
            )}
            {iv.status === 'completed' && !iv.feedback && (
              <button style={{ ...st.btnSm, background: '#475467', color: '#fff', border: 'none' }}
                onClick={() => setShowFeedback(iv.id)}>+ Feedback</button>
            )}
          </div>
        </div>
      ))}
    </Layout>
  );
};

const s = {
  decisionCard: { borderRadius: 10, padding: '0.85rem 1rem', flex: '1 1 160px', minWidth: 0 },
  decisionTop: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 },
  decisionIcon: { flexShrink: 0 },
  decisionLabel: { fontWeight: 700, fontSize: 15 },
  sentBadge: { marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 700, border: '1px solid' },
  decisionBtn: { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600, border: 'none', transition: 'opacity 0.2s', width: '100%', justifyContent: 'center' },
};

const st = {
  reschedSection: { margin: '0.75rem 0', padding: '0.85rem 1rem', background: '#fffbeb', borderRadius: 8, border: '1px solid #fde68a' },
  reschedRow: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10, marginTop: 8, flexWrap: 'wrap' },
  statusChip: { display: 'inline-block', padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 700 },
  ivHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem', gap: '1rem' },
  ivTitle: { margin: 0, fontSize: 16 },
  ivMeta: { color: '#667085', fontSize: 13, margin: '3px 0', display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  joinLink: { display: 'inline-flex', alignItems: 'center', gap: 4 },
  ivActions: { display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid #f0f4f8' },
  qPreview: { background: '#eff6ff', padding: '1rem', borderRadius: 8, margin: '0.75rem 0', border: '1px solid #bfdbfe' },
  qList: { margin: '0.5rem 0 0', paddingLeft: '1.25rem' },
  qItem: { margin: '0.4rem 0', fontSize: 14, color: '#344054' },
  feedbackForm: { background: '#f8fafc', padding: '1rem', borderRadius: 8, margin: '0.75rem 0', border: '1px solid #e6eaf0' },
  feedbackResult: { background: '#f0fdf4', padding: '0.6rem 1rem', borderRadius: 8, fontSize: 13, margin: '0.5rem 0', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.5rem' },
  label: { display: 'block', fontSize: 13, color: '#475467', marginBottom: 4, fontWeight: 600 },
  input: { marginBottom: '0.75rem' },
  textarea: { minHeight: 70, marginBottom: '0.75rem' },
  btnSm: { padding: '5px 12px', fontSize: 13, minHeight: 32, borderRadius: 8, border: '1px solid #d8dee8', background: '#fff', color: '#344054', display: 'inline-flex', alignItems: 'center', gap: 5 },
  iconLabel: { display: 'flex', alignItems: 'center', gap: 6 },
  empty: { textAlign: 'center', color: '#98a2b3', padding: '3rem' },
  decisionSection: { margin: '0.75rem 0', padding: '1rem', background: '#f8fafc', borderRadius: 10, border: '1px solid #e6eaf0' },
  decisionHeader: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.75rem', fontSize: 14, color: '#344054', flexWrap: 'wrap' },
  decisionSentInfo: { marginLeft: 'auto', fontSize: 12, color: '#667085' },
  decisionGrid: { display: 'flex', gap: '0.75rem', flexWrap: 'wrap' },
};

export default InterviewManagement;
