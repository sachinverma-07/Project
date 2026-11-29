import { useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { EmptyState, PageHeader } from '../../components/common/StateBlocks';
import {
  getApplications,
  getMessagesMap,
  toggleFlagMessage,
  type ThreadMessage,
} from '../../data/mockWorkspace';
import { useToast } from '../../context/ToastContext';

export function AdminMessagesPage() {
  const { showToast } = useToast();
  const [messagesMap, setMessagesMap] = useState<Record<string, ThreadMessage[]>>(() => getMessagesMap());
  const [search, setSearch] = useState('');
  const appsMap = new Map(getApplications().map((a) => [a.id, a]));

  const threads = Object.entries(messagesMap).filter(([appId, msgs]) => {
    const q = search.trim().toLowerCase();
    if (!q) return msgs.length > 0;
    const app = appsMap.get(appId);
    return (
      (app?.opportunity_title || '').toLowerCase().includes(q) ||
      (app?.student_name || '').toLowerCase().includes(q) ||
      msgs.some((m) => m.text.toLowerCase().includes(q) || m.sender_name.toLowerCase().includes(q))
    );
  });

  const handleToggleFlag = (appId: string, msgId: string) => {
    toggleFlagMessage(appId, msgId);
    setMessagesMap(getMessagesMap());
    showToast('Message moderation flag updated.', 'info');
  };

  return (
    <AppLayout mode="admin">
      <PageHeader
        title="Employer–Student Messages (Read-Only Monitor)"
        subtitle="Inspect all message threads and flag inappropriate messages."
      />

      <div className="op-card p-3 mb-4">
        <input
          type="search"
          className="form-control form-control-sm"
          placeholder="Search threads by student, opportunity, or message content..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {threads.length === 0 ? (
        <EmptyState icon="bi-chat-square-text" title="No message threads" message="Messages between employers and students will appear here." />
      ) : (
        <div className="d-flex flex-column gap-4">
          {threads.map(([appId, msgs]) => {
            const app = appsMap.get(appId);
            return (
              <div key={appId} className="op-card p-4">
                <div className="fw-bold mb-1">{app?.opportunity_title || `Application ${appId}`}</div>
                <div className="small op-text-secondary mb-3">
                  Student: {app?.student_name || 'Student'} · Org: {app?.organization || 'Employer'}
                </div>
                <div className="d-flex flex-column gap-2">
                  {msgs.map((m) => (
                    <div
                      key={m.id}
                      className={`p-3 rounded-3 border d-flex justify-content-between align-items-start gap-2 small ${
                        m.flagged ? 'border-danger bg-danger-subtle' : ''
                      }`}
                    >
                      <div>
                        <div className="fw-semibold">
                          {m.sender_name} ({m.sender_role}) · {new Date(m.created_at).toLocaleString('en-IN')}
                          {m.flagged && <span className="badge text-bg-danger ms-2">Flagged</span>}
                        </div>
                        <div className="mt-1">{m.text}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleFlag(appId, m.id)}
                        className={`btn btn-sm ${m.flagged ? 'btn-danger' : 'btn-outline-danger'}`}
                      >
                        <i className="bi bi-flag" /> {m.flagged ? 'Unflag' : 'Flag'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
}
