import { useMemo, useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { EmptyState, PageHeader } from '../../components/common/StateBlocks';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getEmployerStoredOpportunities } from '../../hooks/useOpportunities';
import {
  getApplications,
  getEmployerProfile,
  getMessagesMap,
  markThreadRead,
  saveApplications,
  sendThreadMessage,
  type ApplicationStatus,
  type ThreadMessage,
  type TrackedApplication,
} from '../../data/mockWorkspace';

export function EmployerApplicationsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const empProfile = getEmployerProfile();
  const myOpps = getEmployerStoredOpportunities().filter(
    (o) => !user?.email || o.posted_by?.toLowerCase() === user.email.toLowerCase() || o.company_name === empProfile.company_name
  );
  const myOppIds = new Set(myOpps.map((o) => o.id));

  const [allApps, setAllApps] = useState<TrackedApplication[]>(() => getApplications());
  const [messagesMap, setMessagesMap] = useState<Record<string, ThreadMessage[]>>(() => getMessagesMap());
  const [oppFilter, setOppFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ApplicationStatus>('all');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [activeChatAppId, setActiveChatAppId] = useState<string | null>(null);
  const [msgInput, setMsgInput] = useState('');

  const myApps = useMemo(() => {
    return allApps.filter((a) => {
      if (!myOppIds.has(a.opportunity_id)) return false;
      if (oppFilter !== 'all' && a.opportunity_id !== oppFilter) return false;
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      return true;
    });
  }, [allApps, myOppIds, oppFilter, statusFilter]);

  const updateStatus = (appId: string, status: ApplicationStatus) => {
    const next = allApps.map((a) =>
      a.id === appId ? { ...a, status, updated_at: new Date().toISOString() } : a
    );
    setAllApps(next);
    saveApplications(next);
    showToast(`Candidate status updated to ${status.replace('_', ' ')}.`, 'success');
  };

  const saveNote = (appId: string) => {
    const note = noteDrafts[appId] ?? allApps.find((a) => a.id === appId)?.notes ?? '';
    const next = allApps.map((a) =>
      a.id === appId ? { ...a, notes: note, updated_at: new Date().toISOString() } : a
    );
    setAllApps(next);
    saveApplications(next);
    showToast('Note saved (visible to student).', 'success');
  };

  const openChat = (appId: string) => {
    setActiveChatAppId(appId);
    markThreadRead(appId, 'employer');
    setMessagesMap(getMessagesMap());
  };

  const handleSend = (appId: string) => {
    if (!msgInput.trim()) return;
    sendThreadMessage({
      application_id: appId,
      sender_role: 'employer',
      sender_name: empProfile.company_name,
      sender_email: user?.email || empProfile.contact_email,
      text: msgInput,
    });
    setMsgInput('');
    setMessagesMap(getMessagesMap());
    showToast('Message sent to student.', 'success');
  };

  return (
    <AppLayout mode="employer">
      <PageHeader
        title="Applications & Candidate Messages"
        subtitle="Review applications for your opportunities, update candidate status, and message students directly."
      />

      <div className="op-card p-3 mb-4">
        <div className="row g-2">
          <div className="col-md-6">
            <select className="form-select form-select-sm" value={oppFilter} onChange={(e) => setOppFilter(e.target.value)}>
              <option value="all">All Posted Opportunities ({myOpps.length})</option>
              {myOpps.map((o) => (
                <option key={o.id} value={o.id}>{o.title}</option>
              ))}
            </select>
          </div>
          <div className="col-md-6">
            <select
              className="form-select form-select-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | ApplicationStatus)}
            >
              <option value="all">All Statuses</option>
              <option value="applied">Applied</option>
              <option value="under_review">Under Review</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="selected">Selected</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {myApps.length === 0 ? (
        <EmptyState
          icon="bi-people"
          title="No applications matching filters"
          message="Applications submitted by students to your opportunities will appear here."
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {myApps.map((app) => {
            const thread = messagesMap[app.id] ?? [];
            const unread = thread.filter((m) => !m.read_by_employer).length;
            const noteVal = noteDrafts[app.id] !== undefined ? noteDrafts[app.id] : app.notes;

            return (
              <div key={app.id} className="op-card p-4">
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                  <div>
                    <div className="fw-bold">{app.student_name} <span className="small fw-normal op-text-secondary">({app.student_email})</span></div>
                    <div className="small op-text-secondary">
                      Applied for <strong>{app.opportunity_title}</strong> on {new Date(app.applied_at).toLocaleDateString('en-IN')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openChat(app.id)}
                    className="btn btn-op-primary btn-sm"
                  >
                    <i className="bi bi-chat-dots me-1" />
                    Message Student ({thread.length})
                    {unread > 0 && <span className="badge text-bg-danger ms-1">{unread}</span>}
                  </button>
                </div>

                <div className="row g-2 align-items-end">
                  <div className="col-md-4">
                    <label className="form-label small op-text-secondary mb-1">Candidate Status</label>
                    <select
                      className="form-select form-select-sm"
                      value={app.status}
                      onChange={(e) => updateStatus(app.id, e.target.value as ApplicationStatus)}
                    >
                      <option value="applied">Applied</option>
                      <option value="under_review">Under Review</option>
                      <option value="shortlisted">Shortlisted</option>
                      <option value="selected">Selected</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                  <div className="col-md-8">
                    <label className="form-label small op-text-secondary mb-1">Employer Note (visible to student)</label>
                    <div className="d-flex gap-2">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        value={noteVal}
                        onChange={(e) => setNoteDrafts((p) => ({ ...p, [app.id]: e.target.value }))}
                        placeholder="Add feedback or interview schedule..."
                      />
                      <button type="button" onClick={() => saveNote(app.id)} className="btn btn-op-secondary btn-sm">
                        Save Note
                      </button>
                    </div>
                  </div>
                </div>

                {activeChatAppId === app.id && (
                  <div className="mt-3 pt-3 border-top" style={{ borderColor: 'var(--op-border)' }}>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="small fw-bold">Thread with {app.student_name}</span>
                      <button type="button" className="btn-close btn-sm" onClick={() => setActiveChatAppId(null)} />
                    </div>
                    <div className="d-flex flex-column gap-2 mb-2" style={{ maxHeight: '220px', overflowY: 'auto' }}>
                      {thread.length === 0 ? (
                        <div className="small op-text-secondary">No messages yet.</div>
                      ) : (
                        thread.map((m) => (
                          <div
                            key={m.id}
                            className={`p-2 px-3 rounded-3 small ${
                              m.sender_role === 'employer' ? 'align-self-end text-white' : 'align-self-start border'
                            }`}
                            style={{
                              maxWidth: '85%',
                              backgroundColor: m.sender_role === 'employer' ? 'var(--op-primary)' : 'var(--op-card)',
                              borderColor: 'var(--op-border)',
                            }}
                          >
                            <div className="fw-semibold" style={{ fontSize: '11px' }}>
                              {m.sender_name} · {new Date(m.created_at).toLocaleString('en-IN')}
                            </div>
                            <div>{m.text}</div>
                          </div>
                        ))
                      )}
                    </div>
                    <div className="d-flex gap-2">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Write a message to candidate..."
                        value={msgInput}
                        onChange={(e) => setMsgInput(e.target.value)}
                      />
                      <button type="button" onClick={() => handleSend(app.id)} className="btn btn-op-primary btn-sm">
                        Send
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
}
