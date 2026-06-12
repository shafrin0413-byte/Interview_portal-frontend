import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import api from '../api/axios';

const MatchBar = ({ percentage }) => {
  const color = percentage >= 70 ? '#16a34a' : percentage >= 40 ? '#d97706' : '#dc2626';
  return (
    <div style={s.barWrap}>
      <div style={{ ...s.barFill, width: `${percentage}%`, background: color }} />
    </div>
  );
};

const JobMatchPage = () => {
  const [jobs, setJobs] = useState([]);
  const [matches, setMatches] = useState({});
  const [loading, setLoading] = useState({});

  useEffect(() => {
    api.get('/jobs/').then(({ data }) => setJobs(data));
  }, []);

  const checkMatch = async (jobId) => {
    setLoading(l => ({ ...l, [jobId]: true }));
    try {
      const { data } = await api.get(`/ai/job-match/${jobId}/`);
      setMatches(m => ({ ...m, [jobId]: data }));
    } finally {
      setLoading(l => ({ ...l, [jobId]: false }));
    }
  };

  return (
    <Layout title="Job Match">
      <p style={{ color: '#667085', marginBottom: '1.5rem' }}>
        Check how well your skills match each job's requirements.
      </p>

      {jobs.length === 0 && <p style={s.empty}>No open jobs available.</p>}

      {jobs.map(job => {
        const match = matches[job.id];
        const pct = match?.match_percentage ?? null;
        const color = pct !== null ? (pct >= 70 ? '#16a34a' : pct >= 40 ? '#d97706' : '#dc2626') : '#667085';

        return (
          <div key={job.id} className="card">
            <div style={s.jobHeader}>
              <div>
                <h3 style={{ margin: 0, fontSize: 16 }}>{job.title}</h3>
                <p style={{ color: '#667085', fontSize: 13, margin: '3px 0' }}>{job.company} {job.location && `· ${job.location}`}</p>
                {job.skills_required && (
                  <p style={{ fontSize: 13, color: '#475467', marginTop: 4 }}>
                    <strong>Required:</strong> {job.skills_required}
                  </p>
                )}
              </div>
              <button className="btn-primary" style={s.btnSm} onClick={() => checkMatch(job.id)} disabled={loading[job.id]}>
                {loading[job.id] ? 'Checking...' : <><Icon name="zap" size={15} /> Check Match</>}
              </button>
            </div>

            {match && (
              <div style={s.matchResult}>
                <div style={s.pctRow}>
                  <span style={{ fontSize: 13, color: '#475467' }}>Match Score</span>
                  <span style={{ fontSize: 22, fontWeight: 700, color }}>{pct}%</span>
                </div>
                <MatchBar percentage={pct} />

                <div style={s.skillsRow}>
                  <div style={s.skillCol}>
                    <p style={{ ...s.skillLabel, color: '#16a34a' }}><Icon name="check" size={14} /> Matching Skills</p>
                    {match.matching_skills.length === 0
                      ? <p style={s.none}>None</p>
                      : <div className="tag-container">
                          {match.matching_skills.map((sk, i) => (
                            <span key={i} style={{ ...s.tag, background: '#f0fdf4', color: '#166534' }}>{sk}</span>
                          ))}
                        </div>
                    }
                  </div>
                  <div style={s.skillCol}>
                    <p style={{ ...s.skillLabel, color: '#dc2626' }}><Icon name="x" size={14} /> Missing Skills</p>
                    {match.missing_skills.length === 0
                      ? <p style={s.none}>None — great match!</p>
                      : <div className="tag-container">
                          {match.missing_skills.map((sk, i) => (
                            <span key={i} style={{ ...s.tag, background: '#fef2f2', color: '#991b1b' }}>{sk}</span>
                          ))}
                        </div>
                    }
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </Layout>
  );
};

const s = {
  empty: { textAlign: 'center', color: '#98a2b3', padding: '3rem' },
  jobHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' },
  btnSm: { flexShrink: 0, padding: '6px 14px', fontSize: 13 },
  matchResult: { marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #e6eaf0' },
  pctRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  barWrap: { height: 10, background: '#e6eaf0', borderRadius: 999, overflow: 'hidden', marginBottom: '1rem' },
  barFill: { height: '100%', borderRadius: 999, transition: 'width 0.6s ease' },
  skillsRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' },
  skillCol: {},
  skillLabel: { fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5, marginBottom: 6 },
  none: { color: '#98a2b3', fontSize: 13 },
  tag: { padding: '4px 10px', borderRadius: 999, fontSize: 13, fontWeight: 600 },
};

export default JobMatchPage;
