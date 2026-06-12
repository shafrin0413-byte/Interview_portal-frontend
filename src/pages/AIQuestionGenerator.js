import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import api from '../api/axios';
import Toast, { useToast } from '../components/Toast';

const LEVELS = [
  { value: 'Junior', label: 'Junior' },
  { value: 'Mid', label: 'Mid-Level' },
  { value: 'Senior', label: 'Senior' },
];

const AIQuestionGenerator = () => {
  const [form, setForm] = useState({ job_title: '', skills: '', experience_level: 'Mid' });
  const [saved, setSaved] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editQuestions, setEditQuestions] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [toasts, setToasts] = useState([]);
  const toast = useToast(setToasts);

  const fetchSaved = () =>
    api.get('/ai/questions/').then(({ data }) => setSaved(data)).catch(() => {});

  useEffect(() => { fetchSaved(); }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!form.job_title.trim()) { toast('Job title is required.', 'error'); return; }
    setGenerating(true);
    try {
      const { data } = await api.post('/ai/questions/', {
        job_title: form.job_title.trim(),
        skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
        experience_level: form.experience_level,
      });
      toast(`Generated ${data.questions?.length || 0} questions for "${data.job_title}"!`);
      setForm({ job_title: '', skills: '', experience_level: 'Mid' });
      setExpandedId(data.id);
      fetchSaved();
    } catch {
      toast('Failed to generate questions. Please try again.', 'error');
    }
    setGenerating(false);
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditQuestions([...item.questions]);
    setExpandedId(item.id);
  };

  const handleSaveEdit = async (id) => {
    try {
      await api.patch(`/ai/questions/${id}/`, { questions: editQuestions.filter(q => q.trim()) });
      toast('Questions updated successfully.');
      setEditingId(null);
      fetchSaved();
    } catch {
      toast('Update failed.', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/ai/questions/${id}/`);
      toast('Question set deleted.');
      if (expandedId === id) setExpandedId(null);
      fetchSaved();
    } catch {
      toast('Delete failed.', 'error');
    }
  };

  const handleCopy = (questions) => {
    const text = questions.map((q, i) => `${i + 1}. ${q}`).join('\n');
    navigator.clipboard.writeText(text).then(() => toast('Questions copied to clipboard!'));
  };

  return (
    <Layout title="AI Question Generator">
      <Toast toasts={toasts} remove={id => setToasts(p => p.filter(t => t.id !== id))} />

      {/* Generate Form */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={s.cardTitle}><Icon name="bot" size={18} /> Generate AI Interview Questions</h3>
        <p style={s.subtitle}>AI generates relevant questions based on job title, skills, and experience level.</p>
        <form onSubmit={handleGenerate}>
          <div style={s.formRow}>
            <div style={s.formGroup}>
              <label style={s.label}>Job Title *</label>
              <input style={s.input} placeholder="e.g. Frontend Developer, Data Scientist"
                value={form.job_title} onChange={e => setForm({ ...form, job_title: e.target.value })} required />
            </div>
            <div style={{ flex: '0 0 160px' }}>
              <label style={s.label}>Experience Level</label>
              <select style={s.select} value={form.experience_level}
                onChange={e => setForm({ ...form, experience_level: e.target.value })}>
                {LEVELS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
              </select>
            </div>
          </div>
          <div style={s.formGroup}>
            <label style={s.label}>Skills <span style={{ fontWeight: 400, color: '#98a2b3' }}>(comma-separated)</span></label>
            <input style={s.input} placeholder="e.g. React, JavaScript, Node.js, SQL"
              value={form.skills} onChange={e => setForm({ ...form, skills: e.target.value })} />
          </div>
          <button className="btn-primary" type="submit" disabled={generating}
            style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {generating
              ? <><div style={s.spinner} /> Generating Questions...</>
              : <><Icon name="zap" size={16} /> Generate Questions</>}
          </button>
        </form>
      </div>

      {/* Saved Question Sets */}
      {saved.length === 0 ? (
        <div className="card" style={s.emptyState}>
          <Icon name="clipboard" size={40} />
          <p style={{ margin: '0.5rem 0 0', color: '#667085' }}>No question sets yet. Generate your first set above!</p>
        </div>
      ) : (
        <div>
          <div style={s.sectionHeader}>
            <h3 style={s.sectionTitle}>Saved Question Sets</h3>
            <span style={s.countBadge}>{saved.length} sets</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {saved.map(item => (
              <div key={item.id} className="card" style={{ padding: '1rem' }}>
                {/* Header */}
                <div style={s.itemHeader}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <h4 style={{ margin: 0, fontSize: 15, color: '#172033' }}>{item.job_title}</h4>
                      <span style={s.levelBadge}>{item.experience_level}</span>
                      <span style={s.countChip}>{item.questions?.length || 0} questions</span>
                    </div>
                    {item.skills?.length > 0 && (
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 6 }}>
                        {item.skills.map((sk, i) => <span key={i} style={s.skillTag}>{sk}</span>)}
                      </div>
                    )}
                    <span style={s.dateText}>{new Date(item.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                  </div>
                  <div style={s.actions}>
                    <button style={s.iconBtn} title="Copy all questions"
                      onClick={() => handleCopy(item.questions)}>
                      <Icon name="clipboard" size={14} />
                    </button>
                    <button style={s.iconBtn} title="Edit questions"
                      onClick={() => startEdit(item)}>
                      <Icon name="edit" size={14} />
                    </button>
                    <button style={{ ...s.iconBtn, ...s.expandBtn,
                      background: expandedId === item.id ? '#eff6ff' : undefined,
                      color: expandedId === item.id ? '#2563eb' : undefined }}
                      onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}>
                      <Icon name={expandedId === item.id ? 'chevronUp' : 'chevronDown'} size={15} />
                    </button>
                    <button style={{ ...s.iconBtn, color: '#dc2626' }} title="Delete"
                      onClick={() => handleDelete(item.id)}>
                      <Icon name="trash" size={14} />
                    </button>
                  </div>
                </div>

                {/* Questions List */}
                {expandedId === item.id && (
                  <div style={s.qList}>
                    {editingId === item.id ? (
                      <>
                        {editQuestions.map((q, i) => (
                          <div key={i} style={s.editRow}>
                            <span style={s.qNum}>{i + 1}.</span>
                            <textarea style={s.qInput} value={q}
                              onChange={e => {
                                const updated = [...editQuestions];
                                updated[i] = e.target.value;
                                setEditQuestions(updated);
                              }} rows={2} />
                            <button style={{ ...s.iconBtn, color: '#dc2626', flexShrink: 0 }}
                              onClick={() => setEditQuestions(editQuestions.filter((_, idx) => idx !== i))}>
                              <Icon name="x" size={13} />
                            </button>
                          </div>
                        ))}
                        <button style={s.addQBtn}
                          onClick={() => setEditQuestions([...editQuestions, ''])}>
                          + Add Question
                        </button>
                        <div style={{ display: 'flex', gap: 8, marginTop: '0.75rem' }}>
                          <button className="btn-primary" style={s.btnSm}
                            onClick={() => handleSaveEdit(item.id)}>Save Changes</button>
                          <button className="btn-secondary" style={s.btnSm}
                            onClick={() => setEditingId(null)}>Cancel</button>
                        </div>
                      </>
                    ) : (
                      item.questions.map((q, i) => (
                        <div key={i} style={s.qItem}>
                          <span style={s.qNum}>{i + 1}.</span>
                          <span style={s.qText}>{q}</span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </Layout>
  );
};

const s = {
  cardTitle: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.4rem', fontSize: 16, fontWeight: 700 },
  subtitle: { fontSize: 13, color: '#667085', marginBottom: '1rem' },
  formRow: { display: 'flex', gap: '0.75rem', marginBottom: '0.75rem', flexWrap: 'wrap' },
  formGroup: { flex: 1, minWidth: 200, marginBottom: '0.75rem' },
  label: { display: 'block', fontSize: 13, color: '#344054', fontWeight: 600, marginBottom: 4 },
  input: { width: '100%', marginBottom: 0 },
  select: { width: '100%', padding: '0.55rem 0.75rem', border: '1px solid #d8dee8', borderRadius: 8, fontSize: 14, background: '#fff', color: '#344054' },
  spinner: { width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
  emptyState: { textAlign: 'center', padding: '3rem', color: '#98a2b3' },
  sectionHeader: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: '0.75rem' },
  sectionTitle: { fontSize: 15, fontWeight: 700, color: '#344054', margin: 0 },
  countBadge: { background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe', padding: '2px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600 },
  itemHeader: { display: 'flex', alignItems: 'flex-start', gap: '0.75rem', flexWrap: 'wrap' },
  levelBadge: { background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 700 },
  countChip: { background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0', padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 600 },
  skillTag: { background: '#f8fafc', border: '1px solid #e6eaf0', color: '#475467', padding: '2px 8px', borderRadius: 4, fontSize: 11 },
  dateText: { display: 'block', fontSize: 11, color: '#98a2b3', marginTop: 4 },
  actions: { display: 'flex', gap: 4, alignItems: 'center', flexShrink: 0 },
  iconBtn: { background: 'none', border: '1px solid #e6eaf0', borderRadius: 6, cursor: 'pointer', color: '#475467', padding: '5px 8px', minHeight: 'unset', display: 'flex', alignItems: 'center' },
  expandBtn: { background: '#f8fafc' },
  qList: { borderTop: '1px solid #e6eaf0', paddingTop: '0.75rem', marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: 2 },
  qItem: { display: 'flex', gap: 8, padding: '0.45rem 0.5rem', borderRadius: 6, transition: 'background 0.15s' },
  qNum: { color: '#2563eb', fontWeight: 700, fontSize: 13, flexShrink: 0, minWidth: 22 },
  qText: { fontSize: 14, color: '#344054', lineHeight: 1.6 },
  editRow: { display: 'flex', gap: 8, marginBottom: 6, alignItems: 'flex-start' },
  qInput: { flex: 1, fontSize: 14, padding: '6px 10px', borderRadius: 6, border: '1px solid #d8dee8', fontFamily: 'inherit', resize: 'vertical' },
  addQBtn: { background: 'none', border: '1px dashed #bfdbfe', color: '#2563eb', borderRadius: 6, padding: '6px 12px', fontSize: 13, cursor: 'pointer', width: '100%', marginTop: 4 },
  btnSm: { padding: '5px 12px', fontSize: 13, minHeight: 'unset' },
};

export default AIQuestionGenerator;
