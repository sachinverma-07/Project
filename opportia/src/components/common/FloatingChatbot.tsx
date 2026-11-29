import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useOpportunities } from '../../hooks/useOpportunities';
import {
  askOpenAIChat,
  clearChatHistory,
  getChatHistory,
  QUICK_REPLIES,
  saveChatHistory,
  type ChatMessage,
} from '../../lib/openaiChat';

export function FloatingChatbot() {
  const { user, studentProfile, skills } = useAuth();
  const { opportunities, requirementsByOpp } = useOpportunities();

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => getChatHistory());
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastUserPrompt, setLastUserPrompt] = useState<string | null>(null);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setMessages(getChatHistory());
    window.addEventListener('opportia-chat-updated', sync);
    return () => window.removeEventListener('opportia-chat-updated', sync);
  }, []);

  if (!user || user.role !== 'student') return null;

  const sendPrompt = async (promptText: string, isRetry = false) => {
    const text = promptText.trim();
    if (!text || loading) return;

    setFallbackNotice(null);
    setLastUserPrompt(text);

    let nextHistory = messages;
    if (!isRetry) {
      const userMsg: ChatMessage = {
        id: `chat-${Date.now()}`,
        role: 'user',
        content: text,
        created_at: new Date().toISOString(),
      };
      nextHistory = [...messages, userMsg];
      setMessages(nextHistory);
      saveChatHistory(nextHistory);
      setInput('');
    }

    setLoading(true);
    const res = await askOpenAIChat({
      history: isRetry ? messages.slice(0, -1) : messages,
      userMessage: text,
      student: studentProfile,
      skills,
      opportunities,
      requirementsByOpp,
    });
    setLoading(false);

    if (res.usedFallback && res.fallbackReason) {
      setFallbackNotice(res.fallbackReason);
    }

    const botMsg: ChatMessage = {
      id: `chat-${Date.now() + 1}`,
      role: 'assistant',
      content: res.reply,
      created_at: new Date().toISOString(),
      usedFallback: res.usedFallback,
    };

    const base = isRetry && nextHistory[nextHistory.length - 1]?.role === 'assistant'
      ? nextHistory.slice(0, -1)
      : nextHistory;
    const finalHistory = [...base, botMsg];
    setMessages(finalHistory);
    saveChatHistory(finalHistory);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  const handleClear = () => {
    clearChatHistory();
    setMessages([]);
    setFallbackNotice(null);
    setLastUserPrompt(null);
  };

  return (
    <div className="position-fixed end-0 p-3" style={{ bottom: '68px', zIndex: 1060 }}>
      {open && (
        <div
          className="op-card shadow-lg mb-2 d-flex flex-column overflow-hidden"
          style={{
            width: 'min(370px, calc(100vw - 24px))',
            height: 'min(500px, calc(100vh - 150px))',
          }}
        >
          <div
            className="d-flex align-items-center justify-content-between px-3 py-2 text-white"
            style={{ backgroundColor: '#0B1F3A' }}
          >
            <div className="d-flex align-items-center gap-2">
              <i className="bi bi-stars text-warning" />
              <span className="fw-semibold small">OPPORTIA AI Advisor</span>
            </div>
            <div className="d-flex align-items-center gap-1">
              <button
                type="button"
                onClick={handleClear}
                className="btn btn-sm text-light py-0 px-2"
                title="Clear chat"
                aria-label="Clear chat"
              >
                <i className="bi bi-trash" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="btn btn-sm text-light py-0 px-1"
                aria-label="Close chat"
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>
          </div>

          <div className="p-2 border-bottom d-flex flex-wrap gap-1" style={{ borderColor: 'var(--op-border)' }}>
            {QUICK_REPLIES.map((qr) => (
              <button
                key={qr}
                type="button"
                disabled={loading}
                onClick={() => void sendPrompt(qr)}
                className="btn btn-op-secondary btn-sm py-0 px-2"
                style={{ fontSize: '11px' }}
              >
                {qr}
              </button>
            ))}
          </div>

          <div className="flex-grow-1 overflow-auto p-3 d-flex flex-column gap-2">
            {messages.length === 0 ? (
              <div className="small op-text-secondary text-center my-auto px-2">
                Ask in English or Hinglish about eligible scholarships, deadlines, documents, or how to apply.
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`p-2 px-3 rounded-3 small ${
                    m.role === 'user' ? 'align-self-end text-white' : 'align-self-start border'
                  }`}
                  style={{
                    maxWidth: '88%',
                    whiteSpace: 'pre-wrap',
                    backgroundColor: m.role === 'user' ? '#1D4ED8' : 'var(--op-surface)',
                    borderColor: 'var(--op-border)',
                  }}
                >
                  {m.content}
                </div>
              ))
            )}

            {loading && (
              <div className="align-self-start p-2 px-3 rounded-3 border small op-text-secondary fst-italic">
                Typing...
              </div>
            )}

            {fallbackNotice && lastUserPrompt && (
              <div className="d-flex align-items-center justify-content-between gap-2 small op-text-secondary px-1">
                <span style={{ fontSize: '11px' }}>Answered via local advisor.</span>
                <button
                  type="button"
                  onClick={() => void sendPrompt(lastUserPrompt, true)}
                  className="btn btn-link btn-sm p-0 text-decoration-none"
                  style={{ fontSize: '11px' }}
                >
                  Retry AI
                </button>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-2 border-top d-flex gap-2"
            style={{ borderColor: 'var(--op-border)' }}
          >
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Ask in English or Hinglish..."
              value={input}
              disabled={loading}
              onChange={(e) => setInput(e.target.value)}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="btn btn-op-primary btn-sm"
            >
              <i className="bi bi-send" />
            </button>
          </form>
        </div>
      )}

      <div className="d-flex justify-content-end">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="btn btn-op-primary rounded-circle shadow d-flex align-items-center justify-content-center"
          style={{ width: '52px', height: '52px' }}
          aria-label="Toggle AI Advisor chat"
          title="OPPORTIA AI Advisor"
        >
          <i className={`bi ${open ? 'bi-x-lg' : 'bi-chat-dots-fill'} fs-5`} />
        </button>
      </div>
    </div>
  );
}
