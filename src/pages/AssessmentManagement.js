import { useState, useEffect } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import Icon from '../components/Icon';

const initialAssessment = { title: '', description: '', duration_minutes: 30 };
const initialQuestion = { text: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A', marks: 1 };

const AssessmentManagement = () => {
  const [assessments, setAssessments] = useState([]);
  const [form, setForm] = useState(initialAssessment);
  const [qForm, setQForm] = useState(initialQuestion);
  const [activeId, setActiveId] = useState(null);
  const [showAssessmentForm, setShowAssessmentForm] = useState(false);
  const [showQForm, setShowQForm] = useState(false);
  const [message, setMessage] = useState('');

  const fetchAssessments = () => api.get('/assessments/').then(({ data }) => setAssessments(data));
  useEffect(() => { fetchAssessments(); }, []);

  const handleCreateAssessment = async (e) => {
    e.preventDefault();
    try {
      await api.post('/assessments/', form);
      setForm(initialAssessment);
      setShowAssessmentForm(false);
      setMessage('Assessment created.');
      fetchAssessments();
    } catch { setMessage('Failed to create assessment.'); }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/assessments/${activeId}/questions/`, qForm);
      setQForm(initialQuestion);
      setMessage('Question added.');
      fetchAssessments();
    } catch { setMessage('Failed to add question.'); }
  };

  const handleDeleteQuestion = async (assessmentId, qId) => {
    await api.delete(`/assessments/${assessmentId}/questions/${qId}/`);
    setMessage('Question deleted.');
    fetchAssessments();
  };

  const handleDeleteAssessment = async (id) => {
    await api.delete(`/assessments/${id}/`);
    setMessage('Assessment deleted.');
    if (activeId === id) setActiveId(null);
    fetchAssessments();
  };

  const active = assessments.find(a => a.id === activeId);

  return (
    <Layout title="Assessment Management">
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
        <button className="btn-primary" onClick={() => setShowAssessmentForm(!showAssessmentForm)}>
          {showAssessmentForm ? 'Cancel' : '+ New Assessment'}
        </button>
      </div>

      {message && <div className="alert-success">{message}</div>}

      {showAssessmentForm && (
        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Create Assessment</h3>
          <form onSubmit={handleCreateAssessment}>
            <input placeholder="Title *" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
            <textarea style={{ marginTop: '0.75rem' }} placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            <input style={{ marginTop: '0.75rem' }} type="number" placeholder="Duration (minutes)" value={form.duration_minutes} onChange={e => setForm({ ...form, duration_minutes: e.target.value })} />
            <button className="btn-primary" type="submit" style={{ marginTop: '0.75rem' }}>Create</button>
          </form>
        </div>
      )}

      <div style={styles.layout}>
        <div style={styles.sidebar}>
          <h3 style={styles.sideTitle}>Assessments ({assessments.length})</h3>
          {assessments.length === 0 && <p style={styles.empty}>No assessments yet.</p>}
          {assessments.map(a => (
            <div key={a.id} style={{ ...styles.assessmentItem, background: activeId === a.id ? '#eff6ff' : '#fff', borderColor: activeId === a.id ? '#bfdbfe' : '#e6eaf0' }}
              onClick={() => { setActiveId(a.id); setShowQForm(false); }}>
              <div style={styles.assessmentItemHeader}>
                <strong>{a.title}</strong>
                <button style={styles.btnDanger} aria-label="Delete assessment" onClick={(e) => { e.stopPropagation(); handleDeleteAssessment(a.id); }}><Icon name="x" size={14} /></button>
              </div>
              <p style={styles.metaText}>{a.question_count} questions - {a.duration_minutes} min</p>
            </div>
          ))}
        </div>

        <div style={styles.main}>
          {!active && <p style={styles.empty}>Select an assessment to manage questions.</p>}
          {active && (
            <>
              <div style={styles.qHeader}>
                <h3>{active.title}</h3>
                <button className="btn-primary" onClick={() => setShowQForm(!showQForm)}>
                  {showQForm ? 'Cancel' : '+ Add Question'}
                </button>
              </div>
              <p style={styles.metaText}>{active.description} - {active.duration_minutes} min</p>

              {showQForm && (
                <div style={styles.formPanel}>
                  <form onSubmit={handleAddQuestion}>
                    <textarea placeholder="Question text *" value={qForm.text} onChange={e => setQForm({ ...qForm, text: e.target.value })} required />
                    {['a', 'b', 'c', 'd'].map(opt => (
                      <input key={opt} style={{ marginTop: '0.75rem' }} placeholder={`Option ${opt.toUpperCase()} *`}
                        value={qForm[`option_${opt}`]} onChange={e => setQForm({ ...qForm, [`option_${opt}`]: e.target.value })} required />
                    ))}
                    <div style={styles.row}>
                      <select value={qForm.correct_option} onChange={e => setQForm({ ...qForm, correct_option: e.target.value })}>
                        {['A', 'B', 'C', 'D'].map(o => <option key={o} value={o}>Correct: {o}</option>)}
                      </select>
                      <input type="number" min="1" placeholder="Marks" value={qForm.marks} onChange={e => setQForm({ ...qForm, marks: e.target.value })} />
                    </div>
                    <button className="btn-primary" type="submit" style={{ marginTop: '0.75rem' }}>Add Question</button>
                  </form>
                </div>
              )}

              {active.questions?.length === 0 && <p style={styles.empty}>No questions added yet.</p>}
              {active.questions?.map((q, i) => (
                <div key={q.id} style={styles.questionCard}>
                  <div style={styles.qTop}>
                    <strong>Q{i + 1}. {q.text}</strong>
                    <div style={styles.qMeta}>
                      <span className="badge" style={{ background: '#eff6ff', color: '#1d4ed8' }}>{q.marks} mark{q.marks > 1 ? 's' : ''}</span>
                      <button style={styles.btnDanger} aria-label="Delete question" onClick={() => handleDeleteQuestion(active.id, q.id)}><Icon name="x" size={14} /></button>
                    </div>
                  </div>
                  <div style={styles.optionsGrid}>
                    {['a', 'b', 'c', 'd'].map(opt => (
                      <span key={opt} style={{ ...styles.option, background: q.correct_option === opt.toUpperCase() ? '#f0fdf4' : '#f8fafc', border: q.correct_option === opt.toUpperCase() ? '1px solid #bbf7d0' : '1px solid #e6eaf0' }}>
                        <strong>{opt.toUpperCase()}.</strong> {q[`option_${opt}`]}
                        {q.correct_option === opt.toUpperCase() && <span style={styles.correctMark}><Icon name="check" size={14} /> Correct</span>}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </Layout>
  );
};

const styles = {
  layout: { display: 'grid', gridTemplateColumns: '280px 1fr', gap: '1.5rem', marginTop: '1rem' },
  sidebar: { background: '#fff', borderRadius: '8px', padding: '1rem', border: '1px solid #e6eaf0', boxShadow: 'var(--shadow)' },
  sideTitle: { margin: '0 0 1rem', fontSize: '14px', color: '#475467' },
  main: { background: '#fff', borderRadius: '8px', padding: '1.5rem', boxShadow: 'var(--shadow)', border: '1px solid #e6eaf0' },
  formPanel: { background: '#f8fafc', padding: '1.25rem', borderRadius: '8px', marginBottom: '1rem', border: '1px solid #e6eaf0' },
  assessmentItem: { padding: '0.75rem', borderRadius: '8px', marginBottom: '0.5rem', cursor: 'pointer', border: '1px solid #e6eaf0' },
  assessmentItemHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' },
  qHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem', gap: '1rem', flexWrap: 'wrap' },
  questionCard: { background: '#fff', padding: '1rem', borderRadius: '8px', marginBottom: '0.75rem', border: '1px solid #e6eaf0' },
  qTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem', gap: '1rem' },
  qMeta: { display: 'flex', alignItems: 'center', gap: '0.5rem', whiteSpace: 'nowrap' },
  optionsGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' },
  option: { padding: '0.55rem 0.75rem', borderRadius: '8px', fontSize: '13px' },
  correctMark: { color: '#166534', fontWeight: 'bold', display: 'inline-flex', alignItems: 'center', gap: 3, marginLeft: 6 },
  row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '0.75rem' },
  btnDanger: { padding: '2px 8px', background: '#dc2626', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', minHeight: 28 },
  metaText: { color: '#667085', fontSize: '13px', margin: '0 0 0.75rem' },
  empty: { textAlign: 'center', color: '#98a2b3', padding: '2rem' },
};

export default AssessmentManagement;
