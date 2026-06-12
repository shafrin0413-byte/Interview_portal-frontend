import { useState, useEffect } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import Toast, { useToast } from '../components/Toast';

const MyAssessments = () => {
  const [assignments, setAssignments] = useState([]);
  const [activeAssignment, setActiveAssignment] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [toasts, setToasts] = useState([]);
  const toast = useToast(setToasts);

  useEffect(() => {
    api.get('/assessments/my-assignments/').then(({ data }) => setAssignments(data));
  }, []);

  const startTest = async (assignmentId) => {
    const { data } = await api.get(`/assessments/take/${assignmentId}/`);
    setActiveAssignment({ ...data, assignmentId });
    setQuestions(data.questions);
    setAnswers({});
    setResult(null);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const { data } = await api.post(`/assessments/take/${activeAssignment.assignmentId}/`, { answers });
      setResult(data);
      setActiveAssignment(null);
      api.get('/assessments/my-assignments/').then(({ data }) => setAssignments(data));
    } catch { toast('Submission failed.', 'error'); }
    setSubmitting(false);
  };

  if (result) {
    return (
      <Layout title="Assessment Result">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <div className="card" style={{ textAlign: 'center', maxWidth: 380, width: '100%' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}><Icon name="check" size={22} /> Assessment Submitted</h2>
            <div style={{ width: 120, height: 120, borderRadius: '50%', background: '#eff6ff', border: '4px solid #2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '1.5rem auto' }}>
              <span style={{ fontSize: '28px', fontWeight: 'bold', color: '#2563eb' }}>{result.percentage}%</span>
            </div>
            <p style={{ fontSize: '18px', color: '#475467', marginBottom: '1.5rem' }}>{result.score} / {result.total_marks} marks</p>
            <button className="btn-primary" onClick={() => setResult(null)}>Back to Assessments</button>
          </div>
        </div>
      </Layout>
    );
  }

  if (activeAssignment) {
    return (
      <Layout title={activeAssignment.title}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <p style={{ color: '#667085', fontSize: '13px' }}>{activeAssignment.description} - {activeAssignment.duration_minutes} min</p>
          <span className="badge" style={{ background: '#fef3c7', color: '#92400e' }}>{Object.keys(answers).length}/{questions.length} answered</span>
        </div>
        {questions.map((q, i) => (
          <div key={q.id} className="card">
            <p style={{ marginBottom: '1rem', fontSize: '15px', display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
              <strong>Q{i + 1}. {q.text}</strong>
              <span className="badge" style={{ background: '#eff6ff', color: '#1d4ed8', whiteSpace: 'nowrap' }}>{q.marks}m</span>
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              {['A', 'B', 'C', 'D'].map(opt => (
                <label key={opt} style={{ padding: '0.6rem 0.75rem', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', background: answers[q.id] === opt ? '#eff6ff' : '#f8fafc', border: answers[q.id] === opt ? '1px solid #2563eb' : '1px solid #e6eaf0' }}>
                  <input type="radio" name={`q_${q.id}`} value={opt} checked={answers[q.id] === opt} onChange={() => setAnswers({ ...answers, [q.id]: opt })} style={{ marginRight: '8px', width: 'auto' }} />
                  <strong>{opt}.</strong>&nbsp;{q[`option_${opt.toLowerCase()}`]}
                </label>
              ))}
            </div>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '0.5rem' }}>
          <button className="btn-secondary" onClick={() => setActiveAssignment(null)}>Cancel</button>
          <button className="btn-success" onClick={handleSubmit} disabled={submitting}>{submitting ? 'Submitting...' : 'Submit Test'}</button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Assessments">
      <Toast toasts={toasts} remove={id => setToasts(p => p.filter(t => t.id !== id))} />
      {assignments.length === 0 && <p style={{ textAlign: 'center', color: '#98a2b3', padding: '3rem' }}>No assessments assigned yet.</p>}
      {assignments.map(a => (
        <div key={a.id} className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem', gap: '1rem' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px' }}>{a.assessment.title}</h3>
              <p style={{ color: '#667085', fontSize: '13px', margin: '4px 0 0' }}>{a.assessment.question_count} questions - {a.assessment.duration_minutes} min</p>
            </div>
            <span className="badge" style={{ background: a.is_completed ? '#dcfce7' : '#eff6ff', color: a.is_completed ? '#166534' : '#1d4ed8' }}>{a.is_completed ? 'Completed' : 'Pending'}</span>
          </div>
          {a.is_completed && a.result && (
            <div style={{ display: 'flex', gap: '1.5rem', fontSize: '14px', color: '#475467', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
              <span>Score: <strong>{a.result.score}/{a.result.total_marks}</strong></span>
              <span>Percentage: <strong>{a.result.percentage}%</strong></span>
              <span>Submitted: {new Date(a.result.submitted_at).toLocaleDateString()}</span>
            </div>
          )}
          {!a.is_completed && <button className="btn-primary" onClick={() => startTest(a.id)}>Start Test</button>}
        </div>
      ))}
    </Layout>
  );
};

export default MyAssessments;
