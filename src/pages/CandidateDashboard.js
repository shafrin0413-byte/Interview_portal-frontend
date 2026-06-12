import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import api from '../api/axios';

const BAR_COLORS = ['#2563eb', '#7c3aed', '#16a34a', '#d97706', '#0891b2', '#dc2626', '#db2777', '#0d9488'];

const Donut = ({ data, centerLabel }) => {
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
        <span style={{ fontSize: 10, color: '#667085' }}>{centerLabel || 'total'}</span>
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

const MatchGauge = ({ pct }) => {
  const color = pct >= 70 ? '#16a34a' : pct >= 40 ? '#d97706' : '#dc2626';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 120 }}>
      <div style={{ flex: 1, height: 8, background: color + '22', borderRadius: 999, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 999, transition: 'width 0.6s' }} />
      </div>
      <span style={{ fontSize: 13, fontWeight: 800, color, width: 36, textAlign: 'right' }}>{pct}%</span>
    </div>
  );
};

const CardTitle = ({ icon, children }) => (
  <h3 style={s.cardTitle}><Icon name={icon} size={15} /> {children}</h3>
);

const CandidateDashboard = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [completion, setCompletion] = useState(null);

  useEffect(() => {
    api.get('/jobs/candidate/analytics/').then(({ data }) => setAnalytics(data)).catch(() => {});
    api.get('/ai/profile-completion/').then(({ data }) => setCompletion(data)).catch(() => {});
  }, []);

  const DECISION_DISPLAY = {
    reject: { label: 'Not Selected',           bg: '#fef2f2', color: '#dc2626', border: '#fecaca', icon: 'x' },
    hold:   { label: 'Shortlisted / On Hold',   bg: '#fff7ed', color: '#c2410c', border: '#fed7aa', icon: 'calendar' },
    hire:   { label: 'Hired 🎉',                bg: '#f0fdf4', color: '#166534', border: '#bbf7d0', icon: 'check' },
  };
  const dd = analytics?.latest_decision ? DECISION_DISPLAY[analytics.latest_decision] : null;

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

  const successRate = analytics && analytics.total_applications > 0
    ? Math.round(((analytics.shortlisted + analytics.interviews_scheduled) / analytics.total_applications) * 100)
    : 0;

  return (
    <Layout title="Dashboard">
      <p style={{ color: '#667085', marginBottom: '1.5rem' }}>
        Welcome back, <strong>{user?.username}</strong>
      </p>

        {/* Latest Decision Banner */}
        {dd && (
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '1rem 1.25rem', borderRadius: 10, background: dd.bg, border: `1px solid ${dd.border}`, marginBottom: '1rem' }}>
            <span style={{ color: dd.color, flexShrink: 0, marginTop: 1 }}><Icon name={dd.icon} size={20} /></span>
            <div>
              <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: dd.color }}>Latest Application Status: {dd.label}</p>
              <p style={{ margin: '3px 0 0', fontSize: 13, color: dd.color, opacity: 0.8 }}>
                {analytics.latest_decision === 'reject' && 'Thank you for your time. Keep applying — the right opportunity is coming!'}
                {analytics.latest_decision === 'hold'   && 'You are shortlisted! The recruiter will reach out soon with a final decision.'}
                {analytics.latest_decision === 'hire'   && 'Congratulations! Check your email for the official offer letter.'}
              </p>
            </div>
          </div>
        )}

        {analytics && (
          <>
            {/* KPI */}
            <div className="stats-grid" style={{ marginBottom: '1rem' }}>
              <div className="stat-card"><h1 style={{ color: '#2563eb' }}>{analytics.total_applications}</h1><p>Applications</p></div>
              <div className="stat-card"><h1 style={{ color: '#16a34a' }}>{analytics.shortlisted}</h1><p>Shortlisted</p></div>
              <div className="stat-card"><h1 style={{ color: '#d97706' }}>{analytics.interviews_scheduled}</h1><p>Interviews</p></div>
              <div className="stat-card"><h1 style={{ color: '#7c3aed' }}>{successRate}%</h1><p>Success Rate</p></div>
            </div>

            {/* Row 1: donuts + funnel */}
            <div style={s.row}>
              <div className="card" style={s.flex1}>
                <CardTitle icon="clipboard">Application Status</CardTitle>
                <div style={s.donutSection}><Donut data={appStatusData} centerLabel="apps" /><Legend data={appStatusData} /></div>
              </div>
              <div className="card" style={s.flex1}>
                <CardTitle icon="mic">Interview Status</CardTitle>
                <div style={s.donutSection}><Donut data={ivData} centerLabel="interviews" /><Legend data={ivData} /></div>
              </div>
              <div className="card" style={s.flex1}>
                <CardTitle icon="trendingUp">Application Journey</CardTitle>
                {[
                  { label: 'Applied', value: analytics.total_applications, color: '#2563eb' },
                  { label: 'Shortlisted', value: analytics.shortlisted, color: '#16a34a' },
                  { label: 'Interview', value: analytics.interviews_scheduled, color: '#d97706' },
                ].map((step, i) => {
                  const max = analytics.total_applications || 1;
                  const w = Math.max((step.value / max) * 100, step.value > 0 ? 8 : 0);
                  return (
                    <div key={i} style={s.funnelRow}>
                      <span style={s.funnelLabel}>{step.label}</span>
                      <div style={s.funnelTrack}>
                        <div style={{ ...s.funnelFill, width: `${w}%`, background: step.color }} />
                      </div>
                      <span style={{ ...s.funnelVal, color: step.color }}>{step.value}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Row 2: job matches + skills */}
            <div style={s.row}>
              {/* Profile Completion */}
              {completion && (
                <div className="card" style={s.flex1}>
                  <CardTitle icon="user">Profile Completion</CardTitle>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '0.75rem' }}>
                    <div style={{ flex: 1, height: 12, background: '#e6eaf0', borderRadius: 999, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${completion.percentage}%`, background: completion.percentage >= 80 ? '#16a34a' : completion.percentage >= 50 ? '#d97706' : '#dc2626', borderRadius: 999, transition: 'width 0.8s' }} />
                    </div>
                    <span style={{ fontWeight: 800, fontSize: 16, color: completion.percentage >= 80 ? '#16a34a' : completion.percentage >= 50 ? '#d97706' : '#dc2626' }}>{completion.percentage}%</span>
                  </div>
                  {completion.missing?.length > 0 && (
                    <div>
                      <p style={{ fontSize: 12, color: '#667085', marginBottom: 6 }}>Missing sections:</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                        {completion.missing.map((m, i) => <span key={i} style={{ background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca', padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 600 }}>{m}</span>)}
                      </div>
                    </div>
                  )}
                  {completion.percentage === 100 && <p style={{ fontSize: 13, color: '#16a34a', fontWeight: 600 }}>🎉 Profile is 100% complete!</p>}
                </div>
              )}
              {analytics.top_job_matches?.length > 0 && (
                <div className="card" style={s.flex1}>
                  <CardTitle icon="zap">Top Job Matches</CardTitle>
                  {analytics.top_job_matches.map((m, i) => (
                    <div key={i} style={s.matchRow}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <span style={s.matchTitle}>{m.job_title}</span>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 3 }}>
                          {m.matching_skills.slice(0, 3).map((sk, j) => <span key={j} style={s.tagGreen}>{sk}</span>)}
                          {m.missing_skills.slice(0, 2).map((sk, j) => <span key={j} style={s.tagRed}>{sk}</span>)}
                        </div>
                      </div>
                      <MatchGauge pct={m.match_percentage} />
                    </div>
                  ))}
                </div>
              )}
              {analytics.skills?.length > 0 && (
                <div className="card" style={s.flex1}>
                  <CardTitle icon="wrench">My Skills ({analytics.skills.length})</CardTitle>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                    {analytics.skills.map((sk, i) => (
                      <span key={i} style={{ ...s.skillPill, borderLeftColor: BAR_COLORS[i % BAR_COLORS.length] }}>
                        <span style={{ ...s.skillDot, background: BAR_COLORS[i % BAR_COLORS.length] }} />{sk}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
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
  funnelRow: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 },
  funnelLabel: { fontSize: 12, color: '#475467', width: 70, flexShrink: 0 },
  funnelTrack: { flex: 1, height: 12, background: '#e6eaf0', borderRadius: 999, overflow: 'hidden' },
  funnelFill: { height: '100%', borderRadius: 999, transition: 'width 0.8s' },
  funnelVal: { fontSize: 13, fontWeight: 800, width: 24, textAlign: 'right' },
  matchRow: { display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0', borderBottom: '1px solid #f0f4f8', flexWrap: 'wrap' },
  matchTitle: { fontSize: 13, fontWeight: 600, color: '#172033' },
  tagGreen: { background: '#f0fdf4', color: '#166534', padding: '2px 7px', borderRadius: 999, fontSize: 11, fontWeight: 600 },
  tagRed: { background: '#fef2f2', color: '#991b1b', padding: '2px 7px', borderRadius: 999, fontSize: 11, fontWeight: 600 },
  skillPill: { display: 'flex', alignItems: 'center', gap: 5, background: '#f8fafc', border: '1px solid #e6eaf0', borderLeft: '3px solid', borderRadius: 6, padding: '4px 10px', fontSize: 12, color: '#344054' },
  skillDot: { width: 6, height: 6, borderRadius: '50%', flexShrink: 0 },
};

export default CandidateDashboard;
