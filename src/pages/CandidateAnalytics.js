import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import api from '../api/axios';

/* ─── Shared chart primitives ────────────────────────────────────── */

const BAR_COLORS = ['#2563eb', '#7c3aed', '#16a34a', '#d97706', '#0891b2', '#dc2626', '#db2777', '#0d9488'];

const HBar = ({ label, value, max, color = '#2563eb', suffix = '' }) => {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div style={s.hbarRow}>
      <span style={s.hbarLabel}>{label}</span>
      <div style={s.hbarTrack}>
        <div style={{ ...s.hbarFill, width: `${pct}%`, background: color }} />
      </div>
      <span style={s.hbarVal}>{value}{suffix}</span>
    </div>
  );
};

const DonutSlice = ({ pct, offset, color }) => {
  const r = 40;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <circle cx="50" cy="50" r={r} fill="none"
      stroke={color} strokeWidth="18"
      strokeDasharray={`${dash} ${circ - dash}`}
      strokeDashoffset={-offset * circ / 100}
      style={{ transition: 'stroke-dasharray 0.6s ease' }}
    />
  );
};

const Donut = ({ data, centerLabel }) => {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  if (!total) return <p style={s.empty}>No data yet.</p>;
  let offset = 0;
  const slices = data.map((d, i) => {
    const pct = (d.value / total) * 100;
    const el = <DonutSlice key={i} pct={pct} offset={offset} color={d.color} />;
    offset += pct;
    return el;
  });
  return (
    <div style={s.donutWrap}>
      <svg viewBox="0 0 100 100" style={s.donutSvg}>
        <circle cx="50" cy="50" r="40" fill="none" stroke="#e6eaf0" strokeWidth="18" />
        {slices}
      </svg>
      <div style={s.donutCenter}>
        <strong style={{ fontSize: 20, color: '#172033' }}>{total}</strong>
        <span style={{ fontSize: 11, color: '#667085' }}>{centerLabel || 'total'}</span>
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

const CardTitle = ({ icon, children }) => (
  <h3 style={s.cardTitle}><Icon name={icon} size={16} /> {children}</h3>
);

const StatCard = ({ icon, label, value, color, sub }) => (
  <div className="stat-card" style={{ borderTop: `3px solid ${color}` }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <h1 style={{ color }}>{value}</h1>
        <p>{label}</p>
        {sub && <p style={{ fontSize: 11, color: '#98a2b3', marginTop: 2 }}>{sub}</p>}
      </div>
      <div style={{ ...s.statIcon, background: color + '18', color }}>
        <Icon name={icon} size={20} />
      </div>
    </div>
  </div>
);

/* ─── Match % gauge ─────────────────────────────────────────────── */
const MatchGauge = ({ pct }) => {
  const color = pct >= 70 ? '#16a34a' : pct >= 40 ? '#d97706' : '#dc2626';
  return (
    <div style={s.gaugeWrap}>
      <div style={{ ...s.gaugeBar, background: color + '22' }}>
        <div style={{ ...s.gaugeFill, width: `${pct}%`, background: color }} />
      </div>
      <span style={{ ...s.gaugePct, color }}>{pct}%</span>
    </div>
  );
};

/* ─── Main page ─────────────────────────────────────────────────── */
const CandidateAnalytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/jobs/candidate/analytics/')
      .then(({ data }) => setData(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout title="My Analytics"><div style={s.center}>Loading your analytics...</div></Layout>;
  if (!data) return <Layout title="My Analytics"><div style={s.center}>No data available yet.</div></Layout>;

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

  const successRate = data.total_applications > 0
    ? Math.round(((data.shortlisted + data.interviews_scheduled) / data.total_applications) * 100)
    : 0;

  const maxMatch = Math.max(...(data.top_job_matches.map(m => m.match_percentage)), 1);

  return (
    <Layout title="My Analytics">

      {/* ── KPI row ── */}
      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <StatCard icon="clipboard" label="Applications" value={data.total_applications} color="#2563eb" />
        <StatCard icon="trendingUp" label="Shortlisted" value={data.shortlisted} color="#16a34a" />
        <StatCard icon="mic" label="Interviews" value={data.interviews_scheduled} color="#d97706" />
        <StatCard icon="zap" label="Success Rate" value={`${successRate}%`} color="#7c3aed" sub="shortlisted + interview / total" />
      </div>

      {/* ── Row 1: Application breakdown + Interview breakdown ── */}
      <div style={s.row}>
        <div className="card" style={s.halfCard}>
          <CardTitle icon="clipboard">Application Status</CardTitle>
          <div style={s.donutSection}>
            <Donut data={appStatusData} centerLabel="apps" />
            <Legend data={appStatusData} />
          </div>
        </div>

        <div className="card" style={s.halfCard}>
          <CardTitle icon="mic">Interview Status</CardTitle>
          <div style={s.donutSection}>
            <Donut data={ivData} centerLabel="interviews" />
            <Legend data={ivData} />
          </div>
        </div>
      </div>

      {/* ── Row 2: Top job matches ── */}
      {data.top_job_matches.length > 0 && (
        <div className="card">
          <CardTitle icon="zap">Top Job Match Scores</CardTitle>
          <p style={s.sub}>Your highest matching jobs based on your skills</p>
          {data.top_job_matches.map((m, i) => (
            <div key={i} style={s.matchRow}>
              <div style={s.matchInfo}>
                <span style={s.matchTitle}>{m.job_title}</span>
                <div style={s.matchTags}>
                  {m.matching_skills.slice(0, 4).map((sk, j) => (
                    <span key={j} style={s.tagGreen}>{sk}</span>
                  ))}
                  {m.missing_skills.slice(0, 3).map((sk, j) => (
                    <span key={j} style={s.tagRed}>{sk}</span>
                  ))}
                </div>
              </div>
              <MatchGauge pct={m.match_percentage} />
            </div>
          ))}
        </div>
      )}

      {/* ── Row 3: Skills snapshot ── */}
      {data.skills.length > 0 && (
        <div className="card">
          <CardTitle icon="wrench">Your Skills Snapshot</CardTitle>
          <p style={s.sub}>{data.skills.length} skills extracted from your resume</p>
          <div style={s.skillGrid}>
            {data.skills.map((sk, i) => (
              <div key={i} style={{ ...s.skillPill, borderLeftColor: BAR_COLORS[i % BAR_COLORS.length] }}>
                <span style={{ ...s.skillDot, background: BAR_COLORS[i % BAR_COLORS.length] }} />
                {sk}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Progress summary ── */}
      <div className="card">
        <CardTitle icon="trendingUp">Application Journey</CardTitle>
        <p style={s.sub}>Your funnel from application to interview</p>
        <div style={s.funnelWrap}>
          {[
            { label: 'Applied', value: data.total_applications, color: '#2563eb' },
            { label: 'Shortlisted', value: data.shortlisted, color: '#16a34a' },
            { label: 'Interview Scheduled', value: data.interviews_scheduled, color: '#d97706' },
          ].map((step, i) => {
            const max = data.total_applications || 1;
            const width = Math.max((step.value / max) * 100, step.value > 0 ? 8 : 0);
            return (
              <div key={i} style={s.funnelRow}>
                <span style={s.funnelLabel}>{step.label}</span>
                <div style={s.funnelTrack}>
                  <div style={{ ...s.funnelFill, width: `${width}%`, background: step.color }} />
                </div>
                <span style={{ ...s.funnelVal, color: step.color }}>{step.value}</span>
              </div>
            );
          })}
        </div>
      </div>

    </Layout>
  );
};

/* ─── Styles ─────────────────────────────────────────────────────── */
const s = {
  center: { textAlign: 'center', color: '#667085', padding: '4rem' },
  row: { display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' },
  halfCard: { flex: '1 1 320px', minWidth: 0 },
  cardTitle: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.5rem', fontSize: 15, fontWeight: 700 },
  sub: { fontSize: 12, color: '#98a2b3', marginBottom: '1rem' },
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
  hbarVal: { fontSize: 13, fontWeight: 700, color: '#172033', width: 28, textAlign: 'right' },

  matchRow: { display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.65rem 0', borderBottom: '1px solid #f0f4f8', flexWrap: 'wrap' },
  matchInfo: { flex: 1, minWidth: 0 },
  matchTitle: { fontSize: 14, fontWeight: 600, color: '#172033', display: 'block', marginBottom: 4 },
  matchTags: { display: 'flex', gap: 5, flexWrap: 'wrap' },
  tagGreen: { background: '#f0fdf4', color: '#166534', padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 600 },
  tagRed: { background: '#fef2f2', color: '#991b1b', padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 600 },
  gaugeWrap: { display: 'flex', alignItems: 'center', gap: 8, minWidth: 140 },
  gaugeBar: { flex: 1, height: 10, borderRadius: 999, overflow: 'hidden' },
  gaugeFill: { height: '100%', borderRadius: 999, transition: 'width 0.6s ease' },
  gaugePct: { fontSize: 14, fontWeight: 800, width: 40, textAlign: 'right', flexShrink: 0 },

  skillGrid: { display: 'flex', flexWrap: 'wrap', gap: 8 },
  skillPill: { display: 'flex', alignItems: 'center', gap: 6, background: '#f8fafc', border: '1px solid #e6eaf0', borderLeft: '3px solid', borderRadius: 6, padding: '5px 12px', fontSize: 13, color: '#344054' },
  skillDot: { width: 7, height: 7, borderRadius: '50%', flexShrink: 0 },

  funnelWrap: { display: 'flex', flexDirection: 'column', gap: 14 },
  funnelRow: { display: 'flex', alignItems: 'center', gap: 12 },
  funnelLabel: { fontSize: 13, color: '#475467', width: 150, flexShrink: 0 },
  funnelTrack: { flex: 1, height: 14, background: '#e6eaf0', borderRadius: 999, overflow: 'hidden' },
  funnelFill: { height: '100%', borderRadius: 999, transition: 'width 0.8s ease' },
  funnelVal: { fontSize: 14, fontWeight: 800, width: 28, textAlign: 'right', flexShrink: 0 },
};

export default CandidateAnalytics;
