import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import api from '../api/axios';

/* ─── Reusable chart primitives ─────────────────────────────────── */

const BAR_COLORS = ['#2563eb', '#7c3aed', '#0891b2', '#16a34a', '#d97706', '#dc2626', '#db2777', '#0d9488'];

const HBar = ({ label, value, max, color = '#2563eb' }) => {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div style={ch.hbarRow}>
      <span style={ch.hbarLabel}>{label}</span>
      <div style={ch.hbarTrack}>
        <div style={{ ...ch.hbarFill, width: `${pct}%`, background: color }} />
      </div>
      <span style={ch.hbarVal}>{value}</span>
    </div>
  );
};

const DonutSlice = ({ pct, offset, color }) => {
  const r = 40;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <circle
      cx="50" cy="50" r={r} fill="none"
      stroke={color} strokeWidth="18"
      strokeDasharray={`${dash} ${circ - dash}`}
      strokeDashoffset={-offset * circ / 100}
      style={{ transition: 'stroke-dasharray 0.6s ease' }}
    />
  );
};

const Donut = ({ data }) => {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (!total) return <p style={ch.empty}>No data</p>;
  let offset = 0;
  const slices = data.map((d, i) => {
    const pct = (d.value / total) * 100;
    const slice = <DonutSlice key={i} pct={pct} offset={offset} color={d.color} />;
    offset += pct;
    return slice;
  });
  return (
    <div style={ch.donutWrap}>
      <svg viewBox="0 0 100 100" style={ch.donutSvg}>
        <circle cx="50" cy="50" r="40" fill="none" stroke="#e6eaf0" strokeWidth="18" />
        {slices}
      </svg>
      <div style={ch.donutCenter}>
        <strong style={{ fontSize: 20, color: '#172033' }}>{total}</strong>
        <span style={{ fontSize: 11, color: '#667085' }}>total</span>
      </div>
    </div>
  );
};

const Legend = ({ data }) => (
  <div style={ch.legend}>
    {data.map((d, i) => (
      <div key={i} style={ch.legendItem}>
        <span style={{ ...ch.legendDot, background: d.color }} />
        <span style={ch.legendLabel}>{d.label}</span>
        <span style={ch.legendVal}>{d.value}</span>
      </div>
    ))}
  </div>
);

const CardTitle = ({ icon, children }) => (
  <h3 style={ch.cardTitle}><Icon name={icon} size={16} /> {children}</h3>
);

/* ─── Stat card ─────────────────────────────────────────────────── */
const StatCard = ({ icon, label, value, color }) => (
  <div className="stat-card" style={{ borderTop: `3px solid ${color}` }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <h1 style={{ color }}>{value}</h1>
        <p>{label}</p>
      </div>
      <div style={{ ...ch.statIcon, background: color + '18', color }}>
        <Icon name={icon} size={20} />
      </div>
    </div>
  </div>
);

/* ─── Main page ─────────────────────────────────────────────────── */
const RecruiterAnalytics = () => {
  const [data, setData] = useState(null);
  const [aiData, setAiData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/jobs/recruiter/analytics/'),
      api.get('/ai/stats/').catch(() => ({ data: null })),
    ]).then(([{ data: d }, { data: ai }]) => {
      setData(d);
      setAiData(ai);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout title="Analytics"><div style={ch.center}>Loading analytics...</div></Layout>;
  if (!data) return <Layout title="Analytics"><div style={ch.center}>No data available.</div></Layout>;

  const totalApps = Object.values(data.status_breakdown).reduce((a, b) => a + b, 0);

  const appStatusData = [
    { label: 'Applied', value: data.status_breakdown.applied || 0, color: '#2563eb' },
    { label: 'Shortlisted', value: data.status_breakdown.shortlisted || 0, color: '#16a34a' },
    { label: 'Interview', value: data.status_breakdown.interview || 0, color: '#d97706' },
    { label: 'Rejected', value: data.status_breakdown.rejected || 0, color: '#dc2626' },
  ];

  const ivData = [
    { label: 'Scheduled', value: data.interview_breakdown.scheduled || 0, color: '#2563eb' },
    { label: 'Completed', value: data.interview_breakdown.completed || 0, color: '#16a34a' },
    { label: 'Cancelled', value: data.interview_breakdown.cancelled || 0, color: '#dc2626' },
  ];

  const jobStatusData = [
    { label: 'Open', value: data.job_status.open || 0, color: '#16a34a' },
    { label: 'Closed', value: data.job_status.closed || 0, color: '#dc2626' },
    { label: 'Draft', value: data.job_status.draft || 0, color: '#94a3b8' },
  ];

  const maxAppsPerJob = Math.max(...(data.apps_per_job.map(j => j.count)), 1);
  const maxSkill = Math.max(...(data.top_skills_demanded.map(s => s.count)), 1);
  const maxGap = aiData ? Math.max(...(aiData.skill_gap_analysis?.map(g => g.count) || [1]), 1) : 1;

  return (
    <Layout title="Recruiter Analytics">

      {/* ── KPI row ── */}
      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <StatCard icon="briefcase" label="Total Jobs" value={data.job_status.open + data.job_status.closed + data.job_status.draft} color="#2563eb" />
        <StatCard icon="users" label="Total Applications" value={totalApps} color="#7c3aed" />
        <StatCard icon="mic" label="Interviews" value={Object.values(data.interview_breakdown).reduce((a, b) => a + b, 0)} color="#0891b2" />
        <StatCard icon="trendingUp" label="Shortlisted" value={data.status_breakdown.shortlisted || 0} color="#16a34a" />
      </div>

      {/* ── Row 1: Application status + Interview status ── */}
      <div style={ch.row}>
        <div className="card" style={ch.halfCard}>
          <CardTitle icon="clipboard">Application Status Breakdown</CardTitle>
          <div style={ch.donutSection}>
            <Donut data={appStatusData} />
            <Legend data={appStatusData} />
          </div>
        </div>

        <div className="card" style={ch.halfCard}>
          <CardTitle icon="mic">Interview Status Breakdown</CardTitle>
          <div style={ch.donutSection}>
            <Donut data={ivData} />
            <Legend data={ivData} />
          </div>
        </div>
      </div>

      {/* ── Row 2: Job status + Jobs by openings ── */}
      <div style={ch.row}>
        <div className="card" style={ch.halfCard}>
          <CardTitle icon="briefcase">Job Posting Status</CardTitle>
          <div style={ch.donutSection}>
            <Donut data={jobStatusData} />
            <Legend data={jobStatusData} />
          </div>
        </div>

        <div className="card" style={ch.halfCard}>
          <CardTitle icon="barChart">Applications per Job</CardTitle>
          {data.apps_per_job.length === 0
            ? <p style={ch.empty}>No jobs posted yet.</p>
            : data.apps_per_job.map((j, i) => (
              <HBar key={i} label={j.job.length > 22 ? j.job.slice(0, 22) + '…' : j.job}
                value={j.count} max={maxAppsPerJob} color={BAR_COLORS[i % BAR_COLORS.length]} />
            ))
          }
        </div>
      </div>

      {/* ── Row 3: Skills demanded + Skill gap ── */}
      <div style={ch.row}>
        <div className="card" style={ch.halfCard}>
          <CardTitle icon="wrench">Top Skills Demanded in Jobs</CardTitle>
          {data.top_skills_demanded.length === 0
            ? <p style={ch.empty}>No skills data yet.</p>
            : data.top_skills_demanded.map((s, i) => (
              <HBar key={i} label={s.skill} value={s.count} max={maxSkill} color={BAR_COLORS[i % BAR_COLORS.length]} />
            ))
          }
        </div>

        <div className="card" style={ch.halfCard}>
          <CardTitle icon="zap">Skill Gap (Missing Skills in Applicants)</CardTitle>
          {!aiData || aiData.skill_gap_analysis?.length === 0
            ? <p style={ch.empty}>Run candidate rankings to populate this chart.</p>
            : aiData.skill_gap_analysis.map((g, i) => (
              <HBar key={i} label={g.skill} value={g.count} max={maxGap} color="#ef4444" />
            ))
          }
        </div>
      </div>

      {/* ── Top candidates table ── */}
      {aiData?.top_candidates?.length > 0 && (
        <div className="card">
          <CardTitle icon="award">Top Ranked Candidates</CardTitle>
          <table style={ch.table}>
            <thead>
              <tr style={ch.thead}>
                <th style={ch.th}>Rank</th>
                <th style={ch.th}>Candidate</th>
                <th style={ch.th}>Job</th>
                <th style={ch.th}>Score</th>
              </tr>
            </thead>
            <tbody>
              {aiData.top_candidates.map((c, i) => (
                <tr key={i} style={ch.trow}>
                  <td style={ch.td}>
                    <span style={{ ...ch.medalBadge, background: i === 0 ? '#f59e0b' : i === 1 ? '#94a3b8' : '#e6eaf0', color: i < 2 ? '#fff' : '#475467' }}>
                      #{c.rank}
                    </span>
                  </td>
                  <td style={ch.td}>{c.candidate_name}</td>
                  <td style={ch.td}>{c.job_title}</td>
                  <td style={ch.td}>
                    <div style={ch.scoreRow}>
                      <div style={ch.scoreTrack}>
                        <div style={{ ...ch.scoreFill, width: `${c.total_score}%` }} />
                      </div>
                      <span style={ch.scoreNum}>{c.total_score}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
};

/* ─── Styles ─────────────────────────────────────────────────────── */
const ch = {
  center: { textAlign: 'center', color: '#667085', padding: '4rem' },
  row: { display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' },
  halfCard: { flex: '1 1 320px', minWidth: 0 },
  cardTitle: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1rem', fontSize: 15, fontWeight: 700 },
  statIcon: { width: 40, height: 40, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  empty: { color: '#98a2b3', fontSize: 14, padding: '1rem 0' },

  donutSection: { display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' },
  donutWrap: { position: 'relative', width: 110, height: 110, flexShrink: 0 },
  donutSvg: { width: '100%', height: '100%', transform: 'rotate(-90deg)' },
  donutCenter: { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' },

  legend: { display: 'flex', flexDirection: 'column', gap: 8 },
  legendItem: { display: 'flex', alignItems: 'center', gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: '50%', flexShrink: 0 },
  legendLabel: { fontSize: 13, color: '#475467', flex: 1 },
  legendVal: { fontSize: 13, fontWeight: 700, color: '#172033' },

  hbarRow: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 },
  hbarLabel: { fontSize: 13, color: '#475467', width: 110, flexShrink: 0, textTransform: 'capitalize', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  hbarTrack: { flex: 1, height: 10, background: '#e6eaf0', borderRadius: 999, overflow: 'hidden' },
  hbarFill: { height: '100%', borderRadius: 999, transition: 'width 0.6s ease' },
  hbarVal: { fontSize: 13, fontWeight: 700, color: '#172033', width: 24, textAlign: 'right' },

  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#f8fafc' },
  th: { padding: '0.6rem 0.75rem', fontSize: 12, color: '#667085', fontWeight: 700, textAlign: 'left', borderBottom: '1px solid #e6eaf0', textTransform: 'uppercase', letterSpacing: '0.04em' },
  trow: { borderBottom: '1px solid #f0f4f8' },
  td: { padding: '0.65rem 0.75rem', fontSize: 14, color: '#344054' },
  medalBadge: { padding: '3px 8px', borderRadius: 6, fontSize: 12, fontWeight: 800 },
  scoreRow: { display: 'flex', alignItems: 'center', gap: 8 },
  scoreTrack: { flex: 1, height: 8, background: '#e6eaf0', borderRadius: 999, overflow: 'hidden' },
  scoreFill: { height: '100%', background: '#2563eb', borderRadius: 999 },
  scoreNum: { fontSize: 13, fontWeight: 700, color: '#2563eb', width: 38 },
};

export default RecruiterAnalytics;
