import { useState } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import Toast, { useToast } from '../components/Toast';

const TABS = [
  { id: 'guidance', label: 'Career Guidance', icon: 'trendingUp' },
  { id: 'skill_gap', label: 'Skill Gap Analysis', icon: 'zap' },
  { id: 'cover_letter', label: 'Cover Letter', icon: 'clipboard' },
  { id: 'tailoring', label: 'Resume Tailoring', icon: 'star' },
  { id: 'career_twin', label: 'Career Twin Roadmap', icon: 'bot' },
];

const CareerGuidance = () => {
  const [tab, setTab] = useState('guidance');
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState([]);
  const toast = useToast(setToasts);
  const [inputs, setInputs] = useState({ target_role: '', job_description: '' });

  const fetch = async (tabId) => {
    setLoading(true);
    setData({});
    try {
      let res;
      if (tabId === 'guidance') res = await api.get('/ai/career-guidance/');
      else if (tabId === 'career_twin') res = await api.get('/ai/career-twin/');
      else if (tabId === 'skill_gap') res = await api.post('/ai/skill-gap/', { target_role: inputs.target_role });
      else if (tabId === 'cover_letter') res = await api.post('/ai/cover-letter/', { job_description: inputs.job_description });
      else if (tabId === 'tailoring') res = await api.post('/ai/resume-tailoring/', { job_description: inputs.job_description });
      setData(res.data);
    } catch { toast('AI request failed. Please try again.', 'error'); }
    setLoading(false);
  };

  const handleTabChange = (t) => {
    setTab(t);
    setData({});
    if (t === 'guidance' || t === 'career_twin') fetch(t);
  };

  return (
    <Layout title="AI Career Guidance">
      <Toast toasts={toasts} remove={id => setToasts(p => p.filter(t => t.id !== id))} />

      {/* Tabs */}
      <div style={s.tabs}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => handleTabChange(t.id)}
            style={{ ...s.tab, ...(tab === t.id ? s.tabActive : {}) }}>
            <Icon name={t.icon} size={14} /> {t.label}
          </button>
        ))}
      </div>

      {/* Skill Gap */}
      {tab === 'skill_gap' && (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <label style={s.label}>Target Role</label>
          <input style={s.input} placeholder="e.g., Senior React Developer, Data Scientist"
            value={inputs.target_role} onChange={e => setInputs({ ...inputs, target_role: e.target.value })} />
          <button className="btn-primary" onClick={() => fetch('skill_gap')} disabled={loading}>
            {loading ? 'Analyzing...' : 'Analyze Skill Gap'}
          </button>
        </div>
      )}

      {/* Cover Letter / Tailoring input */}
      {(tab === 'cover_letter' || tab === 'tailoring') && (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <label style={s.label}>Job Description</label>
          <textarea style={{ ...s.textarea, minHeight: 100 }}
            placeholder="Paste the job description here..."
            value={inputs.job_description}
            onChange={e => setInputs({ ...inputs, job_description: e.target.value })} />
          <button className="btn-primary" onClick={() => fetch(tab)} disabled={loading}>
            {loading ? 'Generating...' : tab === 'cover_letter' ? 'Generate Cover Letter' : 'Analyze & Tailor'}
          </button>
        </div>
      )}

      {loading && <div style={s.loadingCard}><div style={s.spinner} /><span style={{ color: '#667085' }}>AI is processing...</span></div>}

      {/* Career Guidance Results */}
      {tab === 'guidance' && data.recommended_skills && (
        <div style={s.grid}>
          <Section title="Recommended Skills" icon="zap" items={data.recommended_skills} color="#2563eb" />
          <Section title="Certifications" icon="star" items={data.certifications} color="#7c3aed" />
          <Section title="Career Path" icon="trendingUp" items={data.career_path} color="#16a34a" numbered />
          <Section title="Learning Resources" icon="clipboard" items={data.learning_resources} color="#d97706" />
        </div>
      )}

      {/* Skill Gap Results */}
      {tab === 'skill_gap' && data.missing_skills && (
        <div style={s.grid}>
          <Section title="Missing Skills" icon="x" items={data.missing_skills} color="#dc2626" />
          <Section title="Recommended Skills" icon="zap" items={data.recommended_skills} color="#2563eb" />
          <div className="card" style={{ gridColumn: 'span 2' }}>
            <h4 style={s.sectionTitle}><Icon name="trendingUp" size={14} /> Learning Path</h4>
            {data.learning_path?.map((step, i) => (
              <div key={i} style={s.stepRow}>
                <span style={s.stepNum}>{i + 1}</span>
                <span style={{ fontSize: 14, color: '#344054' }}>{step}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cover Letter Results */}
      {tab === 'cover_letter' && data.cover_letter && (
        <div className="card">
          <div style={s.resultHeader}>
            <h4 style={s.sectionTitle}><Icon name="clipboard" size={14} /> Generated Cover Letter</h4>
            <button className="btn-secondary" style={s.copyBtn} onClick={() => { navigator.clipboard.writeText(data.cover_letter); toast('Copied!'); }}>
              <Icon name="clipboard" size={13} /> Copy
            </button>
          </div>
          <pre style={s.preText}>{data.cover_letter}</pre>
        </div>
      )}

      {/* Resume Tailoring Results */}
      {tab === 'tailoring' && data.matching_keywords && (
        <div style={s.grid}>
          <div className="card">
            <h4 style={s.sectionTitle}><Icon name="check" size={14} color="#16a34a" /> Matching Keywords</h4>
            <div style={s.chips}>{data.matching_keywords?.map((k, i) => <span key={i} style={s.chipGreen}>{k}</span>)}</div>
          </div>
          <div className="card">
            <h4 style={s.sectionTitle}><Icon name="x" size={14} color="#dc2626" /> Missing Keywords</h4>
            <div style={s.chips}>{data.missing_keywords?.map((k, i) => <span key={i} style={s.chipRed}>{k}</span>)}</div>
          </div>
          <div className="card" style={{ gridColumn: 'span 2' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '0.75rem' }}>
              <h4 style={{ ...s.sectionTitle, marginBottom: 0 }}>ATS Score</h4>
              <span style={{ fontSize: 22, fontWeight: 800, color: data.score >= 70 ? '#16a34a' : '#dc2626' }}>{data.score}%</span>
            </div>
            <h4 style={s.sectionTitle}><Icon name="bot" size={14} /> ATS Suggestions</h4>
            {data.ats_suggestions?.map((s, i) => <div key={i} style={st.suggestion}>• {s}</div>)}
          </div>
        </div>
      )}

      {/* Career Twin Roadmap */}
      {tab === 'career_twin' && (data.six_month || data.one_year || data.three_year) && (
        <div style={s.grid}>
          {[
            { key: 'six_month', label: '6 Months', color: '#2563eb' },
            { key: 'one_year', label: '1 Year', color: '#7c3aed' },
            { key: 'three_year', label: '3 Years', color: '#16a34a' },
          ].map(period => {
            const d = data[period.key];
            if (!d) return null;
            return (
              <div key={period.key} className="card" style={{ borderTop: `4px solid ${period.color}` }}>
                <h4 style={{ ...s.sectionTitle, color: period.color }}>{period.label} Roadmap</h4>
                <p style={{ fontWeight: 700, margin: '0 0 8px', color: '#172033' }}>Target: {d.target_role}</p>
                {d.estimated_salary_range && <p style={{ fontSize: 13, color: '#16a34a', fontWeight: 700, margin: '0 0 8px' }}>{d.estimated_salary_range}</p>}
                <div style={{ marginBottom: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#475467' }}>Skills to Learn:</span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                    {d.skills_to_learn?.map((sk, i) => <span key={i} style={{ ...s.chipGreen }}>{sk}</span>)}
                  </div>
                </div>
                <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: 13, color: '#344054' }}>
                  {d.actions?.map((a, i) => <li key={i} style={{ marginBottom: 3 }}>{a}</li>)}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </Layout>
  );
};

const Section = ({ title, icon, items, color, numbered }) => (
  <div className="card">
    <h4 style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 700, marginBottom: '0.75rem', color }}><Icon name={icon} size={14} />{title}</h4>
    {items?.map((item, i) => (
      <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 6, fontSize: 13, color: '#344054' }}>
        {numbered ? <span style={{ background: color, color: '#fff', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, flexShrink: 0 }}>{i + 1}</span>
          : <span style={{ color, flexShrink: 0 }}>•</span>}
        {item}
      </div>
    ))}
  </div>
);

const s = {
  tabs: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: '1rem' },
  tab: { display: 'flex', alignItems: 'center', gap: 6, padding: '0.5rem 0.85rem', borderRadius: 8, border: '1px solid #e6eaf0', background: '#f8fafc', color: '#475467', cursor: 'pointer', fontSize: 13, minHeight: 'unset' },
  tabActive: { background: '#eff6ff', borderColor: '#bfdbfe', color: '#1e40af', fontWeight: 700 },
  label: { display: 'block', fontSize: 13, color: '#475467', fontWeight: 600, marginBottom: 4 },
  input: { width: '100%', marginBottom: '0.75rem' },
  textarea: { width: '100%', marginBottom: '0.75rem' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' },
  loadingCard: { display: 'flex', alignItems: 'center', gap: 12, padding: '1rem', color: '#667085', fontSize: 14 },
  spinner: { width: 20, height: 20, border: '3px solid #bfdbfe', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
  sectionTitle: { display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 700, marginBottom: '0.5rem' },
  stepRow: { display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 8 },
  stepNum: { background: '#2563eb', color: '#fff', borderRadius: '50%', width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 },
  chips: { display: 'flex', flexWrap: 'wrap', gap: 6 },
  chipGreen: { background: '#f0fdf4', color: '#166534', padding: '3px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600 },
  chipRed: { background: '#fef2f2', color: '#991b1b', padding: '3px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600 },
  resultHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' },
  copyBtn: { display: 'flex', alignItems: 'center', gap: 6, padding: '5px 12px', fontSize: 12, minHeight: 32 },
  preText: { margin: 0, fontFamily: 'inherit', fontSize: 14, color: '#172033', lineHeight: 1.7, whiteSpace: 'pre-wrap', wordBreak: 'break-word', background: '#f8fafc', padding: '1rem', borderRadius: 8 },
};

const st = { suggestion: { fontSize: 13, color: '#344054', marginBottom: 6, paddingLeft: 8 } };

export default CareerGuidance;
