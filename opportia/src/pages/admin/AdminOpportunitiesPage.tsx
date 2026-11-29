import React, { useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader, EmptyState, LoadingSkeleton } from '../../components/common/StateBlocks';
import {
  getAdminStoredOpportunities,
  saveAdminStoredOpportunities,
  useOpportunities,
} from '../../hooks/useOpportunities';
import { useAuth } from '../../context/AuthContext';
import type { OpportunityRow } from '../../types/opportunity';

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
  const { opportunities, categories, loading, refetch } = useOpportunities({
    includeAllForAdmin: true,
  });

  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>(() => readAuditLog());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [categorySlug, setCategorySlug] = useState('scholarship');
  const [description, setDescription] = useState('');
  const [benefits, setBenefits] = useState('');
  const [eligibilitySummary, setEligibilitySummary] = useState('');
  const [officialUrl, setOfficialUrl] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [deadline, setDeadline] = useState('');
  const [isRolling, setIsRolling] = useState(true);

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
    setEligibilitySummary('');
    setOfficialUrl('');
    setSourceUrl('');
    setDeadline('');
    setIsRolling(true);
    setShowForm(false);
  };

  const startEdit = (opp: OpportunityRow) => {
    setEditingId(opp.id);
    setTitle(opp.title);
    setOrganization(opp.organization);
    setCategorySlug(opp.category_slug);
    setDescription(opp.description);
    setBenefits(opp.benefits);
    setEligibilitySummary(opp.eligibility_summary);
    setOfficialUrl(opp.official_url);
    setSourceUrl(opp.source_url);
    setDeadline(opp.deadline ?? '');
    setIsRolling(opp.is_rolling);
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

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();

    if (editingId) {
      const current = opportunities.find((o) => o.id === editingId);
      if (!current) return;
      const updated: OpportunityRow = {
        ...current,
        title: title.trim(),
        organization: organization.trim(),
        category_slug: categorySlug,
        description: description.trim(),
        benefits: benefits.trim(),
        eligibility_summary: eligibilitySummary.trim(),
        official_url: officialUrl.trim(),
        source_url: (sourceUrl || officialUrl).trim(),
        deadline: isRolling || !deadline ? null : deadline,
        is_rolling: isRolling,
        updated_at: now,
      };
      upsertAdminOpportunity(updated);
      appendAuditLog('update_opportunity', updated.id, updated.title);
    } else {
      const newOpp: OpportunityRow = {
        id: `opp-admin-${Date.now()}`,
        title: title.trim(),
        title_hi: null,
        organization: organization.trim(),
        category_slug: categorySlug,
        description: description.trim(),
        description_hi: null,
        benefits: benefits.trim(),
        location: 'All India',
        mode: 'online',
        deadline: isRolling || !deadline ? null : deadline,
        is_rolling: isRolling,
        official_url: officialUrl.trim(),
        source_url: (sourceUrl || officialUrl).trim(),
        last_verified_at: now,
        verification_status: 'pending_review',
        verified_by: null,
        is_published: false,
        eligible_education_levels: [],
        eligible_years: [],
        min_percentage: null,
        max_income_lpa: null,
        required_skills: [],
        required_documents: ['id_card'],
        application_steps: ['Apply on official portal'],
        eligibility_summary: eligibilitySummary.trim(),
        created_at: now,
        updated_at: now,
      };
      upsertAdminOpportunity(newOpp);
      appendAuditLog('create_opportunity', newOpp.id, newOpp.title);
    }
    resetForm();
  };

  const handleVerify = (opp: OpportunityRow) => {
    const now = new Date().toISOString();
    upsertAdminOpportunity({
      ...opp,
      verification_status: 'verified',
      is_published: true,
      last_verified_at: now,
      verified_by: user?.email ?? 'admin@opportia.com',
      updated_at: now,
    });
    appendAuditLog('verify_opportunity', opp.id, opp.title);
  };

  const handleArchive = (opp: OpportunityRow) => {
    const now = new Date().toISOString();
    upsertAdminOpportunity({
      ...opp,
      verification_status: 'expired',
      is_published: false,
      updated_at: now,
    });
    appendAuditLog('archive_opportunity', opp.id, opp.title);
  };

  return (
    <AppLayout mode="admin">
      <PageHeader
        title="Opportunity Management"
        subtitle="Create, edit, verify, and archive opportunities. All changes persist in localStorage."
        action={
          <button
            type="button"
            onClick={() => (showForm ? resetForm() : setShowForm(true))}
            className="btn btn-op-primary btn-sm"
          >
            {showForm ? 'Cancel' : '+ Add Opportunity'}
          </button>
        }
      />

      {showForm && (
        <form onSubmit={handleSave} className="op-card p-4 mb-4 d-flex flex-column gap-3">
          <h2 className="op-heading fs-5 fw-bold mb-0">
            {editingId ? 'Edit Opportunity' : 'New Opportunity'}
          </h2>
          <div className="row g-3">
            <div className="col-sm-6">
              <label className="form-label small fw-semibold">Title *</label>
              <input required value={title} onChange={(e) => setTitle(e.target.value)} className="form-control" />
            </div>
            <div className="col-sm-6">
              <label className="form-label small fw-semibold">Organization *</label>
              <input required value={organization} onChange={(e) => setOrganization(e.target.value)} className="form-control" />
            </div>
            <div className="col-sm-4">
              <label className="form-label small fw-semibold">Category *</label>
              <select value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)} className="form-select">
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="col-sm-4">
              <label className="form-label small fw-semibold">Official URL *</label>
              <input type="url" required value={officialUrl} onChange={(e) => setOfficialUrl(e.target.value)} className="form-control" />
            </div>
            <div className="col-sm-4">
              <label className="form-label small fw-semibold">Source URL *</label>
              <input type="url" required value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} className="form-control" />
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold">Description *</label>
              <textarea required rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="form-control" />
            </div>
            <div className="col-sm-6">
              <label className="form-label small fw-semibold">Benefits *</label>
              <input required value={benefits} onChange={(e) => setBenefits(e.target.value)} className="form-control" />
            </div>
            <div className="col-sm-6">
              <label className="form-label small fw-semibold">Eligibility Summary</label>
              <input value={eligibilitySummary} onChange={(e) => setEligibilitySummary(e.target.value)} className="form-control" />
            </div>
            <div className="col-sm-6">
              <label className="form-label small fw-semibold">Deadline</label>
              <input type="date" disabled={isRolling} value={deadline} onChange={(e) => setDeadline(e.target.value)} className="form-control" />
              <div className="form-check mt-1">
                <input id="admin-rolling" type="checkbox" checked={isRolling} onChange={(e) => setIsRolling(e.target.checked)} className="form-check-input" />
                <label htmlFor="admin-rolling" className="form-check-label small">Rolling / Annual Cycle</label>
              </div>
            </div>
          </div>
          <div>
            <button type="submit" className="btn btn-op-primary btn-sm">
              {editingId ? 'Save Changes' : 'Create Opportunity'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingSkeleton count={3} />
      ) : opportunities.length === 0 ? (
        <EmptyState icon="bi-compass" title="No opportunities found" message="Add your first opportunity above." />
      ) : (
        <div className="op-card overflow-hidden mb-4">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead>
                <tr>
                  <th>Title & Organization</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Last Verified</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {opportunities.map((opp) => (
                  <tr key={opp.id}>
                    <td>
                      <div className="fw-semibold">{opp.title}</div>
                      <div className="op-text-secondary" style={{ fontSize: '12px' }}>{opp.organization}</div>
                    </td>
                    <td className="text-capitalize">{opp.category_slug}</td>
                    <td>
                      <span className={`badge ${opp.verification_status === 'verified' ? 'text-bg-success' : 'text-bg-warning'}`}>
                        {opp.verification_status}
                      </span>
                    </td>
                    <td>{new Date(opp.last_verified_at).toLocaleDateString('en-IN')}</td>
                    <td className="text-end text-nowrap">
                      <button type="button" onClick={() => startEdit(opp)} className="btn btn-op-secondary btn-sm me-1">
                        Edit
                      </button>
                      {opp.verification_status !== 'verified' && (
                        <button type="button" onClick={() => handleVerify(opp)} className="btn btn-op-primary btn-sm me-1">
                          Verify
                        </button>
                      )}
                      {opp.is_published && (
                        <button type="button" onClick={() => handleArchive(opp)} className="btn btn-outline-danger btn-sm">
                          Archive
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Admin Audit Log */}
      <div className="op-card p-4">
        <h2 className="op-section-title mb-3">Admin Audit Log (localStorage)</h2>
        {auditLog.length === 0 ? (
          <p className="small op-text-secondary mb-0">
            No admin actions recorded yet. Create, edit, verify, or archive an opportunity above to see entries here.
          </p>
        ) : (
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0 small">
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Opportunity</th>
                  <th>Admin</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {auditLog.map((entry) => (
                  <tr key={entry.id}>
                    <td className="fw-semibold text-capitalize">{entry.action.replace(/_/g, ' ')}</td>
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
