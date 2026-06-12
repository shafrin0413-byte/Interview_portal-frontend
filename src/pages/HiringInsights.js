import { useState, useEffect } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import Icon from '../components/Icon';

const BAR_COLORS = ['#2563eb', '#7c3aed', '#16a34a', '#d97706', '#0891b2', '#dc2626', '#db2777', '#0d9488'];

const HiringInsights = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/ai/hiring-insights/').then(({ data: d }) => setData(d)).catch(() => {});
  }, []);

  if (!data) return <Layout title="Hiring Insights"><p style={s.empty}>Loading insights...</p></Layout>;

  const maxSkill = Math.max(...(data.most_hired_skills?.map(s => s.count) || [1]), 1);
  const maxMonth = Math.max(...(data.monthly_applications?.map(m => m.count) || [1]), 1);

  return (
    <Layout title="AI Hiring Insights">
      <div style={s.grid}>
        {/* Most Hired Skills */}
        <div className="card" style={s.card}>
          <h3 style={s.title}><Icon name="zap" size={15} /> Most Required Skills</h3>
          {data.most_hired_skills?.length === 0 && <p style={s.empty}>No data yet.</p>}
          {data.most_hired_skills?.map((item, i) => (
            <div key={i} style={s.barRow}>
              <span style={s.barLabel}>{item.skill}</span>
              <div style={s.barTrack}>
                <div style={{ ...s.barFill, width: `${(item.count / maxSkill) * 100}%`, background: BAR_COLORS[i % BAR_COLORS.length] }} />
              </div>
              <span style={{ ...s.barVal, color: BAR_COLORS[i % BAR_COLORS.length] }}>{item.count}</span>
            </div>
          ))}
        </div>

        {/* Monthly Applications */}
        <div className="card" style={s.card}>
          <h3 style={s.title}><Icon name="trendingUp" size={15} /> Monthly Application Trend</h3>
          {data.monthly_applications?.length === 0 && <p style={s.empty}>No data yet.</p>}
          <div style={s.chartWrap}>
            {data.monthly_applications?.map((m, i) => (
              <div key={i} style={s.colWrap}>
                <span style={s.colVal}>{m.count}</span>
                <div style={s.colTrack}>
                  <div style={{ ...s.colFill, height: `${(m.count / maxMonth) * 100}%`, background: BAR_COLORS[i % BAR_COLORS.length] }} />
                </div>
                <span style={s.colLabel}>{m.month?.slice(5) || m.month}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

const s = {
  grid: { display: 'flex', gap: '1rem', flexWrap: 'wrap' },
  card: { flex: '1 1 320px' },
  title: { display: 'flex', alignItems: 'center', gap: 7, fontSize: 14, fontWeight: 700, marginBottom: '1rem' },
  barRow: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 },
  barLabel: { width: 100, fontSize: 12, color: '#475467', fontWeight: 600, flexShrink: 0, textTransform: 'capitalize' },
  barTrack: { flex: 1, height: 12, background: '#e6eaf0', borderRadius: 999, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 999, transition: 'width 0.8s' },
  barVal: { width: 24, fontSize: 12, fontWeight: 800, textAlign: 'right', flexShrink: 0 },
  chartWrap: { display: 'flex', alignItems: 'flex-end', gap: 8, height: 160 },
  colWrap: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flex: 1 },
  colVal: { fontSize: 10, fontWeight: 700, color: '#344054' },
  colTrack: { width: '100%', height: 120, background: '#f0f4f8', borderRadius: 6, display: 'flex', alignItems: 'flex-end', overflow: 'hidden' },
  colFill: { width: '100%', borderRadius: 6, transition: 'height 0.8s' },
  colLabel: { fontSize: 10, color: '#667085' },
  empty: { color: '#98a2b3', fontSize: 13 },
};

export default HiringInsights;
