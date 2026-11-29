import React, { useEffect, useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader } from '../../components/common/StateBlocks';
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

export function AIChatbotPage() {
  const { studentProfile, skills } = useAuth();
  const { opportunities, requirementsByOpp } = useOpportunities();
  const [messages, setMessages] = useState<ChatMessage[]>(() => getChatHistory());
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [lastUserPrompt, setLastUserPrompt] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setMessages(getChatHistory());
    window.addEventListener('opportia-chat-updated', sync);
    return () => window.removeEventListener('opportia-chat-updated', sync);
  }, []);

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
    <AppLayout>
      <PageHeader
        title="AI Student Assistant"
        subtitle="Ask in English or Hinglish about opportunities, eligibility, documents, and deadlines."
        action={
          <button type="button" onClick={handleClear} className="btn btn-op-secondary btn-sm">
            <i className="bi bi-trash me-1" />
            Clear chat
          </button>
        }
      />

      <div className="op-card p-4 d-flex flex-column" style={{ minHeight: '460px' }}>
        <div className="d-flex flex-wrap gap-2 mb-3">
          {QUICK_REPLIES.map((q) => (
            <button
              key={q}
              type="button"
              disabled={loading}
              onClick={() => void sendPrompt(q)}
              className="btn btn-op-secondary btn-sm"
            >
              {q}
            </button>
          ))}
        </div>

        <div className="flex-grow-1 overflow-auto d-flex flex-column gap-3 mb-3 pe-1" style={{ maxHeight: '360px' }}>
          {messages.length === 0 ? (
            <div className="small op-text-secondary my-auto text-center">
              Ask a question about eligibility, deadlines, required documents, or application steps.
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`p-3 rounded-3 small ${
                  m.role === 'user' ? 'align-self-end text-white' : 'align-self-start border'
                }`}
                style={{
                  maxWidth: '85%',
                  whiteSpace: 'pre-wrap',
                  backgroundColor: m.role === 'user' ? '#1D4ED8' : 'var(--op-surface)',
                  borderColor: 'var(--op-border)',
                }}
              >
                {m.content}
              </div>
            ))
          )}

          {loading && <div className="small op-text-secondary fst-italic">Typing...</div>}

          {fallbackNotice && lastUserPrompt && (
            <div className="alert alert-light border small py-2 mb-0 d-flex align-items-center justify-content-between gap-2">
              <span>Answered via local OPPORTIA rules ({fallbackNotice}).</span>
              <button
                type="button"
                onClick={() => void sendPrompt(lastUserPrompt, true)}
                className="btn btn-op-secondary btn-sm py-0"
              >
                Retry AI
              </button>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="d-flex gap-2">
          <input
            type="text"
            className="form-control"
            placeholder="Ask in English or Hinglish..."
            value={input}
            disabled={loading}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" disabled={loading || !input.trim()} className="btn btn-op-primary">
            Send
          </button>
        </form>
      </div>
    </AppLayout>
  );
}
