import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import Toast, { useToast } from '../components/Toast';

const CATEGORIES = [
  { value: '', label: 'All Categories' },
  { value: 'hr', label: 'HR' },
  { value: 'technical', label: 'Technical' },
  { value: 'behavioral', label: 'Behavioral' },
  { value: 'project', label: 'Project-Based' },
];

const CAT_COLORS = { hr: '#7c3aed', technical: '#2563eb', behavioral: '#16a34a', project: '#d97706' };

const QuestionBank = () => {
  const [questions, setQuestions] = useState([]);
  const [toasts, setToasts] = useState([]);
  const toast = useToast(setToasts);
  const [filters, setFilters] = useState({ category: '', search: '' });
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ question: '', category: 'technical', tags: '' });
  const [saving, setSaving] = useState(false);

  const fetchQuestions = useCallback(() => {
    const params = new URLSearchParams();
    if (filters.category) params.append('category', filters.category);
    if (filters.search) params.append('search', filters.search);
    api.get(`/interviews/question-bank/?${params}`).then(({ data }) => setQuestions(data)).catch(() => {});
  }, [filters]);

  useEffect(() => { fetchQuestions(); }, [fetchQuestions]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editItem) {
        await api.patch(`/interviews/question-bank/${editItem.id}/`, form);
        toast('Question updated.');
      } else {
        await api.post('/interviews/question-bank/', form);
        toast('Question added.');
      }
      setShowForm(false);
      setEditItem(null);
      setForm({ question: '', category: 'technical', tags: '' });
      fetchQuestions();
    } catch {
      toast('Failed to save question.', 'error');
    }
    setSaving(false);
  };

  const handleEdit = (q) => {
    setEditItem(q);
    setForm({ question: q.question, category: q.category, tags: q.tags || '' });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/interviews/question-bank/${id}/`);
      toast('Question deleted.');
      fetchQuestions();
    } catch {
      toast('Failed to delete.', 'error');
    }
  };

  return (
    <Layout title="Question Bank">
      <Toast toasts={toasts} remove={id => setToasts(p => p.filter(t => t.id !== id))} />

      <div style={s.topBar}>
        <div style={s.filters}>
          <input style={s.input} placeholder="Search questions..." value={filters.search}
            onChange={e => setFilters({ ...filters, search: e.target.value })} />
          <select style={s.select} value={filters.category}
            onChange={e => setFilters({ ...filters, category: e.target.value })}>
            {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>
        <button className="btn-primary" onClick={() => { setShowForm(!showForm); setEditItem(null); setForm({ question: '', category: 'technical', tags: '' }); }}>
          {showForm && !editItem ? 'Cancel' : '+ Add Question'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>{editItem ? 'Edit Question' : 'Add New Question'}</h3>
          <form onSubmit={handleSubmit}>
            <textarea style={{ ...s.textarea, minHeight: 80 }} placeholder="Enter question..." value={form.question}
              onChange={e => setForm({ ...form, question: e.target.value })} required />
            <div style={s.row}>
              <div>
                <label style={s.label}>Category</label>
                <select style={s.select} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.slice(1).map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
              <div>
                <label style={s.label}>Tags (comma-separated)</label>
                <input style={s.input} placeholder="react, hooks, performance" value={form.tags}
                  onChange={e => setForm({ ...form, tags: e.target.value })} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn-primary" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
              <button className="btn-secondary" type="button" onClick={() => { setShowForm(false); setEditItem(null); }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginBottom: '1rem', flexWrap: 'wrap' }}>
        {CATEGORIES.slice(1).map(c => (
          <span key={c.value} style={{ ...s.catBadge, background: CAT_COLORS[c.value] + '18', color: CAT_COLORS[c.value], border: `1px solid ${CAT_COLORS[c.value]}40` }}>
            {c.label}: {questions.filter(q => q.category === c.value).length}
          </span>
        ))}
        <span style={s.catBadge}>Total: {questions.length}</span>
      </div>

      {questions.length === 0 && <p style={s.empty}>No questions found. Add your first question!</p>}
      <div style={s.list}>
        {questions.map(q => (
          <div key={q.id} className="card" style={s.qCard}>
            <div style={s.qTop}>
              <span style={{ ...s.catChip, background: CAT_COLORS[q.category] + '18', color: CAT_COLORS[q.category] }}>
                {CATEGORIES.find(c => c.value === q.category)?.label}
              </span>
              <div style={s.qActions}>
                <button style={s.iconBtn} onClick={() => handleEdit(q)} title="Edit"><Icon name="user" size={14} /></button>
                <button style={{ ...s.iconBtn, color: '#dc2626' }} onClick={() => handleDelete(q.id)} title="Delete"><Icon name="x" size={14} /></button>
              </div>
            </div>
            <p style={s.qText}>{q.question}</p>
            {q.tags && (
              <div style={s.tags}>
                {q.tags.split(',').map((t, i) => <span key={i} style={s.tag}>{t.trim()}</span>)}
              </div>
            )}
          </div>
        ))}
      </div>
    </Layout>
  );
};

const s = {
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: 8 },
  filters: { display: 'flex', gap: 8, flex: 1, flexWrap: 'wrap' },
  input: { flex: '1 1 200px', marginBottom: 0 },
  select: { flex: '0 0 160px', padding: '0.55rem 0.75rem', border: '1px solid #d8dee8', borderRadius: 8, fontSize: 14, background: '#fff', color: '#344054', marginBottom: 0 },
  textarea: { width: '100%', marginBottom: '0.75rem' },
  row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' },
  label: { display: 'block', fontSize: 13, color: '#475467', marginBottom: 4, fontWeight: 600 },
  list: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  qCard: { padding: '1rem' },
  qTop: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  catChip: { padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700 },
  catBadge: { padding: '4px 12px', borderRadius: 999, fontSize: 12, fontWeight: 600, background: '#f0f4f8', color: '#475467' },
  qText: { fontSize: 14, color: '#172033', margin: '0 0 8px', lineHeight: 1.6 },
  tags: { display: 'flex', gap: 4, flexWrap: 'wrap' },
  tag: { background: '#f8fafc', border: '1px solid #e6eaf0', color: '#475467', padding: '2px 8px', borderRadius: 4, fontSize: 11 },
  qActions: { display: 'flex', gap: 6 },
  iconBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#475467', padding: 4, minHeight: 'unset', display: 'flex', alignItems: 'center' },
  empty: { color: '#98a2b3', textAlign: 'center', padding: '3rem' },
};

export default QuestionBank;
