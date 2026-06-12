import { useState, useEffect } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';

const STATUS_COLORS = { applied: '#1890ff', shortlisted: '#52c41a', rejected: '#ff4d4f', interview: '#fa8c16' };

const MyApplications = () => {
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    api.get('/jobs/my-applications/').then(({ data }) => setApplications(data));
  }, []);

  return (
    <Layout title="My Applications">
      {applications.length === 0 && <p style={{textAlign:'center',color:'#bbb',padding:'3rem'}}>You haven't applied to any jobs yet.</p>}
      {applications.map(app => (
        <div key={app.id} className="card">
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
            <div>
              <h3 style={{margin:0,fontSize:'16px'}}>{app.job_title}</h3>
              <p style={{color:'#666',fontSize:'13px',margin:'4px 0 0'}}>{app.job_company}</p>
            </div>
            <span className="badge" style={{background:STATUS_COLORS[app.status]||'#999',color:'#fff'}}>{app.status}</span>
          </div>
          <p style={{fontSize:'12px',color:'#999',margin:'0.5rem 0'}}>Applied on {new Date(app.applied_at).toLocaleDateString()}</p>
          {app.cover_letter && <p style={{fontSize:'14px',color:'#555'}}><strong>Cover Letter:</strong> {app.cover_letter}</p>}
        </div>
      ))}
    </Layout>
  );
};

export default MyApplications;
