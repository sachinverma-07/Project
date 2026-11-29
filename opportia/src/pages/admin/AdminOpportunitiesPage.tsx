import React, { useMemo, useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader, EmptyState, LoadingSkeleton } from '../../components/common/StateBlocks';
import {
  deleteAdminOpportunityById,
  getAdminStoredOpportunities,
  saveAdminStoredOpportunities,
  useOpportunities,
} from '../../hooks/useOpportunities';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { OpportunityRow, VerificationStatus } from '../../types/opportunity';

const AUDIT_LOG_KEY = 'opportia_audit_log';

export interface AuditLogEntry {
  id: string;
  admin_email: string;
  action: string;
  target_id: string;
  title: string;
  timestamp: string;
}

function readAuditLog(): AuditLogEntry[] {
  try {
    const raw = localStorage.getItem(AUDIT_LOG_KEY);
    return raw ? (JSON.parse(raw) as AuditLogEntry[]) : [];
  } catch {
    return [];
  }
}

export function AdminOpportunitiesPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { opportunities, categories, loading, refetch } = useOpportunities({
    includeAllForAdmin: true,
  });

  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>(() => readAuditLog());
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | VerificationStatus>('all');
  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [categorySlug, setCategorySlug] = useState('scholarship');
  const [description, setDescription] = useState('');
  const [benefits, setBenefits] = useState('');
  const [location, setLocation] = useState('All India');
  const [mode, setMode] = useState<'remote' | 'onsite' | 'hybrid' | 'online'>('online');
  const [deadline, setDeadline] = useState('');
  const [isRolling, setIsRolling] = useState(true);
  const [educationLevels, setEducationLevels] = useState('undergraduate, postgraduate');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [requiredDocuments, setRequiredDocuments] = useState('id_card, resume');
  const [eligibilitySummary, setEligibilitySummary] = useState('');
  const [minPercentage, setMinPercentage] = useState('');
  const [maxIncomeLpa, setMaxIncomeLpa] = useState('');
  const [officialUrl, setOfficialUrl] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>('verified');
  const [isPublished, setIsPublished] = useState(true);

  const appendAuditLog = (action: string, targetId: string, oppTitle: string) => {
    const entry: AuditLogEntry = {
      id: `audit-${Date.now()}`,
      admin_email: user?.email ?? 'admin@opportia.com',
      action,
      target_id: targetId,
      title: oppTitle,
      timestamp: new Date().toISOString(),
    };
    const next = [entry, ...readAuditLog()];
    localStorage.setItem(AUDIT_LOG_KEY, JSON.stringify(next));
    setAuditLog(next);
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setOrganization('');
    setCategorySlug(categories[0]?.slug || 'scholarship');
    setDescription('');
    setBenefits('');
    setLocation('All India');
    setMode('online');
    setDeadline('');
    setIsRolling(true);
    setEducationLevels('undergraduate, postgraduate');
    setRequiredSkills('');
    setRequiredDocuments('id_card, resume');
    setEligibilitySummary('');
    setMinPercentage('');
    setMaxIncomeLpa('');
    setOfficialUrl('');
    setSourceUrl('');
    setVerificationStatus('verified');
    setIsPublished(true);
    setFormError(null);
    setShowForm(false);
  };

  const startEdit = (opp: OpportunityRow) => {
    setEditingId(opp.id);
    setTitle(opp.title);
    setOrganization(opp.organization);
    setCategorySlug(opp.category_slug);
    setDescription(opp.description);
    setBenefits(opp.benefits);
    setLocation(opp.location);
    setMode(opp.mode);
    setDeadline(opp.deadline ?? '');
    setIsRolling(opp.is_rolling);
    setEducationLevels(opp.eligible_education_levels.join(', '));
    setRequiredSkills(opp.required_skills.join(', '));
    setRequiredDocuments(opp.required_documents.join(', '));
    setEligibilitySummary(opp.eligibility_summary);
    setMinPercentage(opp.min_percentage != null ? String(opp.min_percentage) : '');
    setMaxIncomeLpa(opp.max_income_lpa != null ? String(opp.max_income_lpa) : '');
    setOfficialUrl(opp.official_url);
    setSourceUrl(opp.source_url);
    setVerificationStatus(opp.verification_status);
    setIsPublished(opp.is_published);
    setFormError(null);
    setShowForm(true);
  };

  const upsertAdminOpportunity = (updated: OpportunityRow) => {
    const existing = getAdminStoredOpportunities();
    const idx = existing.findIndex((item) => item.id === updated.id);
    if (idx >= 0) existing[idx] = updated;
    else existing.unshift(updated);
    saveAdminStoredOpportunities(existing);
    refetch();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !organization.trim() || !officialUrl.trim()) {
      setFormError('Title, Organization, and Official URL are required.');
      return;
    }
    setFormError(null);
    const now = new Date().toISOString();
    const existingOpp = editingId ? opportunities.find((o) => o.id === editingId) : undefined;
    const id = editingId || `opp-admin-${Date.now()}`;

    const splitCsv = (val: string) =>
      val
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

    const updated: OpportunityRow = {
      id,
      title: title.trim(),
      title_hi: existingOpp?.title_hi ?? null,
      organization: organization.trim(),
      category_slug: categorySlug,
      description: description.trim() || 'Official student opportunity.',
      description_hi: existingOpp?.description_hi ?? null,
      benefits: benefits.trim() || 'See official website for benefits.',
      location: location.trim() || 'All India',
      mode,
      deadline: isRolling ? null : deadline || null,
      is_rolling: isRolling,
      official_url: officialUrl.trim(),
      source_url: sourceUrl.trim() || officialUrl.trim(),
      last_verified_at: verificationStatus === 'verified' ? now : existingOpp?.last_verified_at ?? now,
      verification_status: verificationStatus,
      verified_by: verificationStatus === 'verified' ? user?.email ?? 'admin' : null,
      is_published: isPublished,
      eligible_education_levels: splitCsv(educationLevels),
      eligible_years: existingOpp?.eligible_years ?? [1, 2, 3, 4],
      min_percentage: minPercentage.trim() !== '' ? Number(minPercentage) : null,
      max_income_lpa: maxIncomeLpa.trim() !== '' ? Number(maxIncomeLpa) : null,
      required_skills: splitCsv(requiredSkills),
      required_documents: splitCsv(requiredDocuments),
      application_steps: existingOpp?.application_steps ?? ['Visit official portal and apply'],
      eligibility_summary: eligibilitySummary.trim() || 'Check official criteria.',
      created_at: existingOpp?.created_at ?? now,
      updated_at: now,
    };

    upsertAdminOpportunity(updated);
    appendAuditLog(editingId ? 'update_opportunity' : 'create_opportunity', id, updated.title);
    showToast(editingId ? 'Opportunity updated!' : 'Opportunity created!', 'success');
    resetForm();
  };

  const handleQuickAction = (
    opp: OpportunityRow,
    action: 'verify' | 'publish' | 'unpublish' | 'archive'
  ) => {
    const now = new Date().toISOString();
    const updated: OpportunityRow = {
      ...opp,
      verification_status:
        action === 'verify' ? 'verified' : action === 'archive' ? 'expired' : opp.verification_status,
      is_published:
        action === 'publish' || action === 'verify'
          ? true
          : action === 'unpublish' || action === 'archive'
            ? false
            : opp.is_published,
      last_verified_at: action === 'verify' ? now : opp.last_verified_at,
      verified_by: action === 'verify' ? user?.email ?? 'admin' : opp.verified_by,
      updated_at: now,
    };
    upsertAdminOpportunity(updated);
    appendAuditLog(`${action}_opportunity`, opp.id, opp.title);
    showToast(`Opportunity ${action} action completed.`, 'success');
  };

  const handleDelete = (opp: OpportunityRow) => {
    deleteAdminOpportunityById(opp.id);
    refetch();
    appendAuditLog('delete_opportunity', opp.id, opp.title);
    showToast(`Deleted "${opp.title}".`, 'info');
  };

  const filteredOpps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return opportunities.filter((o) => {
      const matchesQ =
        !q || o.title.toLowerCase().includes(q) || o.organization.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || o.verification_status === statusFilter;
      return matchesQ && matchesStatus;
    });
  }, [opportunities, search, statusFilter]);

  return (
    <AppLayout mode="admin">
      <PageHeader
        title="Opportunity Management"
        subtitle="Create, edit all fields, verify, publish, archive, and delete opportunities."
        action={
          <button
            type="button"
            onClick={() => {
              if (showForm) resetForm();
              else setShowForm(true);
            }}
            className="btn btn-op-primary btn-sm"
          >
            <i className={`bi ${showForm ? 'bi-x-lg' : 'bi-plus-lg'} me-1`} />
            {showForm ? 'Close Form' : 'New Opportunity'}
          </button>
        }
      />

      {showForm && (
        <form onSubmit={handleSubmit} className="op-card p-4 mb-4">
          <h2 className="op-heading fs-5 fw-bold mb-3">
            {editingId ? 'Edit Opportunity (All Fields)' : 'Create New Opportunity'}
          </h2>
          {formError && <div className="alert alert-danger small py-2 mb-3">{formError}</div>}
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Title *</label>
              <input className="form-control form-control-sm" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Organization *</label>
              <input className="form-control form-control-sm" value={organization} onChange={(e) => setOrganization(e.target.value)} required />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Category</label>
              <select className="form-select form-select-sm" value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)}>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Mode</label>
              <select className="form-select form-select-sm" value={mode} onChange={(e) => setMode(e.target.value as typeof mode)}>
                <option value="online">Online</option>
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
                <option value="onsite">Onsite</option>
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Location</label>
              <input className="form-control form-control-sm" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Verification Status</label>
              <select
                className="form-select form-select-sm"
                value={verificationStatus}
                onChange={(e) => setVerificationStatus(e.target.value as VerificationStatus)}
              >
                <option value="verified">Verified</option>
                <option value="pending_review">Pending Review</option>
                <option value="draft">Draft</option>
                <option value="expired">Archived / Expired</option>
              </select>
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold">Description</label>
              <textarea rows={2} className="form-control form-control-sm" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Benefits / Stipend</label>
              <input className="form-control form-control-sm" value={benefits} onChange={(e) => setBenefits(e.target.value)} />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Eligibility Summary</label>
              <input className="form-control form-control-sm" value={eligibilitySummary} onChange={(e) => setEligibilitySummary(e.target.value)} />
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-semibold">Education Levels (comma-separated)</label>
              <input className="form-control form-control-sm" value={educationLevels} onChange={(e) => setEducationLevels(e.target.value)} />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Required Skills (comma-separated)</label>
              <input className="form-control form-control-sm" value={requiredSkills} onChange={(e) => setRequiredSkills(e.target.value)} />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Required Documents (comma-separated)</label>
              <input className="form-control form-control-sm" value={requiredDocuments} onChange={(e) => setRequiredDocuments(e.target.value)} />
            </div>

            <div className="col-md-3">
              <label className="form-label small fw-semibold">Min Percentage (%)</label>
              <input type="number" className="form-control form-control-sm" value={minPercentage} onChange={(e) => setMinPercentage(e.target.value)} />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Max Income (LPA)</label>
              <input type="number" step="0.1" className="form-control form-control-sm" value={maxIncomeLpa} onChange={(e) => setMaxIncomeLpa(e.target.value)} />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Deadline</label>
              <input type="date" className="form-control form-control-sm" disabled={isRolling} value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </div>
            <div className="col-md-3 d-flex align-items-end gap-3">
              <div className="form-check">
                <input id="isRollingChk" type="checkbox" className="form-check-input" checked={isRolling} onChange={(e) => setIsRolling(e.target.checked)} />
                <label htmlFor="isRollingChk" className="form-check-label small">Rolling</label>
              </div>
              <div className="form-check">
                <input id="isPublishedChk" type="checkbox" className="form-check-input" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
                <label htmlFor="isPublishedChk" className="form-check-label small">Published</label>
              </div>
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Official URL *</label>
              <input type="url" className="form-control form-control-sm" value={officialUrl} onChange={(e) => setOfficialUrl(e.target.value)} required />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Source URL</label>
              <input type="url" className="form-control form-control-sm" value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} />
            </div>
          </div>

          <div className="d-flex gap-2 mt-4">
            <button type="submit" className="btn btn-op-primary btn-sm">
              {editingId ? 'Save Changes' : 'Create Opportunity'}
            </button>
            <button type="button" onClick={resetForm} className="btn btn-op-secondary btn-sm">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter */}
      <div className="op-card p-3 mb-4">
        <div className="row g-2">
          <div className="col-md-7">
            <input
              type="search"
              className="form-control form-control-sm"
              placeholder="Search opportunities..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-md-5">
            <select
              className="form-select form-select-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | VerificationStatus)}
            >
              <option value="all">All Statuses ({opportunities.length})</option>
              <option value="verified">Verified</option>
              <option value="pending_review">Pending Review</option>
              <option value="draft">Draft</option>
              <option value="expired">Archived / Expired</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton count={3} />
      ) : filteredOpps.length === 0 ? (
        <EmptyState icon="bi-compass" title="No opportunities found" message="Try clearing filters or create a new listing." />
      ) : (
        <div className="op-card p-3 mb-4">
          <div className="table-responsive">
            <table className="table table-hover align-middle small mb-0">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Published</th>
                  <th>Deadline</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOpps.map((opp) => (
                  <tr key={opp.id}>
                    <td>
                      <div className="fw-semibold">{opp.title}</div>
                      <div className="op-text-secondary">{opp.organization}</div>
                    </td>
                    <td className="text-capitalize">{opp.category_slug}</td>
                    <td>
                      <span
                        className={`badge ${
                          opp.verification_status === 'verified'
                            ? 'text-bg-success'
                            : opp.verification_status === 'pending_review'
                              ? 'text-bg-warning'
                              : 'text-bg-secondary'
                        }`}
                      >
                        {opp.verification_status}
                      </span>
                    </td>
                    <td>{opp.is_published ? 'Yes' : 'No'}</td>
                    <td>{opp.deadline || (opp.is_rolling ? 'Rolling' : '—')}</td>
                    <td className="text-end">
                      <div className="d-inline-flex flex-wrap gap-1 justify-content-end">
                        <button type="button" onClick={() => startEdit(opp)} className="btn btn-op-secondary btn-sm py-0 px-2">
                          Edit
                        </button>
                        <button type="button" onClick={() => handleQuickAction(opp, 'verify')} className="btn btn-outline-success btn-sm py-0 px-2">
                          Verify
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickAction(opp, opp.is_published ? 'unpublish' : 'publish')}
                          className="btn btn-outline-primary btn-sm py-0 px-2"
                        >
                          {opp.is_published ? 'Unpublish' : 'Publish'}
                        </button>
                        <button type="button" onClick={() => handleQuickAction(opp, 'archive')} className="btn btn-outline-warning btn-sm py-0 px-2">
                          Archive
                        </button>
                        <button type="button" onClick={() => handleDelete(opp)} className="btn btn-outline-danger btn-sm py-0 px-2">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Audit Log */}
      <div className="op-card p-4">
        <h2 className="op-heading fs-5 fw-bold mb-3">
          <i className="bi bi-journal-text me-2" />
          Admin Audit Log ({auditLog.length})
        </h2>
        {auditLog.length === 0 ? (
          <p className="small op-text-secondary mb-0">No admin actions recorded yet.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-sm small mb-0">
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Opportunity</th>
                  <th>Admin</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {auditLog.slice(0, 20).map((entry) => (
                  <tr key={entry.id}>
                    <td><span className="badge text-bg-light border text-dark">{entry.action}</span></td>
                    <td>{entry.title}</td>
                    <td>{entry.admin_email}</td>
                    <td>{new Date(entry.timestamp).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
