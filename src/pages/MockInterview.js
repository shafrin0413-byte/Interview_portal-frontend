import { useState } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import Toast, { useToast } from '../components/Toast';

const MockInterview = () => {
  const [role, setRole] = useState('Software Developer');
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [allResults, setAllResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState('setup'); // setup | interview | result
  const [toasts, setToasts] = useState([]);
  const toast = useToast(setToasts);

  const generateQuestions = async () => {
    if (!role.trim()) { toast('Please enter a role.', 'error'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/ai/mock-interview/', { action: 'generate', role });
      setQuestions(data.questions || []);
      setCurrentIdx(0);
      setAllResults([]);
      setEvaluation(null);
      setPhase('interview');
    } catch { toast('Failed to generate questions.', 'error'); }
    setLoading(false);
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) { toast('Please enter an answer.', 'error'); return; }
    setLoading(true);
    setEvaluation(null);
    try {
      const { data } = await api.post('/ai/mock-interview/', {
        action: 'evaluate',
        question: questions[currentIdx]?.question || questions[currentIdx],
        answer,
      });
      setEvaluation(data);
      setAllResults(prev => [...prev, { question: questions[currentIdx]?.question || questions[currentIdx], answer, evaluation: data }]);
    } catch { toast('Evaluation failed.', 'error'); }
    setLoading(false);
  };

  const nextQuestion = () => {
    setAnswer('');
    setEvaluation(null);
    if (currentIdx + 1 >= questions.length) {
      setPhase('result');
    } else {
      setCurrentIdx(prev => prev + 1);
    }
  };

  const overallScore = allResults.length > 0
    ? Math.round(allResults.reduce((s, r) => s + (r.evaluation?.score || 0), 0) / allResults.length)
    : 0;

  const scoreColor = overallScore >= 70 ? '#16a34a' : overallScore >= 50 ? '#d97706' : '#dc2626';

  const currentQ = questions[currentIdx];
  const qText = typeof currentQ === 'string' ? currentQ : currentQ?.question;
  const qType = typeof currentQ === 'object' ? currentQ?.type : null;

  return (
    <Layout title="AI Mock Interview">
      <Toast toasts={toasts} remove={id => setToasts(p => p.filter(t => t.id !== id))} />

      {/* Setup Phase */}
      {phase === 'setup' && (
        <div className="card" style={{ maxWidth: 540 }}>
          <h3 style={s.heading}><Icon name="mic" size={16} /> Start Mock Interview</h3>
          <label style={s.label}>Target Role</label>
          <input style={s.input} placeholder="e.g., React Developer, Java Engineer, HR Manager"
            value={role} onChange={e => setRole(e.target.value)} />
          <button className="btn-primary" onClick={generateQuestions} disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon name="bot" size={16} />
            {loading ? 'Generating Questions...' : 'Generate & Start Interview'}
          </button>
        </div>
      )}

      {/* Interview Phase */}
      {phase === 'interview' && questions.length > 0 && (
        <div>
          <div style={s.progress}>
            <span style={s.progressText}>Question {currentIdx + 1} of {questions.length}</span>
            <div style={s.progressBar}>
              <div style={{ ...s.progressFill, width: `${((currentIdx + 1) / questions.length) * 100}%` }} />
            </div>
          </div>

          <div className="card" style={{ marginBottom: '1rem' }}>
            <div style={s.qHeader}>
              {qType && <span style={{ ...s.typeBadge, ...TYPE_STYLES[qType] }}>{qType}</span>}
              <span style={s.qNum}>Q{currentIdx + 1}</span>
            </div>
            <p style={s.qText}>{qText}</p>
            <label style={s.label}>Your Answer</label>
            <textarea style={{ ...s.textarea, minHeight: 120 }} placeholder="Type your answer here..."
              value={answer} onChange={e => setAnswer(e.target.value)} disabled={!!evaluation} />
            {!evaluation && (
              <button className="btn-primary" onClick={handleSubmitAnswer} disabled={loading}>
                {loading ? 'Evaluating...' : 'Submit Answer'}
              </button>
            )}
          </div>

          {/* Evaluation */}
          {evaluation && (
            <div className="card" style={{ marginBottom: '1rem' }}>
              <h4 style={s.evalTitle}><Icon name="star" size={15} /> AI Evaluation</h4>
              <div style={s.scoreRow}>
                {[
                  { label: 'Overall', value: evaluation.score },
                  { label: 'Technical', value: evaluation.technical_accuracy },
                  { label: 'Communication', value: evaluation.communication },
                  { label: 'Clarity', value: evaluation.clarity },
                  { label: 'Completeness', value: evaluation.completeness },
                ].map((sc, i) => {
                  const c = sc.value >= 70 ? '#16a34a' : sc.value >= 50 ? '#d97706' : '#dc2626';
                  return (
                    <div key={i} style={s.scoreItem}>
                      <div style={{ ...s.scoreCircle, border: `3px solid ${c}`, color: c }}>{sc.value}</div>
                      <span style={s.scoreLabel}>{sc.label}</span>
                    </div>
                  );
                })}
              </div>
              {evaluation.strengths?.length > 0 && (
                <div style={s.feedSection}>
                  <strong style={{ color: '#16a34a' }}>Strengths:</strong>
                  <ul style={s.feedList}>{evaluation.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
                </div>
              )}
              {evaluation.weaknesses?.length > 0 && (
                <div style={s.feedSection}>
                  <strong style={{ color: '#dc2626' }}>Improvements:</strong>
                  <ul style={s.feedList}>{evaluation.weaknesses.map((w, i) => <li key={i}>{w}</li>)}</ul>
                </div>
              )}
              {evaluation.suggested_better_answer && (
                <div style={s.suggestion}>
                  <strong>Suggested Answer:</strong>
                  <p style={{ margin: '4px 0 0', color: '#344054' }}>{evaluation.suggested_better_answer}</p>
                </div>
              )}
              <button className="btn-primary" style={{ marginTop: '0.75rem' }} onClick={nextQuestion}>
                {currentIdx + 1 >= questions.length ? 'View Final Report' : 'Next Question →'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Results Phase */}
      {phase === 'result' && (
        <div>
          <div className="card" style={{ textAlign: 'center', marginBottom: '1rem' }}>
            <h2 style={{ color: scoreColor, fontSize: 40, margin: '0.5rem 0' }}>{overallScore}%</h2>
            <p style={{ fontSize: 16, color: '#344054', margin: 0 }}>
              {overallScore >= 70 ? '🎉 Great Performance!' : overallScore >= 50 ? '👍 Good Effort, Keep Practicing!' : '📚 Needs More Preparation'}
            </p>
            <p style={{ color: '#667085', fontSize: 13 }}>{allResults.length} questions answered</p>
            <button className="btn-primary" style={{ marginTop: '0.75rem' }} onClick={() => setPhase('setup')}>
              Start New Interview
            </button>
          </div>
          {allResults.map((r, i) => (
            <div key={i} className="card" style={{ marginBottom: '0.75rem' }}>
              <div style={s.qHeader}>
                <span style={s.qNum}>Q{i + 1}</span>
                <span style={{ ...s.scoreCircle, border: `2px solid ${r.evaluation?.score >= 70 ? '#16a34a' : '#dc2626'}`, color: r.evaluation?.score >= 70 ? '#16a34a' : '#dc2626', width: 32, height: 32, fontSize: 12 }}>{r.evaluation?.score}</span>
              </div>
              <p style={s.qText}>{r.question}</p>
              <p style={{ fontSize: 13, color: '#475467', background: '#f8fafc', padding: '0.6rem', borderRadius: 6 }}>{r.answer}</p>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
};

const TYPE_STYLES = {
  technical: { background: '#eff6ff', color: '#1e40af' },
  hr: { background: '#f5f3ff', color: '#6d28d9' },
  behavioral: { background: '#f0fdf4', color: '#166534' },
};

const s = {
  heading: { display: 'flex', alignItems: 'center', gap: 7, marginBottom: '1rem', fontSize: 15, fontWeight: 700 },
  label: { display: 'block', fontSize: 13, color: '#475467', marginBottom: 4, fontWeight: 600 },
  input: { marginBottom: '0.75rem', width: '100%' },
  textarea: { width: '100%', marginBottom: '0.75rem' },
  progress: { marginBottom: '1rem' },
  progressText: { fontSize: 13, color: '#475467', marginBottom: 6, display: 'block' },
  progressBar: { height: 8, background: '#e6eaf0', borderRadius: 999, overflow: 'hidden' },
  progressFill: { height: '100%', background: '#2563eb', borderRadius: 999, transition: 'width 0.4s' },
  qHeader: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 },
  qNum: { fontSize: 12, color: '#667085', fontWeight: 700 },
  typeBadge: { padding: '2px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700 },
  qText: { fontSize: 15, fontWeight: 600, color: '#172033', marginBottom: '0.75rem', lineHeight: 1.6 },
  evalTitle: { display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700, marginBottom: '0.75rem' },
  scoreRow: { display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: '0.75rem' },
  scoreItem: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 },
  scoreCircle: { width: 44, height: 44, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 14 },
  scoreLabel: { fontSize: 11, color: '#667085' },
  feedSection: { marginBottom: 8 },
  feedList: { margin: '4px 0 0', paddingLeft: '1.25rem', fontSize: 13, color: '#344054' },
  suggestion: { background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '0.75rem', borderRadius: 8, fontSize: 13 },
};

export default MockInterview;
