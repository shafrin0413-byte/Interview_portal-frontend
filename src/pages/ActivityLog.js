import { useState, useEffect } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import Icon from '../components/Icon';

const EVENT_CONFIG = {
  profile_viewed:        { icon: 'user',      color: '#7c3aed', label: 'Profile Viewed' },
  job_applied:           { icon: 'briefcase', color: '#2563eb', label: 'Job Applied' },
  assessment_started:    { icon: 'clipboard', color: '#d97706', label: 'Assessment Started' },
  assessment_completed:  { icon: 'check',     color: '#16a34a', label: 'Assessment Completed' },
  interview_scheduled:   { icon: 'calendar',  color: '#0891b2', label: 'Interview Scheduled' },
  interview_attended:    { icon: 'mic',       color: '#2563eb', label: 'Interview Attended' },
  offer_viewed:          { icon: 'star',      color: '#d97706', label: 'Offer Viewed' },
  offer_accepted:        { icon: 'check',     color: '#16a34a', label: 'Offer Accepted' },
  offer_rejected:        { icon: 'x',         color: '#dc2626', label: 'Offer Rejected' },
};

const ActivityLog = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/ai/activity-log/').then(({ data }) => { setLogs(data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <Layout title="Activity Log"><p style={s.empty}>Loading...</p></Layout>;

  return (
    <Layout title="Activity Timeline">
      {logs.length === 0 && <p style={s.empty}>No activity recorded yet. Start applying to jobs!</p>}
      <div style={s.timeline}>
        {logs.map((log, i) => {
          const cfg = EVENT_CONFIG[log.event] || { icon: 'star', color: '#667085', label: log.event };
          return (
            <div key={log.id} style={s.item}>
              <div style={s.lineWrap}>
                <div style={{ ...s.dot, background: cfg.color }}>
                  <Icon name={cfg.icon} size={13} />
                </div>
                {i < logs.length - 1 && <div style={s.line} />}
              </div>
              <div style={s.content}>
                <div style={s.eventLabel}>{cfg.label}</div>
                {log.description && <div style={s.desc}>{log.description}</div>}
                <div style={s.time}>{new Date(log.created_at).toLocaleString()}</div>
              </div>
            </div>
          );
        })}
      </div>
    </Layout>
  );
};

const s = {
  timeline: { display: 'flex', flexDirection: 'column' },
  item: { display: 'flex', gap: 14 },
  lineWrap: { display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 },
  dot: { width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexShrink: 0 },
  line: { width: 2, flex: 1, background: '#e6eaf0', minHeight: 20, margin: '2px 0' },
  content: { flex: 1, background: '#fff', border: '1px solid #e6eaf0', borderRadius: 10, padding: '0.75rem 1rem', marginBottom: '0.75rem' },
  eventLabel: { fontWeight: 700, fontSize: 14, color: '#172033', marginBottom: 2 },
  desc: { fontSize: 13, color: '#475467', marginBottom: 4 },
  time: { fontSize: 11, color: '#98a2b3' },
  empty: { color: '#98a2b3', textAlign: 'center', padding: '3rem' },
};

export default ActivityLog;
