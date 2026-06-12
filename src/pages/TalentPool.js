import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import Toast, { useToast } from '../components/Toast';

const TalentPool = () => {
  const [data, setData] = useState({ stats: {}, candidates: [] });
  const [toasts, setToasts] = useState([]);
  const toast = useToast(setToasts);
  const [filters, setFilters] = useState({ search: '', skills: '', min_exp: '', min_ats: '' });
  const [addModal, setAddModal] = useState(false);
  const [allCandidates, setAllCandidates] = useState([]);
  const [loadingAdd, setLoadingAdd] = useState(false);

  const fetchPool = useCallback(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v); });
    api.get(`/ai/talent-pool/?${params}`).then(({ data: d }) => setData(d)).catch(() => {});
  }, [filters]);

  useEffect(() => { fetchPool(); }, [fetchPool]);

  const handleContact = async (id) => {
    await api.patch(`/ai/talent-pool/${id}/`, { contacted: true }).catch(() => {});
    toast('Candidate marked as contacted.');
    fetchPool();
  };

  const handleRemove = async (id) => {
    await api.delete(`/ai/talent-pool/${id}/`).catch(() => {});
    toast('Removed from talent pool.');
    fetchPool();
  };

  const openAddModal = async () => {
    setAddModal(true);
    const { data: apps } = await api.get('/jobs/my-applications/').catch(() => ({ data: [] }));
    // get all candidates from recruiter's applications
    const { data: jobsData } = await api.get('/jobs/').catch(() => ({ data: [] }));
    const candidates = [];
    for (const job of jobsData.slice(0, 5)) {
      const { data: jobApps } = await api.get(`/jobs/${job.id}/applications/`).catch(() => ({ data: [] }));
      jobApps.forEach(a => {
        if (!candidates.find(c => c.id === a.candidate.id)) {
          candidates.push({ id: a.candidate.id, name: a.candidate_name || a.candidate.username, job: job.title });
        }
      });
    }
    setAllCandidates(candidates);
  };

  const handleAddToPool = async (candidateId) => {
    setLoadingAdd(true);
    try {
      await api.post('/ai/talent-pool/', { candidate_id: candidateId });
      toast('Added to talent pool successfully.');
      setAddModal(false);
      fetchPool();
    } catch (err) {
      toast(err.response?.data?.error || 'Failed to add.', 'error');
    }
    setLoadingAdd(false);
  };

  const { stats, candidates } = data;

  return (
    <Layout title="Talent Pool">
      <Toast toasts={toasts} remove={id => setToasts(p => p.filter(t => t.id !== id))} />

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: '1rem' }}>
        <div className="stat-card"><h1 style={{ color: '#2563eb' }}>{stats.total || 0}</h1><p>Total Candidates</p></div>
        <div className="stat-card"><h1 style={{ color: '#16a34a' }}>{stats.active || 0}</h1><p>Active</p></div>
        <div className="stat-card"><h1 style={{ color: '#d97706' }}>{stats.contacted || 0}</h1><p>Contacted</p></div>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: '1rem' }}>
        <div style={s.filterRow}>
          <input style={s.input} placeholder="Search by name..." value={filters.search}
            onChange={e => setFilters({ ...filters, search: e.target.value })} />
          <input style={s.input} placeholder="Skills (e.g. React, Python)" value={filters.skills}
            onChange={e => setFilters({ ...filters, skills: e.target.value })} />
          <input style={s.input} placeholder="Min Experience (years)" type="number" value={filters.min_exp}
            onChange={e => setFilters({ ...filters, min_exp: e.target.value })} />
          <input style={s.input} placeholder="Min ATS Score" type="number" value={filters.min_ats}
            onChange={e => setFilters({ ...filters, min_ats: e.target.value })} />
          <button className="btn-primary" onClick={() => setAddModal(true)}>+ Add Candidate</button>
        </div>
      </div>

      {/* Candidate List */}
      {candidates.length === 0 && <p style={s.empty}>No candidates in talent pool.</p>}
      <div style={s.grid}>
        {candidates.map(c => (
          <div key={c.id} className="card" style={s.card}>
            <div style={s.cardHeader}>
              <div style={s.avatar}>{c.candidate_name?.[0]?.toUpperCase()}</div>
              <div>
                <div style={s.name}>{c.candidate_name}</div>
                <div style={s.email}>{c.candidate_email}</div>
              </div>
              {c.contacted && <span style={s.contactedBadge}><Icon name="check" size={11} /> Contacted</span>}
            </div>
            <div style={s.meta}>
              <span><Icon name="star" size={12} /> ATS: <strong>{c.ats_score}%</strong></span>
              <span><Icon name="calendar" size={12} /> Exp: <strong>{c.experience_years}y</strong></span>
            </div>
            {c.skills?.length > 0 && (
              <div style={s.skills}>
                {c.skills.slice(0, 4).map((sk, i) => <span key={i} style={s.skill}>{sk}</span>)}
                {c.skills.length > 4 && <span style={s.skillMore}>+{c.skills.length - 4}</span>}
              </div>
            )}
            <div style={s.actions}>
              {!c.contacted && (
                <button className="btn-primary" style={s.btnSm} onClick={() => handleContact(c.id)}>
                  <Icon name="mic" size={13} /> Contact
                </button>
              )}
              <button className="btn-secondary" style={s.btnSm} onClick={() => handleRemove(c.id)}>
                <Icon name="x" size={13} /> Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Modal */}
      {addModal && (
        <div className="modal-overlay" onClick={() => setAddModal(false)}>
          <div className="confirm-modal" style={{ maxWidth: 500, width: '90%' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ marginBottom: '1rem' }}>Add Candidate to Talent Pool</h3>
            {allCandidates.length === 0 && <p style={s.empty}>Loading candidates...</p>}
            <div style={{ maxHeight: 320, overflowY: 'auto' }}>
              {allCandidates.map(c => (
                <div key={c.id} style={s.candidateRow}>
                  <div>
                    <div style={s.name}>{c.name}</div>
                    <div style={{ fontSize: 12, color: '#667085' }}>Applied: {c.job}</div>
                  </div>
                  <button className="btn-primary" style={s.btnSm} disabled={loadingAdd}
                    onClick={() => handleAddToPool(c.id)}>Add</button>
                </div>
              ))}
            </div>
            <button className="btn-secondary" style={{ marginTop: '1rem', width: '100%' }} onClick={() => setAddModal(false)}>Cancel</button>
          </div>
        </div>
      )}
    </Layout>
  );
};

const s = {
  filterRow: { display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' },
  input: { flex: '1 1 160px', minWidth: 0, marginBottom: 0 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: '1rem' },
  card: { display: 'flex', flexDirection: 'column', gap: 8 },
  cardHeader: { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  avatar: { width: 38, height: 38, borderRadius: '50%', background: '#2563eb', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 16, flexShrink: 0 },
  name: { fontWeight: 700, fontSize: 14, color: '#172033' },
  email: { fontSize: 12, color: '#667085' },
  contactedBadge: { marginLeft: 'auto', background: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0', borderRadius: 999, padding: '2px 8px', fontSize: 11, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 },
  meta: { display: 'flex', gap: 12, fontSize: 12, color: '#475467' },
  skills: { display: 'flex', flexWrap: 'wrap', gap: 4 },
  skill: { background: '#eff6ff', color: '#1e40af', padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 600 },
  skillMore: { background: '#f0f4f8', color: '#667085', padding: '2px 8px', borderRadius: 999, fontSize: 11 },
  actions: { display: 'flex', gap: 8, marginTop: 4 },
  btnSm: { padding: '5px 12px', fontSize: 12, minHeight: 32 },
  empty: { color: '#98a2b3', textAlign: 'center', padding: '2rem' },
  candidateRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.6rem 0', borderBottom: '1px solid #f0f4f8' },
};

export default TalentPool;
