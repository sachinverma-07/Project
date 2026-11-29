import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { EmptyState, LoadingSkeleton, PageHeader } from '../../components/common/StateBlocks';
import { useOpportunities } from '../../hooks/useOpportunities';
import {
  ensureSeededSaved,
  getApplications,
  getReminders,
  saveReminders,
  type ReminderItem,
} from '../../data/mockWorkspace';
import { useToast } from '../../context/ToastContext';

type DeadlineUrgency = 'overdue' | 'urgent' | 'upcoming';

function getDaysDiff(dateStr: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function classifyUrgency(days: number): DeadlineUrgency {
  if (days < 0) return 'overdue';
  if (days <= 7) return 'urgent';
  return 'upcoming';
}

export function DeadlinesPage() {
  const { opportunities, loading } = useOpportunities();
  const { showToast } = useToast();

  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [filterScope, setFilterScope] = useState<'all' | 'saved_applied' | 'overdue' | 'urgent'>('all');
  const [search, setSearch] = useState('');

  const [reminders, setReminders] = useState<ReminderItem[]>(() => getReminders());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [remindAt, setRemindAt] = useState('');
  const [oppId, setOppId] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [calendarMonth, setCalendarMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const savedSet = useMemo(() => new Set(ensureSeededSaved()), []);
  const appliedSet = useMemo(() => new Set(getApplications().map((a) => a.opportunity_id)), []);

  const opportunityDeadlines = useMemo(() => {
    return opportunities
      .filter((o) => Boolean(o.deadline))
      .map((o) => {
        const days = getDaysDiff(o.deadline as string);
        const urgency = classifyUrgency(days);
        return {
          id: o.id,
          title: o.title,
          organization: o.organization,
          date: o.deadline as string,
          days,
          urgency,
          isSaved: savedSet.has(o.id),
          isApplied: appliedSet.has(o.id),
        };
      })
      .sort((a, b) => a.days - b.days);
  }, [opportunities, savedSet, appliedSet]);

  const filteredDeadlines = useMemo(() => {
    const q = search.trim().toLowerCase();
    return opportunityDeadlines.filter((d) => {
      const matchesQuery =
        !q || d.title.toLowerCase().includes(q) || d.organization.toLowerCase().includes(q);
      if (!matchesQuery) return false;
      if (filterScope === 'saved_applied') return d.isSaved || d.isApplied;
      if (filterScope === 'overdue') return d.urgency === 'overdue';
      if (filterScope === 'urgent') return d.urgency === 'urgent';
      return true;
    });
  }, [opportunityDeadlines, search, filterScope]);

  const riskRadarItems = useMemo(
    () => opportunityDeadlines.filter((d) => d.urgency === 'overdue' || d.urgency === 'urgent'),
    [opportunityDeadlines]
  );

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setRemindAt('');
    setOppId('');
    setNotes('');
    setFormError(null);
  };

  const handleSaveReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Reminder title is required.');
      return;
    }
    if (!remindAt) {
      setFormError('Reminder date is required.');
      return;
    }
    setFormError(null);

    if (editingId) {
      const next = reminders.map((r) =>
        r.id === editingId
          ? {
              ...r,
              title: title.trim(),
              remind_at: remindAt,
              opportunity_id: oppId || undefined,
              notes: notes.trim() || undefined,
            }
          : r
      );
      setReminders(next);
      saveReminders(next);
      showToast('Reminder updated.', 'success');
    } else {
      const next: ReminderItem[] = [
        {
          id: `rem-${Date.now()}`,
          title: title.trim(),
          remind_at: remindAt,
          opportunity_id: oppId || undefined,
          notes: notes.trim() || undefined,
        },
        ...reminders,
      ];
      setReminders(next);
      saveReminders(next);
      showToast('Custom reminder created.', 'success');
    }
    resetForm();
  };

  const startEditReminder = (r: ReminderItem) => {
    setEditingId(r.id);
    setTitle(r.title);
    setRemindAt(r.remind_at);
    setOppId(r.opportunity_id || '');
    setNotes(r.notes || '');
    setFormError(null);
  };

  const deleteReminder = (id: string) => {
    const next = reminders.filter((r) => r.id !== id);
    setReminders(next);
    saveReminders(next);
    if (editingId === id) resetForm();
    showToast('Reminder deleted.', 'info');
  };

  // Calendar grid helpers
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const eventsByDate = useMemo(() => {
    const map = new Map<string, { label: string; kind: 'overdue' | 'urgent' | 'upcoming' | 'reminder' }[]>();
    for (const d of opportunityDeadlines) {
      const list = map.get(d.date) ?? [];
      list.push({ label: d.title, kind: d.urgency });
      map.set(d.date, list);
    }
    for (const r of reminders) {
      const list = map.get(r.remind_at) ?? [];
      list.push({ label: `Reminder: ${r.title}`, kind: 'reminder' });
      map.set(r.remind_at, list);
    }
    return map;
  }, [opportunityDeadlines, reminders]);

  return (
    <AppLayout>
      <PageHeader
        title="Deadlines & Reminders"
        subtitle="Track overdue, urgent (within 7 days), and upcoming deadlines with custom reminders."
        action={
          <div className="btn-group btn-group-sm" role="group" aria-label="View mode">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`btn ${viewMode === 'list' ? 'btn-op-primary' : 'btn-op-secondary'}`}
            >
              <i className="bi bi-list-ul me-1" /> List View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`btn ${viewMode === 'calendar' ? 'btn-op-primary' : 'btn-op-secondary'}`}
            >
              <i className="bi bi-calendar3 me-1" /> Calendar View
            </button>
          </div>
        }
      />

      {/* Deadline Risk Radar */}
      <div className="op-card p-4 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h2 className="op-heading fs-5 fw-bold mb-0">
            <i className="bi bi-exclamation-diamond-fill text-warning me-2" />
            Deadline Risk Radar
          </h2>
          <span className="small op-text-secondary">
            {riskRadarItems.filter((i) => i.urgency === 'overdue').length} overdue ·{' '}
            {riskRadarItems.filter((i) => i.urgency === 'urgent').length} urgent (&le; 7 days)
          </span>
        </div>
        {riskRadarItems.length === 0 ? (
          <p className="small op-text-secondary mb-0">No overdue or urgent deadlines right now.</p>
        ) : (
          <div className="row g-2">
            {riskRadarItems.map((item) => (
              <div key={item.id} className="col-md-6">
                <div
                  className={`p-3 rounded-3 border d-flex justify-content-between align-items-center gap-2 ${
                    item.urgency === 'overdue' ? 'border-danger bg-danger-subtle' : 'border-warning bg-warning-subtle'
                  }`}
                >
                  <div>
                    <Link
                      to={`/opportunities/${item.id}`}
                      className="fw-semibold small text-decoration-none text-dark"
                    >
                      {item.title}
                    </Link>
                    <div className="small text-muted">
                      {item.date} · {item.isApplied ? 'Applied' : item.isSaved ? 'Saved' : 'Open'}
                    </div>
                  </div>
                  <span className={`badge ${item.urgency === 'overdue' ? 'text-bg-danger' : 'text-bg-warning'}`}>
                    {item.days < 0 ? `${Math.abs(item.days)}d overdue` : item.days === 0 ? 'Today' : `${item.days}d left`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          {viewMode === 'list' ? (
            <div className="op-card p-4">
              <div className="row g-2 mb-3">
                <div className="col-md-6">
                  <input
                    type="search"
                    className="form-control form-control-sm"
                    placeholder="Search deadlines..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <div className="col-md-6">
                  <select
                    className="form-select form-select-sm"
                    value={filterScope}
                    onChange={(e) => setFilterScope(e.target.value as typeof filterScope)}
                  >
                    <option value="all">All Deadlines ({opportunityDeadlines.length})</option>
                    <option value="saved_applied">Saved & Applied Only</option>
                    <option value="urgent">Urgent (Within 7 Days)</option>
                    <option value="overdue">Overdue</option>
                  </select>
                </div>
              </div>

              {loading ? (
                <LoadingSkeleton count={3} />
              ) : filteredDeadlines.length === 0 ? (
                <EmptyState
                  icon="bi-calendar-x"
                  title="No deadlines match your filter"
                  message="Try switching the filter to All Deadlines."
                />
              ) : (
                <div className="d-flex flex-column gap-2">
                  {filteredDeadlines.map((d) => (
                    <div
                      key={d.id}
                      className="p-3 rounded-3 border d-flex flex-wrap justify-content-between align-items-center gap-2"
                      style={{ borderColor: 'var(--op-border)' }}
                    >
                      <div>
                        <Link to={`/opportunities/${d.id}`} className="fw-semibold text-decoration-none">
                          {d.title}
                        </Link>
                        <div className="small op-text-secondary">
                          {d.organization} · Due: <strong>{d.date}</strong>
                          {d.isApplied && <span className="badge text-bg-success ms-2">Applied</span>}
                          {!d.isApplied && d.isSaved && <span className="badge text-bg-primary ms-2">Saved</span>}
                        </div>
                      </div>
                      <span
                        className={`badge rounded-pill ${
                          d.urgency === 'overdue'
                            ? 'text-bg-danger'
                            : d.urgency === 'urgent'
                              ? 'text-bg-warning'
                              : 'text-bg-light border text-dark'
                        }`}
                      >
                        {d.days < 0 ? `${Math.abs(d.days)} days overdue` : `${d.days} days left`}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="op-card p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <button
                  type="button"
                  className="btn btn-op-secondary btn-sm"
                  onClick={() => setCalendarMonth(new Date(year, month - 1, 1))}
                >
                  <i className="bi bi-chevron-left" />
                </button>
                <h2 className="op-heading fs-5 fw-bold mb-0">
                  {calendarMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                </h2>
                <button
                  type="button"
                  className="btn btn-op-secondary btn-sm"
                  onClick={() => setCalendarMonth(new Date(year, month + 1, 1))}
                >
                  <i className="bi bi-chevron-right" />
                </button>
              </div>

              <div className="table-responsive">
                <table className="table table-bordered small mb-0" style={{ tableLayout: 'fixed' }}>
                  <thead>
                    <tr className="text-center">
                      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                        <th key={d}>{d}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: Math.ceil((firstDayOfWeek + daysInMonth) / 7) }).map((_, weekIdx) => (
                      <tr key={weekIdx}>
                        {Array.from({ length: 7 }).map((__, dayIdx) => {
                          const dayNum = weekIdx * 7 + dayIdx - firstDayOfWeek + 1;
                          if (dayNum < 1 || dayNum > daysInMonth) {
                            return <td key={dayIdx} className="bg-light" style={{ height: '78px' }} />;
                          }
                          const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                          const evs = eventsByDate.get(dateKey) ?? [];
                          return (
                            <td key={dayIdx} className="align-top p-1" style={{ height: '78px' }}>
                              <div className="fw-semibold mb-1">{dayNum}</div>
                              <div className="d-flex flex-column gap-1">
                                {evs.slice(0, 2).map((ev, i) => (
                                  <span
                                    key={i}
                                    title={ev.label}
                                    className={`badge text-truncate d-block text-start ${
                                      ev.kind === 'overdue'
                                        ? 'text-bg-danger'
                                        : ev.kind === 'urgent'
                                          ? 'text-bg-warning'
                                          : ev.kind === 'reminder'
                                            ? 'text-bg-info'
                                            : 'text-bg-primary'
                                    }`}
                                    style={{ fontSize: '0.65rem' }}
                                  >
                                    {ev.label}
                                  </span>
                                ))}
                                {evs.length > 2 && (
                                  <span className="text-muted" style={{ fontSize: '0.65rem' }}>
                                    +{evs.length - 2} more
                                  </span>
                                )}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Custom Reminders CRUD */}
        <div className="col-lg-4">
          <div className="op-card p-4">
            <h2 className="op-heading fs-5 fw-bold mb-3">
              {editingId ? 'Edit Reminder' : 'Create Custom Reminder'}
            </h2>
            {formError && <div className="alert alert-danger small py-2 mb-3">{formError}</div>}
            <form onSubmit={handleSaveReminder} className="d-flex flex-column gap-2 mb-4">
              <div>
                <label className="form-label small fw-semibold">Title *</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="e.g., Upload Bonafide Certificate"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div>
                <label className="form-label small fw-semibold">Date *</label>
                <input
                  type="date"
                  className="form-control form-control-sm"
                  value={remindAt}
                  onChange={(e) => setRemindAt(e.target.value)}
                />
              </div>
              <div>
                <label className="form-label small fw-semibold">Opportunity (Optional)</label>
                <select
                  className="form-select form-select-sm"
                  value={oppId}
                  onChange={(e) => setOppId(e.target.value)}
                >
                  <option value="">None / General</option>
                  {opportunities.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label small fw-semibold">Notes</label>
                <textarea
                  rows={2}
                  className="form-control form-control-sm"
                  placeholder="Optional details..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
              <div className="d-flex gap-2 mt-1">
                <button type="submit" className="btn btn-op-primary btn-sm flex-grow-1">
                  {editingId ? 'Update Reminder' : 'Add Reminder'}
                </button>
                {editingId && (
                  <button type="button" onClick={resetForm} className="btn btn-op-secondary btn-sm">
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <h3 className="small fw-bold text-uppercase op-text-secondary mb-2">
              Your Reminders ({reminders.length})
            </h3>
            {reminders.length === 0 ? (
              <p className="small op-text-secondary mb-0">No custom reminders yet.</p>
            ) : (
              <div className="d-flex flex-column gap-2">
                {reminders.map((r) => (
                  <div
                    key={r.id}
                    className="p-2 px-3 rounded-3 border d-flex justify-content-between align-items-start gap-2"
                    style={{ borderColor: 'var(--op-border)' }}
                  >
                    <div className="small">
                      <div className="fw-semibold">{r.title}</div>
                      <div className="op-text-secondary">{r.remind_at}</div>
                      {r.notes && <div className="op-text-secondary fst-italic">{r.notes}</div>}
                    </div>
                    <div className="d-flex gap-1">
                      <button
                        type="button"
                        onClick={() => startEditReminder(r)}
                        className="btn btn-op-secondary btn-sm py-0 px-2"
                        aria-label="Edit reminder"
                      >
                        <i className="bi bi-pencil" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteReminder(r.id)}
                        className="btn btn-outline-danger btn-sm py-0 px-2"
                        aria-label="Delete reminder"
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
