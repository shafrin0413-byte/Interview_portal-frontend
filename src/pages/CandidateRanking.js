import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import Select from '../components/Select';
import api from '../api/axios';

const ScoreBar = ({ value, color }) => (
  <div style={s.barWrap}>
    <div style={{ ...s.barFill, width: `${value}%`, background: color }} />
    <span style={s.barLabel}>{value}%</span>
  </div>
);

const medalColor = r => r === 1 ? '#f59e0b' : r === 2 ? '#94a3b8' : r === 3 ? '#b45309' : '#e6eaf0';
const medalText = r => r === 1 ? '#fff' : r === 2 ? '#fff' : r === 3 ? '#fff' : '#475467';

const CandidateRanking = () => {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState('');
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    api.get('/jobs/').then(({ data }) => setJobs(data));
  }, []);

  const fetchRankings = async (jobId) => {
    if (!jobId) return;
    setLoading(true);
    setRankings([]);
    try {
      const { data } = await api.get(`/ai/rankings/${jobId}/`);
      setRankings(data);
    } finally {
      setLoading(false);
    }
  };

  const handleJobChange = (e) => {
    setSelectedJob(e.target.value);
    fetchRankings(e.target.value);
    setExpanded(null);
  };

  return (
    <Layout title="Candidate Rankings">
      <div className="card" style={{ marginBottom: '1rem' }}>
        <div style={s.row}>
          <div style={{ flex: 1 }}>
            <label style={s.label}>Select Job to Rank Applicants</label>
          <Select
              value={selectedJob}
              placeholder="-- Select a Job --"
              options={jobs.map(j => ({ value: j.id, label: `${j.title} — ${j.company}` }))}
              onChange={handleJobChange}
            />
          </div>
          {selectedJob && (
            <button className="btn-primary" style={s.refreshBtn} onClick={() => fetchRankings(selectedJob)}>
              <Icon name="trendingUp" size={16} /> Re-rank
            </button>
          )}
        </div>
      </div>

      {loading && <div style={s.center}>Ranking candidates using AI...</div>}

      {!loading && selectedJob && rankings.length === 0 && (
        <div style={s.center}>No applicants for this job yet.</div>
      )}

      {rankings.map(r => (
        <div key={r.id} className="card" style={s.rankCard}>
          <div style={s.rankHeader}>
            <div style={{ ...s.medal, background: medalColor(r.rank), color: medalText(r.rank) }}>
              #{r.rank}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={s.nameRow}>
                <h3 style={{ margin: 0, fontSize: 16 }}>{r.candidate_name}</h3>
                <span style={s.totalBadge}>{r.total_score}% overall</span>
              </div>
              <p style={s.meta}>{r.candidate_email}</p>
              {r.candidate_headline && <p style={s.meta}>{r.candidate_headline}</p>}
            </div>
            <button className="btn-secondary" style={s.expandBtn} onClick={() => setExpanded(expanded === r.id ? null : r.id)}>
              <Icon name={expanded === r.id ? 'chevronUp' : 'chevronDown'} size={16} />
            </button>
          </div>

          <div style={s.scoresRow}>
            <div style={s.scoreItem}>
              <span style={s.scoreLabel}>Job Match</span>
              <ScoreBar value={r.match_score} color="#2563eb" />
            </div>
            <div style={s.scoreItem}>
              <span style={s.scoreLabel}>Experience</span>
              <ScoreBar value={r.experience_score} color="#7c3aed" />
            </div>
            <div style={s.scoreItem}>
              <span style={s.scoreLabel}>Certifications</span>
              <ScoreBar value={r.certification_score} color="#0891b2" />
            </div>
          </div>

          {expanded === r.id && (
            <div style={s.detail}>
              <div style={s.skillsGrid}>
                <div>
                  <p style={{ ...s.skillLabel, color: '#16a34a' }}><Icon name="check" size={14} /> Matching Skills</p>
                  {r.matching_skills.length === 0
                    ? <p style={s.none}>None</p>
                    : <div className="tag-container">
                        {r.matching_skills.map((sk, i) => (
                          <span key={i} style={s.tagGreen}>{sk}</span>
                        ))}
                      </div>
                  }
                </div>
                <div>
                  <p style={{ ...s.skillLabel, color: '#dc2626' }}><Icon name="x" size={14} /> Missing Skills</p>
                  {r.missing_skills.length === 0
                    ? <p style={s.none}>None — perfect match!</p>
                    : <div className="tag-container">
                        {r.missing_skills.map((sk, i) => (
                          <span key={i} style={s.tagRed}>{sk}</span>
                        ))}
                      </div>
                  }
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </Layout>
  );
};

const s = {
  row: { display: 'flex', alignItems: 'flex-end', gap: '1rem', flexWrap: 'wrap' },
  label: { display: 'block', fontSize: 13, color: '#475467', marginBottom: 5, fontWeight: 600 },
  refreshBtn: { flexShrink: 0, alignSelf: 'flex-end' },
  center: { textAlign: 'center', color: '#667085', padding: '3rem' },
  rankCard: { position: 'relative' },
  rankHeader: { display: 'flex', alignItems: 'flex-start', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' },
  medal: { width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 15, flexShrink: 0 },
  nameRow: { display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' },
  totalBadge: { background: '#eff6ff', color: '#1d4ed8', padding: '2px 10px', borderRadius: 999, fontSize: 12, fontWeight: 700 },
  meta: { color: '#667085', fontSize: 13, margin: '2px 0' },
  expandBtn: { padding: '6px 10px', minHeight: 'unset', marginLeft: 'auto' },
  scoresRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '0.25rem' },
  scoreItem: {},
  scoreLabel: { display: 'block', fontSize: 12, color: '#667085', marginBottom: 5, fontWeight: 600 },
  barWrap: { display: 'flex', alignItems: 'center', gap: 8 },
  barFill: { height: 8, borderRadius: 999, flexShrink: 0, transition: 'width 0.5s' },
  barLabel: { fontSize: 12, color: '#475467', flexShrink: 0 },
  detail: { borderTop: '1px solid #e6eaf0', paddingTop: '1rem', marginTop: '0.75rem' },
  skillsGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' },
  skillLabel: { fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5, marginBottom: 6 },
  none: { color: '#98a2b3', fontSize: 13 },
  tagGreen: { background: '#f0fdf4', color: '#166534', padding: '4px 10px', borderRadius: 999, fontSize: 13, fontWeight: 600 },
  tagRed: { background: '#fef2f2', color: '#991b1b', padding: '4px 10px', borderRadius: 999, fontSize: 13, fontWeight: 600 },
};

export default CandidateRanking;
