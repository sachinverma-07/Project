import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { EmptyState, PageHeader } from '../../components/common/StateBlocks';
import {
  getApplications,
  getMessagesMap,
  markThreadRead,
  saveApplications,
  sendThreadMessage,
  type ApplicationStatus,
  type ThreadMessage,
  type TrackedApplication,
} from '../../data/mockWorkspace';
import { useOpportunities } from '../../hooks/useOpportunities';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const STATUS_OPTIONS: { value: ApplicationStatus; label: string; badge: string }[] = [
  { value: 'applied', label: 'Applied', badge: 'text-bg-primary' },
  { value: 'under_review', label: 'Under Review', badge: 'text-bg-info' },
  { value: 'shortlisted', label: 'Shortlisted', badge: 'text-bg-warning' },
  { value: 'selected', label: 'Selected', badge: 'text-bg-success' },
  { value: 'rejected', label: 'Rejected', badge: 'text-bg-secondary' },
];

export function ApplicationsPage() {
  const { user, profile } = useAuth();
  const { opportunities } = useOpportunities({ includeAllForAdmin: true });
  const { showToast } = useToast();
  const [apps, setApps] = useState<TrackedApplication[]>(() => getApplications());
  const [messagesMap, setMessagesMap] = useState<Record<string, ThreadMessage[]>>(() => getMessagesMap());
  const [openThreadId, setOpenThreadId] = useState<string | null>(null);
  const [msgDraft, setMsgDraft] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ApplicationStatus>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title'>('newest');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const oppMap = useMemo(() => new Map(opportunities.map((o) => [o.id, o])), [opportunities]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = apps.filter((a) => {
      const opp = oppMap.get(a.opportunity_id);
      const title = (opp?.title || a.opportunity_title || '').toLowerCase();
      const org = (opp?.organization || a.organization || '').toLowerCase();
      const matchesSearch = !q || title.includes(q) || org.includes(q) || a.notes.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || a.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'title') {
        const ta = oppMap.get(a.opportunity_id)?.title || a.opportunity_title;
        const tb = oppMap.get(b.opportunity_id)?.title || b.opportunity_title;
        return ta.localeCompare(tb);
      }
      const da = new Date(a.applied_at).getTime();
      const db = new Date(b.applied_at).getTime();
      return sortBy === 'oldest' ? da - db : db - da;
    });
  }, [apps, oppMap, search, statusFilter, sortBy]);

  const updateStatus = (id: string, status: ApplicationStatus) => {
    const next = apps.map((a) =>
      a.id === id ? { ...a, status, updated_at: new Date().toISOString() } : a
    );
    setApps(next);
    saveApplications(next);
    showToast(`Status updated to ${status.replace('_', ' ')}.`, 'success');
  };

  const saveNote = (id: string) => {
    const note = noteDrafts[id] ?? apps.find((a) => a.id === id)?.notes ?? '';
    const next = apps.map((a) =>
      a.id === id ? { ...a, notes: note, updated_at: new Date().toISOString() } : a
    );
    setApps(next);
    saveApplications(next);
    showToast('Application note saved.', 'success');
  };

  const removeApp = (id: string, title: string) => {
    const next = apps.filter((a) => a.id !== id);
    setApps(next);
    saveApplications(next);
    showToast(`Removed application for "${title}".`, 'info');
  };

  const toggleMessages = (appId: string) => {
    if (openThreadId === appId) {
      setOpenThreadId(null);
    } else {
      setOpenThreadId(appId);
      markThreadRead(appId, 'student');
      setMessagesMap(getMessagesMap());
    }
  };

  const handleSendMessage = (appId: string) => {
    if (!msgDraft.trim()) return;
    sendThreadMessage({
      application_id: appId,
      sender_role: 'student',
      sender_name: profile?.full_name || user?.name || 'Student',
      sender_email: user?.email || 'sachinverma3374@gmail.com',
      text: msgDraft,
    });
    setMsgDraft('');
    setMessagesMap(getMessagesMap());
    showToast('Message sent to employer.', 'success');
  };

  return (
    <AppLayout>
      <PageHeader
        title="Application History"
        subtitle="Track every opportunity you have applied to, view deadlines, and message employers."
        action={
          <Link to="/explore" className="btn btn-op-primary btn-sm">
            <i className="bi bi-plus-lg me-1" />
            Explore & Apply
          </Link>
        }
      />

      <div className="row g-3 mb-4">
        {STATUS_OPTIONS.map((st) => {
          const count = apps.filter((a) => a.status === st.value).length;
          return (
            <div key={st.value} className="col-6 col-md">
              <div className="op-card p-3 text-center">
                <div className="fs-4 fw-bold">{count}</div>
                <div className="small op-text-secondary">{st.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="op-card p-3 mb-4">
        <div className="row g-2 align-items-center">
          <div className="col-md-5">
            <input
              type="search"
              className="form-control form-control-sm"
              placeholder="Search by opportunity, organization, or notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-6 col-md-4">
            <select
              className="form-select form-select-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | ApplicationStatus)}
            >
              <option value="all">All Statuses ({apps.length})</option>
              {STATUS_OPTIONS.map((st) => (
                <option key={st.value} value={st.value}>
                  {st.label}
                </option>
              ))}
            </select>
          </div>
          <div className="col-6 col-md-3">
            <select
              className="form-select form-select-sm"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            >
              <option value="newest">Sort: Newest Applied</option>
              <option value="oldest">Sort: Oldest Applied</option>
              <option value="title">Sort: Title (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      {apps.length === 0 ? (
        <EmptyState
          icon="bi-kanban"
          title="No applications yet"
          message="Click Apply on any opportunity card or detail page to start tracking your applications."
          action={
            <Link to="/explore" className="btn btn-op-primary btn-sm">
              Browse Opportunities
            </Link>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="bi-funnel"
          title="No matching applications"
          message="Try clearing your search or status filter."
          action={
            <button
              type="button"
              className="btn btn-op-secondary btn-sm"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
              }}
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {filtered.map((app) => {
            const opp = oppMap.get(app.opportunity_id);
            const title = opp?.title || app.opportunity_title;
            const org = opp?.organization || app.organization;
            const deadline = opp?.deadline || (opp?.is_rolling ? 'Rolling' : '—');
            const statusMeta = STATUS_OPTIONS.find((s) => s.value === app.status) ?? STATUS_OPTIONS[0];
            const noteValue = noteDrafts[app.id] !== undefined ? noteDrafts[app.id] : app.notes;
            const thread = messagesMap[app.id] ?? [];
            const unreadMsgs = thread.filter((m) => !m.read_by_student).length;

            return (
              <div key={app.id} className="op-card p-3 p-sm-4">
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                  <div>
                    <Link
                      to={`/opportunities/${app.opportunity_id}`}
                      className="fw-bold fs-6 text-decoration-none"
                      style={{ color: 'var(--op-text)' }}
                    >
                      {title}
                    </Link>
                    <div className="small op-text-secondary">
                      {org} · Applied {new Date(app.applied_at).toLocaleDateString('en-IN')} · Deadline: <strong>{deadline}</strong>
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <span className={`badge rounded-pill ${statusMeta.badge}`}>{statusMeta.label}</span>
                    <button
                      type="button"
                      onClick={() => toggleMessages(app.id)}
                      className="btn btn-op-secondary btn-sm position-relative"
                    >
                      <i className="bi bi-chat-left-text me-1" />
                      Messages ({thread.length})
                      {unreadMsgs > 0 && (
                        <span className="badge rounded-pill bg-danger ms-1">{unreadMsgs}</span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeApp(app.id, title)}
                      className="btn btn-outline-danger btn-sm"
                      title="Delete application"
                    >
                      <i className="bi bi-trash" />
                    </button>
                  </div>
                </div>

                {app.admin_notes && (
                  <div className="alert alert-info py-1 px-3 small mb-2">
                    <strong>Admin Note:</strong> {app.admin_notes}
                  </div>
                )}

                <div className="row g-2 align-items-center mt-2">
                  <div className="col-md-4">
                    <label className="form-label small op-text-secondary mb-1">Update Status</label>
                    <select
                      className="form-select form-select-sm"
                      value={app.status}
                      onChange={(e) => updateStatus(app.id, e.target.value as ApplicationStatus)}
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st.value} value={st.value}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-8">
                    <label className="form-label small op-text-secondary mb-1">Notes</label>
                    <div className="d-flex gap-2">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Add application notes..."
                        value={noteValue}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({ ...prev, [app.id]: e.target.value }))
                        }
                      />
                      <button
                        type="button"
                        onClick={() => saveNote(app.id)}
                        className="btn btn-op-secondary btn-sm flex-shrink-0"
                      >
                        Save Note
                      </button>
                    </div>
                  </div>
                </div>

                {openThreadId === app.id && (
                  <div className="mt-3 pt-3 border-top" style={{ borderColor: 'var(--op-border)' }}>
                    <div className="small fw-bold mb-2">Messages with {org}</div>
                    <div className="d-flex flex-column gap-2 mb-2" style={{ maxHeight: '220px', overflowY: 'auto' }}>
                      {thread.length === 0 ? (
                        <div className="small op-text-secondary">No messages yet. Start a conversation below.</div>
                      ) : (
                        thread.map((m) => (
                          <div
                            key={m.id}
                            className={`p-2 px-3 rounded-3 small ${
                              m.sender_role === 'student' ? 'align-self-end text-white' : 'align-self-start border'
                            }`}
                            style={{
                              maxWidth: '85%',
                              backgroundColor: m.sender_role === 'student' ? 'var(--op-primary)' : 'var(--op-card)',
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
                        placeholder="Write a message to the employer..."
                        value={msgDraft}
                        onChange={(e) => setMsgDraft(e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => handleSendMessage(app.id)}
                        className="btn btn-op-primary btn-sm"
                      >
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
