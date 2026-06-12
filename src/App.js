import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import CandidateDashboard from './pages/CandidateDashboard';
import CandidateProfile from './pages/CandidateProfile';
import JobListings from './pages/JobListings';
import MyApplications from './pages/MyApplications';
import RecruiterDashboard from './pages/RecruiterDashboard';
import RecruiterProfile from './pages/RecruiterProfile';
import JobManagement from './pages/JobManagement';
import Applicants from './pages/Applicants';
import InterviewManagement from './pages/InterviewManagement';
import MyInterviews from './pages/MyInterviews';
import AIResumeAnalysis from './pages/AIResumeAnalysis';
import JobMatchPage from './pages/JobMatchPage';
import CandidateRanking from './pages/CandidateRanking';
import AIQuestionGenerator from './pages/AIQuestionGenerator';
import HiringFunnel from './pages/HiringFunnel';
import RecruiterAssistant from './pages/RecruiterAssistant';
import MockInterview from './pages/MockInterview';
import VoiceInterview from './pages/VoiceInterview';
import CareerGuidance from './pages/CareerGuidance';
import ActivityLog from './pages/ActivityLog';
import MyAssessments from './pages/MyAssessments';
import AssessmentManagement from './pages/AssessmentManagement';
import CandidateAnalytics from './pages/CandidateAnalytics';
import RecruiterAnalytics from './pages/RecruiterAnalytics';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Candidate Routes */}
          <Route path="/candidate/dashboard" element={<PrivateRoute role="candidate"><CandidateDashboard /></PrivateRoute>} />
          <Route path="/candidate/profile" element={<PrivateRoute role="candidate"><CandidateProfile /></PrivateRoute>} />
          <Route path="/candidate/jobs" element={<PrivateRoute role="candidate"><JobListings /></PrivateRoute>} />
          <Route path="/candidate/applications" element={<PrivateRoute role="candidate"><MyApplications /></PrivateRoute>} />
          <Route path="/candidate/interviews" element={<PrivateRoute role="candidate"><MyInterviews /></PrivateRoute>} />
          <Route path="/candidate/resume-analysis" element={<PrivateRoute role="candidate"><AIResumeAnalysis /></PrivateRoute>} />
          <Route path="/candidate/job-match" element={<PrivateRoute role="candidate"><JobMatchPage /></PrivateRoute>} />
          <Route path="/candidate/mock-interview" element={<PrivateRoute role="candidate"><MockInterview /></PrivateRoute>} />
          <Route path="/candidate/voice-interview" element={<PrivateRoute role="candidate"><VoiceInterview /></PrivateRoute>} />
          <Route path="/candidate/career-guidance" element={<PrivateRoute role="candidate"><CareerGuidance /></PrivateRoute>} />
          <Route path="/candidate/activity" element={<PrivateRoute role="candidate"><ActivityLog /></PrivateRoute>} />
          <Route path="/candidate/assessments" element={<PrivateRoute role="candidate"><MyAssessments /></PrivateRoute>} />
          <Route path="/candidate/analytics" element={<PrivateRoute role="candidate"><CandidateAnalytics /></PrivateRoute>} />

          {/* Recruiter Routes */}
          <Route path="/recruiter/dashboard" element={<PrivateRoute role="recruiter"><RecruiterDashboard /></PrivateRoute>} />
          <Route path="/recruiter/profile" element={<PrivateRoute role="recruiter"><RecruiterProfile /></PrivateRoute>} />
          <Route path="/recruiter/jobs" element={<PrivateRoute role="recruiter"><JobManagement /></PrivateRoute>} />
          <Route path="/recruiter/jobs/:jobId/applicants" element={<PrivateRoute role="recruiter"><Applicants /></PrivateRoute>} />
          <Route path="/recruiter/interviews" element={<PrivateRoute role="recruiter"><InterviewManagement /></PrivateRoute>} />
          <Route path="/recruiter/rankings" element={<PrivateRoute role="recruiter"><CandidateRanking /></PrivateRoute>} />
          <Route path="/recruiter/ai-questions" element={<PrivateRoute role="recruiter"><AIQuestionGenerator /></PrivateRoute>} />
          <Route path="/recruiter/hiring-funnel" element={<PrivateRoute role="recruiter"><HiringFunnel /></PrivateRoute>} />
          <Route path="/recruiter/assistant" element={<PrivateRoute role="recruiter"><RecruiterAssistant /></PrivateRoute>} />
          <Route path="/recruiter/assessments" element={<PrivateRoute role="recruiter"><AssessmentManagement /></PrivateRoute>} />
          <Route path="/recruiter/analytics" element={<PrivateRoute role="recruiter"><RecruiterAnalytics /></PrivateRoute>} />

          <Route path="/unauthorized" element={<div style={{ padding: '2rem' }}>403 - Unauthorized</div>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
