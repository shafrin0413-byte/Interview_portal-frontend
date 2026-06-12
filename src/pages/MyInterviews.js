import { useState, useEffect } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import Toast, { useToast } from '../components/Toast';

const STATUS_COLORS = { scheduled: '#2563eb', completed: '#16a34a', cancelled: '#dc2626', rescheduled: '#7c3aed' };

const DECISION_DISPLAY = {
  reject: { label: 'Not Selected',          bg: '#fef2f2', color: '#dc2626', border: '#fecaca', icon: 'x' },
  hold:   { label: 'Shortlisted / On Hold',  bg: '#fff7ed', color: '#c2410c', border: '#fed7aa', icon: 'calendar' },
  hire:   { label: 'Hired 🎉',               bg: '#f0fdf4', color: '#166534', border: '#bbf7d0', icon: 'check' },
};

const MyInterviews = () => {
  const [interviews, setInterviews] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ interviewId: null, preferred_date: '', reason: '' });
  const [offerResponses, setOfferResponses] = useState({});
  const [toasts, setToasts] = useState([]);
  const toast = useToast(setToasts);
  const [submitting, setSubmitting] = useState(false);

  const fetchInterviews = () => api.get('/interviews/').then(({ data }) => setInterviews(data)).catch(() => {});

  useEffect(() => { fetchInterviews(); }, []);

  const handleReschedule = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post(`/interviews/${rescheduleForm.interviewId}/reschedule/`, {
        preferred_date: rescheduleForm.preferred_date,
        reason: rescheduleForm.reason,
      });
      toast('Reschedule request submitted. Waiting for recruiter approval.');
      setRescheduleForm({ interviewId: null, preferred_date: '', reason: '' });
      fetchInterviews();
    } catch (err) {
      toast(err.response?.data?.error || 'Failed to submit request.', 'error');
    }
    setSubmitting(false);
  };

  const handleOfferResponse = async (decisionId, response) => {
    const remarks = offerResponses[decisionId]?.remarks || '';
    setSubmitting(true);
    try {
      await api.post(`/ai/offer-response/${decisionId}/`, { response, remarks });
      toast(`Offer ${response} successfully!`);
      setOfferResponses(prev => ({ ...prev, [decisionId]: { ...prev[decisionId], submitted: true, response } }));
      fetchInterviews();
    } catch (err) {
      toast(err.response?.data?.error || 'Failed to respond to offer.', 'error');
    }
    setSubmitting(false);
  };

  return (
    <Layout title="My Interviews">
      <Toast toasts={toasts} remove={id => setToasts(p => p.filter(t => t.id !== id))} />

      {interviews.length === 0 && <p style={s.empty}>No interviews scheduled yet.</p>}

      {interviews.map(iv => {
        const decision = iv.decision;
        const dd = decision ? DECISION_DISPLAY[decision.decision] : null;
        const hasReschedule = iv.reschedule_requests?.length > 0;
        const pendingReschedule = iv.reschedule_requests?.find(r => r.status === 'pending');
        const offerState = offerResponses[decision?.id] || {};

        return (
          <div key={iv.id} className="card">
            {/* Header */}
            <div style={s.header}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <h3 style={{ margin: 0, fontSize: 16 }}>{iv.job_title || 'General Interview'}</h3>
                <p style={s.meta}>Recruiter: {iv.recruiter_name}</p>
                <p style={s.meta}>
                  <Icon name="calendar" size={14} />
                  {new Date(iv.scheduled_at).toLocaleString()} · {iv.duration_minutes} min
                </p>
                {iv.meeting_link && (
                  <a href={iv.meeting_link} target="_blank" rel="noreferrer" style={s.joinLink}>
                    <Icon name="link" size={14} /> Join Meeting
                  </a>
                )}
              </div>
              <span className="badge" style={{ background: STATUS_COLORS[iv.status] || '#475467', color: '#fff', flexShrink: 0 }}>
                {iv.status}
              </span>
            </div>

            {iv.notes && <p style={s.notes}><strong>Notes:</strong> {iv.notes}</p>}

            {/* Reschedule request status */}
            {hasReschedule && iv.reschedule_requests.map(r => (
              <div key={r.id} style={{ ...s.reschedBanner, background: r.status === 'approved' ? '#f0fdf4' : r.status === 'rejected' ? '#fef2f2' : '#fffbeb', border: `1px solid ${r.status === 'approved' ? '#bbf7d0' : r.status === 'rejected' ? '#fecaca' : '#fde68a'}` }}>
                <Icon name={r.status === 'approved' ? 'check' : r.status === 'rejected' ? 'x' : 'calendar'} size={14} />
                <span style={{ fontSize: 13 }}>
                  Reschedule <strong>{r.status}</strong> for {new Date(r.preferred_date).toLocaleString()}
                  {r.recruiter_note && ` · Note: ${r.recruiter_note}`}
                </span>
              </div>
            ))}

            {/* Decision Banner */}
            {dd && (
              <div style={{ ...s.decisionBanner, background: dd.bg, border: `1px solid ${dd.border}` }}>
                <span style={{ color: dd.color, flexShrink: 0 }}><Icon name={dd.icon} size={20} /></span>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: dd.color }}>
                    Application Status: {dd.label}
                  </p>
                  <p style={{ margin: '3px 0 0', fontSize: 12, color: dd.color, opacity: 0.8 }}>
                    {decision.decision === 'reject' && 'Thank you for your time. We encourage you to apply for future openings.'}
                    {decision.decision === 'hold'   && 'You are shortlisted! We will be in touch with a final decision soon.'}
                    {decision.decision === 'hire'   && 'Congratulations! Please accept or decline the offer below.'}
                  </p>

                  {/* Offer Response */}
                  {decision.decision === 'hire' && !offerState.submitted && (
                    <div style={s.offerActions}>
                      <input style={s.remarksInput} placeholder="Optional remarks..."
                        value={offerState.remarks || ''}
                        onChange={e => setOfferResponses(prev => ({ ...prev, [decision.id]: { ...prev[decision.id], remarks: e.target.value } }))} />
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button style={s.acceptBtn} onClick={() => handleOfferResponse(decision.id, 'accepted')} disabled={submitting}>
                          <Icon name="check" size={14} /> Accept Offer
                        </button>
                        <button style={s.rejectBtn} onClick={() => handleOfferResponse(decision.id, 'rejected')} disabled={submitting}>
                          <Icon name="x" size={14} /> Decline Offer
                        </button>
                      </div>
                    </div>
                  )}
                  {offerState.submitted && (
                    <p style={{ margin: '6px 0 0', fontSize: 13, fontWeight: 700, color: offerState.response === 'accepted' ? '#166534' : '#991b1b' }}>
                      You have {offerState.response} this offer.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Feedback */}
            {iv.feedback && (
              <div style={s.feedbackBox}>
                <Icon name="star" size={14} />
                <strong>Feedback:</strong>
                <span>{iv.feedback.rating}/5</span>
                <span className="badge" style={{ background: iv.feedback.recommendation === 'hire' ? '#16a34a' : iv.feedback.recommendation === 'reject' ? '#dc2626' : '#d97706', color: '#fff', fontSize: 11 }}>
                  {iv.feedback.recommendation}
                </span>
                {iv.feedback.remarks && <p style={{ width: '100%', margin: '4px 0 0', fontSize: 13, color: '#475467' }}>{iv.feedback.remarks}</p>}
              </div>
            )}

            {/* Actions */}
            <div style={s.actionsRow}>
              {iv.generated_questions?.length > 0 && (
                <button className="btn-secondary" style={s.btnSm} onClick={() => setActiveId(activeId === iv.id ? null : iv.id)}>
                  <Icon name="clipboard" size={14} />
                  {activeId === iv.id ? 'Hide Questions' : 'Prep Questions'}
                </button>
              )}
              {iv.status === 'scheduled' && !pendingReschedule && (
                <button className="btn-secondary" style={s.btnSm}
                  onClick={() => setRescheduleForm(r => r.interviewId === iv.id ? { interviewId: null, preferred_date: '', reason: '' } : { interviewId: iv.id, preferred_date: '', reason: '' })}>
                  <Icon name="calendar" size={14} /> Request Reschedule
                </button>
              )}
              {pendingReschedule && (
                <span style={s.pendingBadge}><Icon name="calendar" size={12} /> Reschedule Pending</span>
              )}
            </div>

            {/* Reschedule Form */}
            {rescheduleForm.interviewId === iv.id && (
              <form onSubmit={handleReschedule} style={s.reschedForm}>
                <h4 style={{ margin: '0 0 0.75rem', fontSize: 14 }}>Request Reschedule</h4>
                <label style={s.label}>Preferred Date & Time</label>
                <input style={s.input} type="datetime-local" required
                  value={rescheduleForm.preferred_date}
                  onChange={e => setRescheduleForm({ ...rescheduleForm, preferred_date: e.target.value })} />
                <label style={s.label}>Reason</label>
                <textarea style={s.textarea} placeholder="Explain why you need to reschedule..." required
                  value={rescheduleForm.reason}
                  onChange={e => setRescheduleForm({ ...rescheduleForm, reason: e.target.value })} />
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn-primary" type="submit" style={s.btnSm} disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit Request'}
                  </button>
                  <button className="btn-secondary" type="button" style={s.btnSm}
                    onClick={() => setRescheduleForm({ interviewId: null, preferred_date: '', reason: '' })}>Cancel</button>
                </div>
              </form>
            )}

            {/* Prep Questions */}
            {activeId === iv.id && iv.generated_questions?.length > 0 && (
              <div style={s.qBox}>
                <strong style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Icon name="clipboard" size={15} /> Prepare for these questions:
                </strong>
                <ol style={{ margin: '0.5rem 0 0', paddingLeft: '1.25rem' }}>
                  {iv.generated_questions.map((q, i) => <li key={i} style={{ margin: '0.4rem 0', fontSize: 14 }}>{q}</li>)}
                </ol>
              </div>
            )}
          </div>
        );
      })}
    </Layout>
  );
};

const s = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem', gap: '1rem' },
  meta: { color: '#667085', fontSize: 13, margin: '3px 0', display: 'flex', alignItems: 'center', gap: 5 },
  joinLink: { fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 2 },
  notes: { fontSize: 14, color: '#475467', margin: '0 0 0.5rem' },
  decisionBanner: { display: 'flex', alignItems: 'flex-start', gap: 10, padding: '0.85rem 1rem', borderRadius: 10, margin: '0.75rem 0' },
  reschedBanner: { display: 'flex', alignItems: 'center', gap: 8, padding: '0.6rem 0.85rem', borderRadius: 8, margin: '0.5rem 0', fontSize: 13, color: '#344054' },
  feedbackBox: { background: '#f0fdf4', padding: '0.6rem 1rem', borderRadius: 8, fontSize: 13, margin: '0.5rem 0', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  actionsRow: { display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid #f0f4f8' },
  btnSm: { fontSize: 13, padding: '5px 12px', display: 'inline-flex', alignItems: 'center', gap: 5, minHeight: 32 },
  pendingBadge: { display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#d97706', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 999, padding: '4px 10px', fontWeight: 600 },
  reschedForm: { background: '#f8fafc', border: '1px solid #e6eaf0', borderRadius: 8, padding: '1rem', marginTop: '0.75rem' },
  label: { display: 'block', fontSize: 13, fontWeight: 600, color: '#475467', marginBottom: 4 },
  input: { marginBottom: '0.75rem', width: '100%' },
  textarea: { minHeight: 70, marginBottom: '0.75rem', width: '100%' },
  qBox: { background: '#eff6ff', padding: '1rem', borderRadius: 8, marginTop: '0.75rem', border: '1px solid #bfdbfe' },
  offerActions: { marginTop: '0.75rem' },
  remarksInput: { marginBottom: '0.6rem', padding: '0.45rem 0.75rem', border: '1px solid #d8dee8', borderRadius: 6, fontSize: 13, width: '100%', background: '#fff' },
  acceptBtn: { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600, minHeight: 'unset' },
  rejectBtn: { display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600, minHeight: 'unset' },
  empty: { textAlign: 'center', color: '#98a2b3', padding: '3rem' },
};

export default MyInterviews;
