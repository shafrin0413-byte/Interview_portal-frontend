import { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import Icon from './Icon';
import { useAuth } from '../context/AuthContext';

const AIChatbot = () => {
  const { user } = useAuth();
  const isRecruiter = user?.role === 'recruiter';
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (open && !historyLoaded) {
      api.get('/ai/chat/').then(({ data }) => {
        setMessages(Array.isArray(data) ? data : []);
        setHistoryLoaded(true);
      }).catch(() => setHistoryLoaded(true));
    }
  }, [open, historyLoaded]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    const userMsg = { id: Date.now(), role: 'user', content: text, created_at: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);
    try {
      const { data } = await api.post('/ai/chat/send/', { message: text });
      setMessages(prev => [...prev, {
        id: Date.now() + 1, role: 'assistant',
        content: data.reply, created_at: new Date().toISOString()
      }]);
    } catch {
      setMessages(prev => [...prev, {
        id: Date.now() + 1, role: 'assistant',
        content: 'Sorry, something went wrong. Please try again.',
        created_at: new Date().toISOString()
      }]);
    }
    setLoading(false);
  };

  const clearHistory = async () => {
    await api.delete('/ai/chat/').catch(() => {});
    setMessages([]);
    setHistoryLoaded(false);
  };

  const CANDIDATE_SUGGESTIONS = [
    'How can I improve my resume?',
    'Prepare me for a React interview',
    'What skills should I learn in 2024?',
    'Help me write a cover letter',
  ];

  const RECRUITER_SUGGESTIONS = [
    'How do I write a better job description?',
    'What are good interview questions for a developer?',
    'Tips for evaluating candidates fairly',
    'How to improve our hiring process?',
  ];

  const SUGGESTIONS = isRecruiter ? RECRUITER_SUGGESTIONS : CANDIDATE_SUGGESTIONS;
  const botLabel = isRecruiter ? 'AI Recruiter Assistant' : 'AI Resume Assistant';
  const welcomeText = isRecruiter
    ? 'Hi! I can help you with job descriptions, interview questions, candidate evaluation, and hiring best practices.'
    : "Hi! I'm your AI Resume Assistant. Ask me anything about your resume, interview preparation, or career guidance!";

  return (
    <>
      {/* Floating Button */}
      <button onClick={() => setOpen(o => !o)} style={s.fab} aria-label="AI Assistant">
        <Icon name="bot" size={24} />
        {!open && <span style={s.fabLabel}>AI Assistant</span>}
      </button>

      {/* Chat Panel */}
      {open && (
        <div style={s.panel}>
          {/* Header */}
          <div style={s.header}>
            <div style={s.headerLeft}>
              <div style={s.botAvatar}><Icon name="bot" size={16} /></div>
              <div>
                <div style={s.botName}>{botLabel}</div>
                <div style={s.botStatus}><span style={s.onlineDot} /> Online</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={clearHistory} style={s.iconBtn} title="Clear history">
                <Icon name="trash" size={14} />
              </button>
              <button onClick={() => setOpen(false)} style={s.iconBtn} title="Close">
                <Icon name="x" size={16} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div style={s.messages}>
            {messages.length === 0 && !loading && (
              <div style={s.welcome}>
                <div style={s.botAvatarLg}><Icon name="bot" size={28} /></div>
                <p style={s.welcomeText}>{welcomeText}</p>
                <div style={s.suggestions}>
                  {SUGGESTIONS.map((sg, i) => (
                    <button key={i} style={s.suggestion} onClick={() => setInput(sg)}>
                      {sg}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map(msg => (
              <div key={msg.id} style={{ ...s.msgRow, justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                {msg.role === 'assistant' && <div style={s.msgAvatar}><Icon name="bot" size={13} /></div>}
                <div style={{ ...s.bubble, ...(msg.role === 'user' ? s.userBubble : s.aiBubble) }}>
                  <p style={s.bubbleText}>{msg.content}</p>
                  <span style={s.msgTime}>
                    {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ ...s.msgRow, justifyContent: 'flex-start' }}>
                <div style={s.msgAvatar}><Icon name="bot" size={13} /></div>
                <div style={s.aiBubble}>
                  <div style={s.typing}><span /><span /><span /></div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={s.inputArea}>
            <textarea
              style={s.input}
              placeholder="Ask me anything..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              rows={1}
            />
            <button
              style={{ ...s.sendBtn, opacity: input.trim() && !loading ? 1 : 0.5 }}
              onClick={sendMessage}
              disabled={!input.trim() || loading}>
              <Icon name="send" size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

const s = {
  fab: { position: 'fixed', bottom: 24, right: 24, background: 'linear-gradient(135deg, #2563eb, #7c3aed)', color: '#fff', border: 'none', borderRadius: 999, padding: '12px 20px', cursor: 'pointer', boxShadow: '0 8px 24px rgba(37,99,235,0.4)', display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 700, zIndex: 1200, minHeight: 'unset' },
  fabLabel: { fontSize: 13 },
  panel: { position: 'fixed', bottom: 88, right: 24, width: 360, height: 500, background: '#fff', borderRadius: 16, boxShadow: '0 20px 60px rgba(15,23,42,0.2)', border: '1px solid #e6eaf0', display: 'flex', flexDirection: 'column', zIndex: 1200, overflow: 'hidden' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.85rem 1rem', background: 'linear-gradient(135deg, #2563eb, #7c3aed)', color: '#fff' },
  headerLeft: { display: 'flex', alignItems: 'center', gap: 10 },
  botAvatar: { width: 32, height: 32, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  botAvatarLg: { width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', margin: '0 auto 0.75rem' },
  botName: { fontWeight: 700, fontSize: 14 },
  botStatus: { fontSize: 11, opacity: 0.85, display: 'flex', alignItems: 'center', gap: 4 },
  onlineDot: { width: 6, height: 6, borderRadius: '50%', background: '#4ade80', display: 'inline-block' },
  iconBtn: { background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff', cursor: 'pointer', borderRadius: 6, padding: 5, minHeight: 'unset', display: 'flex', alignItems: 'center' },
  messages: { flex: 1, overflowY: 'auto', padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: 8 },
  welcome: { textAlign: 'center', padding: '1rem 0.5rem' },
  welcomeText: { fontSize: 13, color: '#475467', lineHeight: 1.6, margin: '0 0 0.75rem' },
  suggestions: { display: 'flex', flexDirection: 'column', gap: 6 },
  suggestion: { background: '#eff6ff', color: '#1e40af', border: '1px solid #bfdbfe', borderRadius: 8, padding: '0.45rem 0.75rem', fontSize: 12, cursor: 'pointer', textAlign: 'left', minHeight: 'unset', fontWeight: 500 },
  msgRow: { display: 'flex', alignItems: 'flex-end', gap: 6 },
  msgAvatar: { width: 24, height: 24, borderRadius: '50%', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexShrink: 0 },
  bubble: { maxWidth: '80%', padding: '0.6rem 0.85rem', borderRadius: 12, fontSize: 13, lineHeight: 1.6 },
  userBubble: { background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', borderBottomRightRadius: 4 },
  aiBubble: { background: '#f8fafc', border: '1px solid #e6eaf0', color: '#172033', borderBottomLeftRadius: 4 },
  bubbleText: { margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' },
  msgTime: { fontSize: 10, opacity: 0.6, display: 'block', marginTop: 3, textAlign: 'right' },
  typing: { display: 'flex', gap: 4, padding: '4px 0', alignItems: 'center' },
  inputArea: { display: 'flex', alignItems: 'flex-end', gap: 8, padding: '0.75rem', borderTop: '1px solid #e6eaf0' },
  input: { flex: 1, border: '1px solid #d8dee8', borderRadius: 10, padding: '0.55rem 0.75rem', fontSize: 13, resize: 'none', fontFamily: 'inherit', outline: 'none', lineHeight: 1.5, maxHeight: 80, overflowY: 'auto' },
  sendBtn: { width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, minHeight: 'unset', transition: 'opacity 0.2s' },
};

const style = document.createElement('style');
style.textContent = `
  @keyframes pulse { 0%,100%{transform:scale(1)}50%{transform:scale(1.3)} }
  @keyframes spin { to { transform: rotate(360deg); } }
  .typing span { width:7px; height:7px; background:#667085; border-radius:50%; display:inline-block; animation:pulse 1.2s ease infinite; }
  .typing span:nth-child(2) { animation-delay:0.2s; }
  .typing span:nth-child(3) { animation-delay:0.4s; }
`;
if (!document.getElementById('ai-chat-styles')) { style.id = 'ai-chat-styles'; document.head.appendChild(style); }

export default AIChatbot;
