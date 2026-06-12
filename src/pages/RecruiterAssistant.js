import { useState } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import Toast, { useToast } from '../components/Toast';

const TASKS = [
  { value: 'job_description', label: 'Generate Job Description', icon: 'briefcase', placeholder: 'e.g., Senior React Developer with 5 years experience, remote, fintech company' },
  { value: 'interview_questions', label: 'Generate Interview Questions', icon: 'clipboard', placeholder: 'e.g., React Developer, mid-level, focus on hooks and performance' },
  { value: 'hiring_feedback', label: 'Generate Hiring Feedback', icon: 'star', placeholder: 'e.g., Candidate showed strong React skills but weak system design knowledge' },
  { value: 'candidate_evaluation', label: 'Generate Candidate Evaluation', icon: 'user', placeholder: 'e.g., 5 years React, built 3 production apps, good communication, average problem-solving' },
];

const RecruiterAssistant = () => {
  const [task, setTask] = useState(TASKS[0].value);
  const [context, setContext] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState([]);
  const toast = useToast(setToasts);

  const currentTask = TASKS.find(t => t.value === task);

  const handleGenerate = async () => {
    if (!context.trim()) { toast('Please provide context.', 'error'); return; }
    setLoading(true);
    setResult('');
    try {
      const { data } = await api.post('/ai/recruiter-assistant/', { task, context });
      setResult(data.result);
    } catch {
      toast('AI generation failed. Please try again.', 'error');
    }
    setLoading(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result).then(() => toast('Copied to clipboard!'));
  };

  return (
    <Layout title="AI Recruiter Assistant">
      <Toast toasts={toasts} remove={id => setToasts(p => p.filter(t => t.id !== id))} />

      <div style={s.grid}>
        {/* Task Selector */}
        <div className="card" style={s.taskPanel}>
          <h3 style={s.heading}>Select Task</h3>
          {TASKS.map(t => (
            <button key={t.value} onClick={() => { setTask(t.value); setResult(''); setContext(''); }}
              style={{ ...s.taskBtn, ...(task === t.value ? s.taskBtnActive : {}) }}>
              <Icon name={t.icon} size={16} />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Input + Output */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card">
            <h3 style={s.heading}><Icon name={currentTask.icon} size={16} /> {currentTask.label}</h3>
            <label style={s.label}>Context / Details</label>
            <textarea style={{ ...s.textarea, minHeight: 100 }}
              placeholder={currentTask.placeholder}
              value={context}
              onChange={e => setContext(e.target.value)}
            />
            <button className="btn-primary" onClick={handleGenerate} disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="bot" size={16} />
              {loading ? 'Generating...' : 'Generate with AI'}
            </button>
          </div>

          {loading && (
            <div className="card" style={s.loadingCard}>
              <div style={s.loader} />
              <span style={{ color: '#667085', fontSize: 14 }}>AI is generating your content...</span>
            </div>
          )}

          {result && (
            <div className="card">
              <div style={s.resultHeader}>
                <h3 style={s.heading}>Generated Result</h3>
                <button className="btn-secondary" style={s.copyBtn} onClick={handleCopy}>
                  <Icon name="clipboard" size={14} /> Copy
                </button>
              </div>
              <div style={s.resultBox}>
                <pre style={s.resultText}>{result}</pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

const s = {
  grid: { display: 'flex', gap: '1rem', alignItems: 'flex-start', flexWrap: 'wrap' },
  taskPanel: { flex: '0 0 220px', display: 'flex', flexDirection: 'column', gap: 6 },
  heading: { display: 'flex', alignItems: 'center', gap: 7, marginBottom: '0.75rem', fontSize: 14, fontWeight: 700 },
  taskBtn: { display: 'flex', alignItems: 'center', gap: 10, padding: '0.65rem 0.85rem', borderRadius: 8, border: '1px solid #e6eaf0', background: '#f8fafc', color: '#344054', cursor: 'pointer', fontSize: 13, fontWeight: 500, width: '100%', textAlign: 'left', minHeight: 'unset' },
  taskBtnActive: { background: '#eff6ff', borderColor: '#bfdbfe', color: '#1e40af', fontWeight: 700 },
  label: { display: 'block', fontSize: 13, color: '#475467', marginBottom: 4, fontWeight: 600 },
  textarea: { width: '100%', marginBottom: '0.75rem' },
  loadingCard: { display: 'flex', alignItems: 'center', gap: 12 },
  loader: { width: 20, height: 20, border: '3px solid #bfdbfe', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
  resultHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' },
  copyBtn: { display: 'flex', alignItems: 'center', gap: 6, padding: '5px 12px', fontSize: 12, minHeight: 32 },
  resultBox: { background: '#f8fafc', border: '1px solid #e6eaf0', borderRadius: 8, padding: '1rem', maxHeight: 400, overflowY: 'auto' },
  resultText: { margin: 0, fontFamily: 'inherit', fontSize: 14, color: '#172033', lineHeight: 1.7, whiteSpace: 'pre-wrap', wordBreak: 'break-word' },
};

export default RecruiterAssistant;
