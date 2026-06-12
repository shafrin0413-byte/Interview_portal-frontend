import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import api from '../api/axios';

const STRENGTH_CONFIG = {
  'Excellent':        { color: '#16a34a', bg: '#f0fdf4', border: '#bbf7d0' },
  'Good':             { color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
  'Average':          { color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
  'Needs Improvement':{ color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
};

const Section = ({ icon, title, children }) => (
  <div className="card">
    <h3 style={s.sectionTitle}><Icon name={icon} size={18} /> {title}</h3>
    {children}
  </div>
);

const AIResumeAnalysis = () => {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/ai/resume-analysis/')
      .then(({ data }) => setAnalysis(data))
      .catch(() => setError('No resume analysis found. Please upload a resume first.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout title="Resume Analysis"><div style={s.center}>Analyzing your resume...</div></Layout>;

  const sc = analysis?.resume_strength ? STRENGTH_CONFIG[analysis.resume_strength] || STRENGTH_CONFIG['Average'] : null;

  return (
    <Layout title="AI Resume Analysis">
      {error && <div className="alert-error">{error}</div>}

      {analysis && (
        <>
          {/* Header Banner */}
          <div style={s.headerCard}>
            <div style={s.headerInner}>
              <div style={s.aiIcon}><Icon name="bot" size={24} /></div>
              <div>
                <h2 style={{ margin: 0, color: '#fff' }}>Resume Analysis</h2>
                <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 4 }}>
                  Last analyzed: {new Date(analysis.analyzed_at).toLocaleString()}
                </p>
              </div>
            </div>
            <div style={s.expBadge}>
              <Icon name="briefcase" size={16} />
              ~{analysis.experience_years} yrs experience
            </div>
          </div>

          {/* ATS Score Row */}
          <div style={s.atsRow}>
            {/* ATS Score Gauge */}
            <div className="card" style={s.atsCard}>
              <h3 style={s.sectionTitle}><Icon name="zap" size={16} /> ATS Score</h3>
              <div style={s.gaugeWrap}>
                <div style={s.gaugeOuter}>
                  <svg viewBox="0 0 100 60" style={s.gaugeSvg}>
                    <path d="M10 55 A 40 40 0 0 1 90 55" fill="none" stroke="#e6eaf0" strokeWidth="10" strokeLinecap="round" />
                    <path d="M10 55 A 40 40 0 0 1 90 55" fill="none"
                      stroke={analysis.ats_score >= 70 ? '#16a34a' : analysis.ats_score >= 50 ? '#d97706' : '#dc2626'}
                      strokeWidth="10" strokeLinecap="round"
                      strokeDasharray={`${(analysis.ats_score / 100) * 125.6} 125.6`} />
                  </svg>
                  <div style={s.gaugeCenter}>
                    <span style={{ fontSize: 24, fontWeight: 900, color: analysis.ats_score >= 70 ? '#16a34a' : analysis.ats_score >= 50 ? '#d97706' : '#dc2626' }}>{analysis.ats_score}</span>
                    <span style={{ fontSize: 11, color: '#667085' }}>/ 100</span>
                  </div>
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: '0 0 6px', fontSize: 13, color: '#475467' }}>Confidence: <strong>{analysis.ats_confidence}%</strong></p>
                  {sc && (
                    <span style={{ display: 'inline-block', background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`, padding: '4px 12px', borderRadius: 999, fontSize: 13, fontWeight: 700 }}>
                      {analysis.resume_strength}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Keywords */}
            <div className="card" style={s.atsCard}>
              <h3 style={s.sectionTitle}><Icon name="clipboard" size={16} /> ATS Keywords</h3>
              {analysis.missing_keywords?.length > 0 && (
                <div style={s.kwGroup}>
                  <span style={s.kwLabel}>Missing:</span>
                  <div style={s.kwChips}>{analysis.missing_keywords.map((k, i) => <span key={i} style={s.chipRed}>{k}</span>)}</div>
                </div>
              )}
              {analysis.recommended_keywords?.length > 0 && (
                <div style={s.kwGroup}>
                  <span style={s.kwLabel}>Recommended:</span>
                  <div style={s.kwChips}>{analysis.recommended_keywords.map((k, i) => <span key={i} style={s.chipBlue}>{k}</span>)}</div>
                </div>
              )}
              {!analysis.missing_keywords?.length && !analysis.recommended_keywords?.length && (
                <p style={s.empty}>Upload a resume to get keyword analysis.</p>
              )}
            </div>
          </div>

          <Section icon="wrench" title="Extracted Skills">
            {analysis.skills.length === 0
              ? <p style={s.empty}>No skills extracted.</p>
              : <div className="tag-container">
                  {analysis.skills.map((sk, i) => <span key={i} className="tag">{sk}</span>)}
                </div>
            }
          </Section>

          <Section icon="graduation" title="Education">
            {analysis.education.length === 0
              ? <p style={s.empty}>No education data extracted.</p>
              : analysis.education.map((e, i) => (
                <div key={i} className="list-item">
                  <strong>{e.degree}</strong> — {e.institution}
                  {e.year && <span style={{ color: '#667085', marginLeft: 8 }}>({e.year})</span>}
                </div>
              ))
            }
          </Section>

          <Section icon="briefcase" title="Experience">
            {analysis.experience.length === 0
              ? <p style={s.empty}>No experience data extracted.</p>
              : analysis.experience.map((e, i) => (
                <div key={i} className="list-item">
                  <strong>{e.title}</strong> at {e.company}
                  {e.duration && <span style={{ color: '#667085', fontSize: 13, marginLeft: 8 }}>({e.duration})</span>}
                </div>
              ))
            }
          </Section>

          <Section icon="award" title="Certifications">
            {analysis.certifications.length === 0
              ? <p style={s.empty}>No certifications extracted.</p>
              : analysis.certifications.map((c, i) => (
                <div key={i} className="list-item">
                  <strong>{c.name}</strong>
                  {c.issuer && <span style={{ color: '#667085' }}> — {c.issuer}</span>}
                  {c.year && <span style={{ color: '#667085', fontSize: 13 }}> ({c.year})</span>}
                </div>
              ))
            }
          </Section>

          {analysis.improvement_suggestions?.length > 0 && (
            <Section icon="star" title="Improvement Suggestions">
              <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
                {analysis.improvement_suggestions.map((sg, i) => (
                  <li key={i} style={{ fontSize: 14, color: '#344054', marginBottom: 6, lineHeight: 1.6 }}>{sg}</li>
                ))}
              </ul>
            </Section>
          )}
        </>
      )}
    </Layout>
  );
};

const s = {
  center: { textAlign: 'center', padding: '3rem', color: '#667085' },
  sectionTitle: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.75rem', fontSize: 15, fontWeight: 700 },
  empty: { color: '#98a2b3', fontSize: 14 },
  headerCard: { background: 'linear-gradient(135deg, #1e3a5f, #2563eb)', borderRadius: 10, padding: '1.25rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' },
  headerInner: { display: 'flex', alignItems: 'center', gap: '1rem' },
  aiIcon: { width: 48, height: 48, borderRadius: 10, background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' },
  expBadge: { background: 'rgba(255,255,255,0.15)', color: '#fff', padding: '6px 14px', borderRadius: 999, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 },
  atsRow: { display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' },
  atsCard: { flex: '1 1 260px' },
  gaugeWrap: { display: 'flex', alignItems: 'center', gap: '1rem' },
  gaugeOuter: { position: 'relative', width: 100, height: 60, flexShrink: 0 },
  gaugeSvg: { width: '100%', height: '100%' },
  gaugeCenter: { position: 'absolute', bottom: 4, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' },
  kwGroup: { marginBottom: 10 },
  kwLabel: { fontSize: 11, fontWeight: 700, color: '#667085', textTransform: 'uppercase', display: 'block', marginBottom: 4 },
  kwChips: { display: 'flex', flexWrap: 'wrap', gap: 5 },
  chipRed: { background: '#fef2f2', color: '#991b1b', padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 600 },
  chipBlue: { background: '#eff6ff', color: '#1e40af', padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 600 },
};

export default AIResumeAnalysis;
