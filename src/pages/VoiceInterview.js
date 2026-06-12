import { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import Layout from '../components/Layout';
import Icon from '../components/Icon';
import Toast, { useToast } from '../components/Toast';

const ROLES = [
  { value: 'frontend', label: 'Frontend Developer' },
  { value: 'backend', label: 'Backend Developer' },
  { value: 'fullstack', label: 'Full Stack Developer' },
  { value: 'java', label: 'Java Developer' },
  { value: 'python', label: 'Python Developer' },
  { value: 'hr', label: 'HR Interview' },
  { value: 'custom', label: 'Custom Role' },
];

const DIFFICULTIES = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

const VoiceInterview = () => {
  const [phase, setPhase] = useState('setup');
  const [role, setRole] = useState('frontend');
  const [customRole, setCustomRole] = useState('');
  const [difficulty, setDifficulty] = useState('intermediate');
  const [session, setSession] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState([]);
  const toast = useToast(setToasts);
  const recognitionRef = useRef(null);
  const synthRef = useRef(window.speechSynthesis);

  const currentQ = session?.questions?.[currentIdx];
  const totalQ = session?.questions?.length || 0;

  const startSession = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/ai/voice-interview/', { role, difficulty, custom_role: customRole });
      setSession(data);
      setCurrentIdx(0);
      setTranscript('');
      setPhase('interview');
      setTimeout(() => speakQuestion(data.questions[0]), 500);
    } catch { toast('Failed to start session.', 'error'); }
    setLoading(false);
  };

  const speakQuestion = (question) => {
    if (!window.speechSynthesis) return;
    synthRef.current.cancel();
    const utt = new window.SpeechSynthesisUtterance(question);
    utt.rate = 0.9;
    utt.onstart = () => setIsSpeaking(true);
    utt.onend = () => setIsSpeaking(false);
    synthRef.current.speak(utt);
  };

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { toast('Speech recognition not supported in this browser.', 'error'); return; }
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    recognition.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setTranscript(prev => prev ? `${prev} ${text}` : text);
    };
    recognition.onerror = () => { setIsListening(false); toast('Microphone error. Please try again.', 'error'); };
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  const submitAnswer = async () => {
    if (!transcript.trim()) { toast('Please provide an answer.', 'error'); return; }
    setLoading(true);
    try {
      const { data } = await api.patch(`/ai/voice-interview/${session.id}/`, {
        answer: transcript,
        question_index: currentIdx,
      });
      setSession(data);
      toast('Answer submitted and evaluated!');
    } catch { toast('Failed to submit answer.', 'error'); }
    setLoading(false);
  };

  const nextQuestion = () => {
    setTranscript('');
    if (currentIdx + 1 >= totalQ) {
      finalizeSession();
    } else {
      const next = currentIdx + 1;
      setCurrentIdx(next);
      setTimeout(() => speakQuestion(session.questions[next]), 300);
    }
  };

  const finalizeSession = async () => {
    setLoading(true);
    try {
      const { data } = await api.patch(`/ai/voice-interview/${session.id}/`, { finalize: true });
      setSession(data);
      setPhase('report');
    } catch { toast('Failed to finalize session.', 'error'); }
    setLoading(false);
    synthRef.current.cancel();
  };

  useEffect(() => {
    return () => { synthRef.current.cancel(); recognitionRef.current?.stop(); };
  }, []);

  const answered = session?.answers?.filter(a => a)?.length || 0;
  const readiness = session?.readiness_score || 0;
  const readinessColor = readiness >= 70 ? '#16a34a' : readiness >= 50 ? '#d97706' : '#dc2626';

  return (
    <Layout title="AI Voice Mock Interview">
      <Toast toasts={toasts} remove={id => setToasts(p => p.filter(t => t.id !== id))} />

      {/* Setup */}
      {phase === 'setup' && (
        <div className="card" style={{ maxWidth: 560 }}>
          <h3 style={s.heading}><Icon name="mic" size={16} /> Configure Voice Interview</h3>
          <label style={s.label}>Select Role</label>
          <div style={s.roleGrid}>
            {ROLES.map(r => (
              <button key={r.value} onClick={() => setRole(r.value)}
                style={{ ...s.roleBtn, ...(role === r.value ? s.roleBtnActive : {}) }}>
                {r.label}
              </button>
            ))}
          </div>
          {role === 'custom' && (
            <input style={s.input} placeholder="Enter custom role..." value={customRole} onChange={e => setCustomRole(e.target.value)} />
          )}
          <label style={s.label}>Difficulty Level</label>
          <div style={s.diffRow}>
            {DIFFICULTIES.map(d => (
              <button key={d.value} onClick={() => setDifficulty(d.value)}
                style={{ ...s.diffBtn, ...(difficulty === d.value ? s.diffBtnActive : {}) }}>
                {d.label}
              </button>
            ))}
          </div>
          <div style={s.infoBox}>
            <Icon name="bot" size={15} /> AI will speak each question aloud. You answer using your microphone.
            Speech recognition requires Chrome or Edge browser.
          </div>
          <button className="btn-primary" onClick={startSession} disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon name="mic" size={16} />
            {loading ? 'Starting...' : 'Start Voice Interview'}
          </button>
        </div>
      )}

      {/* Interview */}
      {phase === 'interview' && session && (
        <div>
          <div style={s.progressRow}>
            <span>Question {currentIdx + 1} / {totalQ}</span>
            <div style={s.progBar}><div style={{ ...s.progFill, width: `${((currentIdx + 1) / totalQ) * 100}%` }} /></div>
            <span>{answered} answered</span>
          </div>

          <div className="card" style={{ marginBottom: '1rem' }}>
            <div style={s.aiSpeaker}>
              <div style={{ ...s.speakerIcon, animation: isSpeaking ? 'pulse 1s infinite' : 'none' }}>
                <Icon name="mic" size={24} />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: '#172033', fontSize: 15 }}>AI Interviewer</div>
                <div style={{ fontSize: 12, color: isSpeaking ? '#2563eb' : '#98a2b3' }}>
                  {isSpeaking ? 'Speaking...' : 'Ready'}
                </div>
              </div>
              <button className="btn-secondary" style={s.speakBtn} onClick={() => speakQuestion(currentQ)}>
                <Icon name="mic" size={14} /> Replay
              </button>
            </div>
            <div style={s.questionBox}>
              <p style={s.qText}>{currentQ}</p>
            </div>
          </div>

          <div className="card" style={{ marginBottom: '1rem' }}>
            <h4 style={s.label}>Your Answer</h4>
            <div style={s.micArea}>
              <button
                onClick={isListening ? stopListening : startListening}
                style={{ ...s.micBtn, background: isListening ? '#fee2e2' : '#eff6ff', border: `2px solid ${isListening ? '#dc2626' : '#bfdbfe'}`, color: isListening ? '#dc2626' : '#2563eb' }}
              >
                <Icon name="mic" size={28} />
                <span style={{ fontSize: 12, marginTop: 4 }}>{isListening ? 'Stop' : 'Speak'}</span>
              </button>
              <div style={{ flex: 1 }}>
                <textarea style={{ ...s.textarea, minHeight: 80, borderColor: isListening ? '#2563eb' : undefined }}
                  placeholder="Your answer will appear here as you speak, or type directly..."
                  value={transcript}
                  onChange={e => setTranscript(e.target.value)}
                />
                {isListening && <div style={s.listeningBadge}><span style={s.dot} /> Listening...</div>}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn-primary" onClick={submitAnswer} disabled={loading || !transcript.trim()}>
                {loading ? 'Evaluating...' : 'Submit Answer'}
              </button>
              {session.evaluations?.[currentIdx] && (
                <button className="btn-secondary" onClick={nextQuestion}>
                  {currentIdx + 1 >= totalQ ? 'Finish Interview' : 'Next Question →'}
                </button>
              )}
            </div>
          </div>

          {session.evaluations?.[currentIdx] && (
            <div className="card" style={{ background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
              <h4 style={{ color: '#166534', marginBottom: 8 }}>Quick Feedback</h4>
              <p style={{ margin: 0, fontSize: 13, color: '#344054' }}>{session.evaluations[currentIdx]?.feedback}</p>
              <p style={{ margin: '6px 0 0', fontWeight: 700, color: '#16a34a' }}>Score: {session.evaluations[currentIdx]?.score}/100</p>
            </div>
          )}
        </div>
      )}

      {/* Report */}
      {phase === 'report' && session && (
        <div>
          <div className="card" style={{ textAlign: 'center', marginBottom: '1rem' }}>
            <h2 style={{ color: readinessColor, fontSize: 36, margin: '0.5rem 0' }}>{readiness}%</h2>
            <p style={{ fontSize: 16, fontWeight: 700, color: '#172033', margin: 0 }}>Interview Readiness Score</p>
            <p style={{ color: '#667085', fontSize: 13, marginTop: 4 }}>
              {readiness >= 80 ? '🎉 Excellent! You are well prepared.' : readiness >= 60 ? '👍 Good performance. A little more practice needed.' : '📚 Keep practicing to improve your readiness.'}
            </p>
          </div>

          <div className="stats-grid" style={{ marginBottom: '1rem' }}>
            {[
              { label: 'Overall Score', value: `${session.overall_score}%`, color: '#2563eb' },
              { label: 'Technical', value: `${session.technical_score}%`, color: '#7c3aed' },
              { label: 'Communication', value: `${session.communication_score}%`, color: '#16a34a' },
              { label: 'Confidence', value: `${session.confidence_score}%`, color: '#d97706' },
            ].map((m, i) => (
              <div key={i} className="stat-card">
                <h1 style={{ color: m.color }}>{m.value}</h1>
                <p>{m.label}</p>
              </div>
            ))}
          </div>

          {session.evaluations?.map((ev, i) => ev && (
            <div key={i} className="card" style={{ marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span style={{ fontWeight: 700, color: '#475467' }}>Q{i + 1}.</span>
                <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#172033' }}>{session.questions[i]}</p>
                <span style={{ marginLeft: 'auto', fontWeight: 800, color: ev.score >= 70 ? '#16a34a' : '#dc2626' }}>{ev.score}/100</span>
              </div>
              {session.answers[i] && <p style={{ fontSize: 13, color: '#475467', background: '#f8fafc', padding: '0.5rem', borderRadius: 6, margin: 0 }}>{session.answers[i]}</p>}
            </div>
          ))}

          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn-primary" onClick={() => setPhase('setup')}>Start New Session</button>
          </div>
        </div>
      )}
    </Layout>
  );
};

const s = {
  heading: { display: 'flex', alignItems: 'center', gap: 7, fontSize: 15, fontWeight: 700, marginBottom: '1rem' },
  label: { display: 'block', fontSize: 13, color: '#475467', fontWeight: 600, marginBottom: 6 },
  roleGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8, marginBottom: '1rem' },
  roleBtn: { padding: '0.55rem 0.75rem', borderRadius: 8, border: '1px solid #e6eaf0', background: '#f8fafc', color: '#344054', cursor: 'pointer', fontSize: 13, minHeight: 'unset' },
  roleBtnActive: { background: '#eff6ff', borderColor: '#bfdbfe', color: '#1e40af', fontWeight: 700 },
  diffRow: { display: 'flex', gap: 8, marginBottom: '1rem' },
  diffBtn: { flex: 1, padding: '0.55rem', borderRadius: 8, border: '1px solid #e6eaf0', background: '#f8fafc', color: '#344054', cursor: 'pointer', fontSize: 13, minHeight: 'unset' },
  diffBtnActive: { background: '#f0fdf4', borderColor: '#bbf7d0', color: '#166534', fontWeight: 700 },
  infoBox: { background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 8, padding: '0.75rem', fontSize: 13, color: '#1e40af', marginBottom: '1rem', display: 'flex', gap: 8, alignItems: 'flex-start' },
  input: { width: '100%', marginBottom: '1rem' },
  textarea: { width: '100%', marginBottom: '0.5rem' },
  progressRow: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1rem', fontSize: 13, color: '#475467' },
  progBar: { flex: 1, height: 8, background: '#e6eaf0', borderRadius: 999, overflow: 'hidden' },
  progFill: { height: '100%', background: '#2563eb', borderRadius: 999, transition: 'width 0.4s' },
  aiSpeaker: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: '0.75rem' },
  speakerIcon: { width: 48, height: 48, borderRadius: '50%', background: '#eff6ff', border: '2px solid #bfdbfe', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', flexShrink: 0 },
  speakBtn: { marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, padding: '5px 12px', fontSize: 12, minHeight: 32 },
  questionBox: { background: '#f8fafc', border: '1px solid #e6eaf0', borderRadius: 8, padding: '1rem' },
  qText: { fontSize: 16, fontWeight: 600, color: '#172033', margin: 0, lineHeight: 1.6 },
  micArea: { display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: '0.75rem' },
  micBtn: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: 68, height: 68, borderRadius: '50%', cursor: 'pointer', flexShrink: 0, minHeight: 'unset' },
  listeningBadge: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#2563eb', fontWeight: 600 },
  dot: { width: 8, height: 8, borderRadius: '50%', background: '#dc2626', display: 'inline-block', animation: 'pulse 1s infinite' },
};

export default VoiceInterview;
