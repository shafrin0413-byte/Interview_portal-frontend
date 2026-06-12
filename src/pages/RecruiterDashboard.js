import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import api from '../api/axios';

const BAR_COLORS = ['#2563eb', '#7c3aed', '#0891b2', '#16a34a', '#d97706', '#dc2626', '#db2777', '#0d9488'];

const Donut = ({ data }) => {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (!total) return <p style={s.empty}>No data yet.</p>;
  const r = 40, circ = 2 * Math.PI * r;
  let offset = 0;
  const slices = data.map((d, i) => {
    const pct = (d.value / total) * 100;
    const dash = (pct / 100) * circ;
    const el = (
      <circle key={i} cx="50" cy="50" r={r} fill="none" stroke={d.color} strokeWidth="18"
        strokeDasharray={`${dash} ${circ - dash}`}
        strokeDashoffset={-(offset / 100) * circ}
        style={{ transition: 'stroke-dasharray 0.6s' }} />
    );
    offset += pct;
    return el;
  });
  return (
    <div style={s.donutWrap}>
      <svg viewBox="0 0 100 100" style={s.donutSvg}>
        <circle cx="50" cy="50" r={r} fill="none" stroke="#e6eaf0" strokeWidth="18" />
        {slices}
      </svg>
      <div style={s.donutCenter}>
        <strong style={{ fontSize: 18, color: '#172033' }}>{total}</strong>
        <span style={{ fontSize: 10, color: '#667085' }}>total</span>
      </div>
    </div>
  );
};

const Legend = ({ data }) => (
  <div style={s.legend}>
    {data.map((d, i) => (
      <div key={i} style={s.legendItem}>
        <span style={{ ...s.legendDot, background: d.color }} />
        <span style={s.legendLabel}>{d.label}</span>
        <span style={s.legendVal}>{d.value}</span>
      </div>
    ))}
  </div>
);

const HBar = ({ label, value, max, color }) => {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div style={s.hbarRow}>
      <span style={s.hbarLabel}>{label.length > 20 ? label.slice(0, 20) + '…' : label}</span>
      <div style={s.hbarTrack}><div style={{ ...s.hbarFill, width: `${pct}%`, background: color }} /></div>
      <span style={s.hbarVal}>{value}</span>
    </div>
  );
};

const CardTitle = ({ icon, children }) => (
  <h3 style={s.cardTitle}><Icon name={icon} size={15} /> {children}</h3>
);

const RecruiterDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [aiStats, setAiStats] = useState(null);

  useEffect(() => {
    api.get('/jobs/recruiter/stats/').then(({ data }) => setStats(data));
    api.get('/jobs/recruiter/analytics/').then(({ data }) => setAnalytics(data)).catch(() => {});
    api.get('/ai/stats/').then(({ data }) => setAiStats(data)).catch(() => {});
  }, []);

  const appStatusData = analytics ? [
    { label: 'Applied', value: analytics.status_breakdown.applied || 0, color: '#2563eb' },
    { label: 'Shortlisted', value: analytics.status_breakdown.shortlisted || 0, color: '#16a34a' },
    { label: 'Interview', value: analytics.status_breakdown.interview || 0, color: '#d97706' },
    { label: 'Rejected', value: analytics.status_breakdown.rejected || 0, color: '#dc2626' },
  ] : [];

  const ivData = analytics ? [
    { label: 'Scheduled', value: analytics.interview_breakdown.scheduled || 0, color: '#2563eb' },
    { label: 'Completed', value: analytics.interview_breakdown.completed || 0, color: '#16a34a' },
    { label: 'Cancelled', value: analytics.interview_breakdown.cancelled || 0, color: '#dc2626' },
  ] : [];

  const jobStatusData = analytics ? [
    { label: 'Open', value: analytics.job_status.open || 0, color: '#16a34a' },
    { label: 'Closed', value: analytics.job_status.closed || 0, color: '#dc2626' },
    { label: 'Draft', value: analytics.job_status.draft || 0, color: '#94a3b8' },
  ] : [];

  const maxApps = analytics ? Math.max(...analytics.apps_per_job.map(j => j.count), 1) : 1;
  const maxSkill = analytics ? Math.max(...analytics.top_skills_demanded.map(s => s.count), 1) : 1;
  const maxGap = aiStats ? Math.max(...(aiStats.skill_gap_analysis?.map(g => g.count) || [1]), 1) : 1;

  return (
    <Layout title="Dashboard">
      <p style={{ color: '#667085', marginBottom: '1.5rem' }}>
        Welcome back, <strong>{user?.username}</strong>
      </p>

      {/* Export Button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem', gap: 8 }}>
        <a href="http://127.0.0.1:8000/api/ai/export/?type=applicants&format=csv"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', background: '#16a34a', color: '#fff', borderRadius: 8, fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>
          <Icon name="clipboard" size={14} /> Export Applicants
        </a>
        <a href="http://127.0.0.1:8000/api/ai/export/?type=hiring&format=csv"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px', background: '#2563eb', color: '#fff', borderRadius: 8, fontSize: 13, fontWeight: 600, textDecoration: 'none' }}>
          <Icon name="clipboard" size={14} /> Export Hiring Report
        </a>
      </div>

      {/* KPI */}
      {stats && (
        <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
          <div className="stat-card"><h1>{stats.total_jobs}</h1><p>Total Jobs</p></div>
          <div className="stat-card"><h1>{stats.open_jobs}</h1><p>Open Jobs</p></div>
          <div className="stat-card"><h1>{stats.total_applications}</h1><p>Applications</p></div>
          <div className="stat-card"><h1>{stats.shortlisted}</h1><p>Shortlisted</p></div>
        </div>
      )}

      {analytics && (
        <>
          {/* Row 1: donuts */}
          <div style={s.row}>
            <div className="card" style={s.flex1}>
              <CardTitle icon="clipboard">Application Status</CardTitle>
              <div style={s.donutSection}><Donut data={appStatusData} /><Legend data={appStatusData} /></div>
            </div>
            <div className="card" style={s.flex1}>
              <CardTitle icon="mic">Interview Status</CardTitle>
              <div style={s.donutSection}><Donut data={ivData} /><Legend data={ivData} /></div>
            </div>
            <div className="card" style={s.flex1}>
              <CardTitle icon="briefcase">Job Status</CardTitle>
              <div style={s.donutSection}><Donut data={jobStatusData} /><Legend data={jobStatusData} /></div>
            </div>
          </div>

          {/* Row 2: bar charts */}
          <div style={s.row}>
            <div className="card" style={s.flex1}>
              <CardTitle icon="barChart">Applications per Job</CardTitle>
              {analytics.apps_per_job.length === 0
                ? <p style={s.empty}>No data yet.</p>
                : analytics.apps_per_job.map((j, i) => (
                  <HBar key={i} label={j.job} value={j.count} max={maxApps} color={BAR_COLORS[i % BAR_COLORS.length]} />
                ))
              }
            </div>
            <div className="card" style={s.flex1}>
              <CardTitle icon="wrench">Top Skills Demanded</CardTitle>
              {analytics.top_skills_demanded.length === 0
                ? <p style={s.empty}>No data yet.</p>
                : analytics.top_skills_demanded.map((sk, i) => (
                  <HBar key={i} label={sk.skill} value={sk.count} max={maxSkill} color={BAR_COLORS[i % BAR_COLORS.length]} />
                ))
              }
            </div>
            {aiStats?.skill_gap_analysis?.length > 0 && (
              <div className="card" style={s.flex1}>
                <CardTitle icon="zap">Skill Gap</CardTitle>
                {aiStats.skill_gap_analysis.map((g, i) => (
                  <HBar key={i} label={g.skill} value={g.count} max={maxGap} color="#ef4444" />
                ))}
              </div>
            )}
          </div>

          {/* Row 3: top candidates */}
          {aiStats?.top_candidates?.length > 0 && (
            <div className="card">
              <CardTitle icon="trendingUp">Top Ranked Candidates</CardTitle>
              <table style={s.table}>
                <thead>
                  <tr style={{ background: '#f8fafc' }}>
                    <th style={s.th}>Rank</th>
                    <th style={s.th}>Candidate</th>
                    <th style={s.th}>Job</th>
                    <th style={s.th}>Score</th>
                  </tr>
                </thead>
                <tbody>
                  {aiStats.top_candidates.map((c, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #f0f4f8' }}>
                      <td style={s.td}>
                        <span style={{ ...s.medal, background: i === 0 ? '#f59e0b' : i === 1 ? '#94a3b8' : '#e6eaf0', color: i < 2 ? '#fff' : '#475467' }}>
                          #{c.rank}
                        </span>
                      </td>
                      <td style={s.td}>{c.candidate_name}</td>
                      <td style={s.td}>{c.job_title}</td>
                      <td style={s.td}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={s.scoreTrack}><div style={{ ...s.scoreFill, width: `${c.total_score}%` }} /></div>
                          <span style={{ fontSize: 13, fontWeight: 700, color: '#2563eb' }}>{c.total_score}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </Layout>
  );
};

const s = {
  row: { display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' },
  flex1: { flex: '1 1 260px', minWidth: 0 },
  cardTitle: { display: 'flex', alignItems: 'center', gap: 7, marginBottom: '0.85rem', fontSize: 14, fontWeight: 700 },
  empty: { color: '#98a2b3', fontSize: 13 },
  donutSection: { display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' },
  donutWrap: { position: 'relative', width: 90, height: 90, flexShrink: 0 },
  donutSvg: { width: '100%', height: '100%', transform: 'rotate(-90deg)' },
  donutCenter: { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' },
  legend: { display: 'flex', flexDirection: 'column', gap: 6 },
  legendItem: { display: 'flex', alignItems: 'center', gap: 7 },
  legendDot: { width: 9, height: 9, borderRadius: '50%', flexShrink: 0 },
  legendLabel: { fontSize: 12, color: '#475467', flex: 1 },
  legendVal: { fontSize: 12, fontWeight: 700, color: '#172033' },
  hbarRow: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 },
  hbarLabel: { fontSize: 12, color: '#475467', width: 100, flexShrink: 0, textTransform: 'capitalize', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  hbarTrack: { flex: 1, height: 8, background: '#e6eaf0', borderRadius: 999, overflow: 'hidden' },
  hbarFill: { height: '100%', borderRadius: 999, transition: 'width 0.6s' },
  hbarVal: { fontSize: 12, fontWeight: 700, color: '#172033', width: 22, textAlign: 'right' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '0.5rem 0.75rem', fontSize: 11, color: '#667085', fontWeight: 700, textAlign: 'left', borderBottom: '1px solid #e6eaf0', textTransform: 'uppercase', letterSpacing: '0.04em' },
  td: { padding: '0.6rem 0.75rem', fontSize: 14, color: '#344054' },
  medal: { padding: '3px 7px', borderRadius: 6, fontSize: 12, fontWeight: 800 },
  scoreTrack: { flex: 1, height: 7, background: '#e6eaf0', borderRadius: 999, overflow: 'hidden', minWidth: 60 },
  scoreFill: { height: '100%', background: '#2563eb', borderRadius: 999 },
};

export default RecruiterDashboard;
