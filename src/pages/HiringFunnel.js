import { useState, useEffect } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import Icon from '../components/Icon';

const STAGE_COLORS = ['#2563eb', '#7c3aed', '#0891b2', '#d97706', '#16a34a', '#db2777', '#dc2626'];

const HiringFunnel = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/ai/hiring-funnel/')
      .then(({ data: d }) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <Layout title="Hiring Funnel">
      <div style={s.centerState}>
        <div style={s.spinner} />
        <p style={s.stateText}>Loading funnel data...</p>
      </div>
    </Layout>
  );

  if (!data) return (
    <Layout title="Hiring Funnel">
      <div style={s.centerState}>
        <Icon name="zap" size={40} />
        <p style={s.stateText}>No data available yet. Start hiring to see your funnel.</p>
      </div>
    </Layout>
  );

  const maxCount = Math.max(...data.funnel.map(f => f.count), 1);

  const metrics = [
    { label: 'Hiring Rate',          value: `${data.metrics.hiring_rate}%`,          color: '#16a34a', bg: '#f0fdf4', icon: 'check' },
    { label: 'Offer Acceptance',     value: `${data.metrics.offer_acceptance_rate}%`, color: '#2563eb', bg: '#eff6ff', icon: 'star'  },
    { label: 'Offer Rejection',      value: `${data.metrics.rejection_rate}%`,        color: '#dc2626', bg: '#fef2f2', icon: 'x'     },
    { label: 'Interview → Offer',    value: `${data.metrics.interview_to_offer}%`,    color: '#7c3aed', bg: '#faf5ff', icon: 'mic'   },
  ];

  return (
    <Layout title="Hiring Funnel">

      {/* Metric Cards */}
      <div style={s.metricsRow}>
        {metrics.map((m, i) => (
          <div key={i} style={{ ...s.metricCard, background: m.bg, borderTop: `3px solid ${m.color}` }}>
            <div style={{ ...s.metricIcon, color: m.color }}>
              <Icon name={m.icon} size={18} />
            </div>
            <div style={{ ...s.metricValue, color: m.color }}>{m.value}</div>
            <div style={s.metricLabel}>{m.label}</div>
          </div>
        ))}
      </div>

      {/* Funnel + Table */}
      <div style={s.mainGrid}>

        {/* Funnel Visual */}
        <div className="card" style={s.funnelCard}>
          <div style={s.cardHeader}>
            <Icon name="zap" size={16} />
            <span>Funnel Stages</span>
          </div>
          <div style={s.funnelList}>
            {data.funnel.map((stage, i) => {
              const pct = Math.max((stage.count / maxCount) * 100, stage.count > 0 ? 6 : 1);
              const prev = i > 0 ? data.funnel[i - 1].count : null;
              const conv = prev && prev > 0 ? Math.round((stage.count / prev) * 100) : null;
              const color = STAGE_COLORS[i % STAGE_COLORS.length];
              return (
                <div key={i} style={s.stageRow}>
                  {/* Label */}
                  <div style={s.stageName}>
                    <span style={{ ...s.stageDot, background: color }} />
                    <span style={s.stageText}>{stage.stage}</span>
                  </div>
                  {/* Bar */}
                  <div style={s.barTrack}>
                    <div style={{ ...s.barFill, width: `${pct}%`, background: color }}>
                      {stage.count > 0 && (
                        <span style={s.barCount}>{stage.count}</span>
                      )}
                    </div>
                    {stage.count === 0 && (
                      <span style={s.zeroCount}>0</span>
                    )}
                  </div>
                  {/* Conversion badge */}
                  <div style={s.convWrap}>
                    {conv !== null ? (
                      <span style={{ ...s.convBadge, color, background: color + '18', border: `1px solid ${color}30` }}>
                        {conv}%
                      </span>
                    ) : (
                      <span style={s.convEmpty}>—</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Stage Breakdown Table */}
        <div className="card" style={s.tableCard}>
          <div style={s.cardHeader}>
            <Icon name="clipboard" size={16} />
            <span>Stage Breakdown</span>
          </div>
          <table style={s.table}>
            <thead>
              <tr>
                {['Stage', 'Count', 'Drop', 'Rate'].map(h => (
                  <th key={h} style={s.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.funnel.map((stage, i) => {
                const prev = i > 0 ? data.funnel[i - 1].count : null;
                const drop = prev !== null ? prev - stage.count : null;
                const conv = prev && prev > 0 ? `${Math.round((stage.count / prev) * 100)}%` : '—';
                const color = STAGE_COLORS[i % STAGE_COLORS.length];
                return (
                  <tr key={i} style={s.tr}>
                    <td style={s.td}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <span style={{ ...s.stageDot, background: color, flexShrink: 0 }} />
                        <span style={{ fontWeight: 600, color: '#172033', fontSize: 13 }}>{stage.stage}</span>
                      </div>
                    </td>
                    <td style={s.td}>
                      <span style={{ ...s.countBadge, color, background: color + '15' }}>{stage.count}</span>
                    </td>
                    <td style={s.td}>
                      {drop !== null ? (
                        <span style={{ color: drop > 0 ? '#dc2626' : '#16a34a', fontWeight: 600, fontSize: 13 }}>
                          {drop > 0 ? `−${drop}` : '0'}
                        </span>
                      ) : <span style={{ color: '#98a2b3' }}>—</span>}
                    </td>
                    <td style={s.td}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#475467' }}>{conv}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
};

const s = {
  centerState: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem', color: '#98a2b3', gap: 12 },
  stateText: { fontSize: 14, color: '#98a2b3', margin: 0 },
  spinner: { width: 32, height: 32, border: '3px solid #e6eaf0', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },

  metricsRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' },
  metricCard: { borderRadius: 12, padding: '1.1rem 1rem', display: 'flex', flexDirection: 'column', gap: 4 },
  metricIcon: { display: 'flex', marginBottom: 4 },
  metricValue: { fontSize: 26, fontWeight: 800, lineHeight: 1 },
  metricLabel: { fontSize: 12, color: '#667085', fontWeight: 500 },

  mainGrid: { display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-start' },
  funnelCard: { flex: '1 1 400px', minWidth: 0 },
  tableCard: { flex: '1 1 300px', minWidth: 0 },

  cardHeader: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 700, color: '#172033', marginBottom: '1.1rem' },

  funnelList: { display: 'flex', flexDirection: 'column', gap: 14 },
  stageRow: { display: 'flex', alignItems: 'center', gap: 10 },
  stageName: { display: 'flex', alignItems: 'center', gap: 7, width: 155, flexShrink: 0 },
  stageDot: { width: 9, height: 9, borderRadius: '50%', flexShrink: 0 },
  stageText: { fontSize: 13, color: '#344054', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  barTrack: { flex: 1, height: 32, background: '#f1f5f9', borderRadius: 8, overflow: 'hidden', position: 'relative', display: 'flex', alignItems: 'center' },
  barFill: { height: '100%', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 10, transition: 'width 0.9s cubic-bezier(0.4,0,0.2,1)', minWidth: 6 },
  barCount: { color: '#fff', fontWeight: 700, fontSize: 13 },
  zeroCount: { position: 'absolute', left: 10, color: '#98a2b3', fontSize: 13, fontWeight: 600 },
  convWrap: { width: 48, flexShrink: 0, display: 'flex', justifyContent: 'flex-end' },
  convBadge: { fontSize: 11, fontWeight: 700, padding: '2px 7px', borderRadius: 999 },
  convEmpty: { fontSize: 12, color: '#d1d5db' },

  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '0.55rem 0.75rem', background: '#f8fafc', fontWeight: 700, fontSize: 12, color: '#667085', textAlign: 'left', borderBottom: '2px solid #e6eaf0', whiteSpace: 'nowrap' },
  tr: { borderBottom: '1px solid #f0f4f8' },
  td: { padding: '0.65rem 0.75rem', verticalAlign: 'middle' },
  countBadge: { fontWeight: 700, fontSize: 13, padding: '2px 10px', borderRadius: 999 },
};

export default HiringFunnel;
