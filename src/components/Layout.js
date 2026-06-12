import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icon from './Icon';
import api from '../api/axios';

const CANDIDATE_NAV = [
  { path: '/candidate/dashboard', icon: 'home', label: 'Dashboard' },
  { path: '/candidate/profile', icon: 'user', label: 'My Profile' },
  { path: '/candidate/jobs', icon: 'briefcase', label: 'Browse Jobs' },
  { path: '/candidate/applications', icon: 'clipboard', label: 'Applications' },
  { path: '/candidate/interviews', icon: 'mic', label: 'My Interviews' },
  { path: '/candidate/resume-analysis', icon: 'bot', label: 'Resume Analysis' },
  { path: '/candidate/job-match', icon: 'zap', label: 'Job Match' },
  { path: '/candidate/mock-interview', icon: 'star', label: 'Mock Interview' },
  { path: '/candidate/voice-interview', icon: 'mic', label: 'Voice Interview' },
  { path: '/candidate/career-guidance', icon: 'trendingUp', label: 'Career Guidance' },
  { path: '/candidate/activity', icon: 'calendar', label: 'Activity Log' },
];

const RECRUITER_NAV = [
  { path: '/recruiter/dashboard', icon: 'home', label: 'Dashboard' },
  { path: '/recruiter/profile', icon: 'user', label: 'My Profile' },
  { path: '/recruiter/jobs', icon: 'briefcase', label: 'Job Postings' },
  { path: '/recruiter/interviews', icon: 'mic', label: 'Interviews' },
  { path: '/recruiter/rankings', icon: 'trendingUp', label: 'Candidate Rankings' },
  { path: '/recruiter/ai-questions', icon: 'bot', label: 'AI Questions' },
  { path: '/recruiter/hiring-funnel', icon: 'zap', label: 'Hiring Funnel' },
  { path: '/recruiter/assistant', icon: 'star', label: 'AI Assistant' },
];

const BASE = 'http://127.0.0.1:8000';

const Layout = ({ children, title }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);

  const navItems = user?.role === 'recruiter' ? RECRUITER_NAV : CANDIDATE_NAV;
  const initials = user?.username?.charAt(0).toUpperCase() || '?';

  const fetchNotifications = useCallback(() => {
    api.get('/ai/notifications/').then(({ data }) => {
      setNotifications(data.notifications || []);
      setUnread(data.unread_count || 0);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const markRead = async (id) => {
    await api.patch(`/ai/notifications/${id}/read/`).catch(() => {});
    fetchNotifications();
  };

  const markAllRead = async () => {
    await api.patch('/ai/notifications/mark-all-read/').catch(() => {});
    fetchNotifications();
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="layout">
      <div className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`} onClick={closeSidebar} />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <span className="brand-mark"><Icon name="bot" size={19} /></span>
          <span>Interview Portal</span>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(item => (
            <div
              key={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => { navigate(item.path); closeSidebar(); }}
            >
              <span className="nav-icon"><Icon name={item.icon} size={18} /></span>
              <span>{item.label}</span>
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">
              {user?.avatar
                ? <img src={`${BASE}${user.avatar}`} alt="avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                : initials
              }
            </div>
            <div>
              <div className="sidebar-username">{user?.username}</div>
              <div className="sidebar-role">{user?.role}</div>
            </div>
          </div>
          <button className="btn-danger" style={{ width: '100%', padding: '0.5rem' }} onClick={() => setShowLogoutConfirm(true)}>
            <Icon name="logOut" size={16} /> Logout
          </button>
        </div>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <button className="hamburger" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Open navigation">
            <Icon name="menu" size={22} />
          </button>
          <span className="topbar-title">{title || 'Interview Portal'}</span>
          <div style={{ marginLeft: 'auto', position: 'relative' }}>
            <button onClick={() => setNotifOpen(o => !o)} style={ns.bell}>
              <Icon name="star" size={20} />
              {unread > 0 && <span style={ns.badge}>{unread > 9 ? '9+' : unread}</span>}
            </button>
            {notifOpen && (
              <div style={ns.panel}>
                <div style={ns.panelHeader}>
                  <strong>Notifications</strong>
                  {unread > 0 && <button onClick={markAllRead} style={ns.markAll}>Mark all read</button>}
                </div>
                <div style={ns.list}>
                  {notifications.length === 0 && <p style={ns.empty}>No notifications</p>}
                  {notifications.map(n => (
                    <div key={n.id} style={{ ...ns.notif, background: n.is_read ? '#fff' : '#eff6ff' }}
                      onClick={() => markRead(n.id)}>
                      <div style={ns.notifTitle}>{n.title}</div>
                      <div style={ns.notifMsg}>{n.message}</div>
                      <div style={ns.notifTime}>{new Date(n.created_at).toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </header>
        <main className="page-content">
          {children}
        </main>
      </div>

      {showLogoutConfirm && (
        <div className="modal-overlay" role="presentation" onClick={() => setShowLogoutConfirm(false)}>
          <div className="confirm-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-icon"><Icon name="logOut" size={22} /></div>
            <h3>Logout from Interview Portal?</h3>
            <p>You will need to sign in again to access your dashboard.</p>
            <div className="confirm-actions">
              <button className="btn-secondary" onClick={() => setShowLogoutConfirm(false)}>Cancel</button>
              <button className="btn-danger" onClick={() => { setShowLogoutConfirm(false); logout(); }}>Logout</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ns = {
  bell: { position: 'relative', background: 'none', border: 'none', cursor: 'pointer', padding: '6px', color: '#475467', display: 'flex', alignItems: 'center', minHeight: 'unset' },
  badge: { position: 'absolute', top: 0, right: 0, background: '#dc2626', color: '#fff', borderRadius: '999px', fontSize: 10, fontWeight: 700, minWidth: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 3px' },
  panel: { position: 'absolute', right: 0, top: '110%', width: 320, background: '#fff', borderRadius: 12, boxShadow: '0 8px 32px rgba(16,24,40,0.14)', border: '1px solid #e6eaf0', zIndex: 1000 },
  panelHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', borderBottom: '1px solid #e6eaf0' },
  markAll: { fontSize: 12, color: '#2563eb', background: 'none', border: 'none', cursor: 'pointer', minHeight: 'unset', padding: 0 },
  list: { maxHeight: 360, overflowY: 'auto' },
  notif: { padding: '0.75rem 1rem', borderBottom: '1px solid #f0f4f8', cursor: 'pointer' },
  notifTitle: { fontWeight: 600, fontSize: 13, color: '#172033', marginBottom: 2 },
  notifMsg: { fontSize: 12, color: '#475467', marginBottom: 3 },
  notifTime: { fontSize: 11, color: '#98a2b3' },
  empty: { padding: '1.5rem', textAlign: 'center', color: '#98a2b3', fontSize: 13 },
};

export default Layout;
