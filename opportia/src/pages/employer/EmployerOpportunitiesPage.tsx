import React, { useMemo, useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { EmptyState, PageHeader } from '../../components/common/StateBlocks';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  getEmployerStoredOpportunities,
  saveEmployerStoredOpportunities,
  useOpportunities,
} from '../../hooks/useOpportunities';
import { getEmployerProfile } from '../../data/mockWorkspace';
import type { OpportunityRow } from '../../types/opportunity';

export function EmployerOpportunitiesPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { categories, refetch } = useOpportunities({ includeAllForAdmin: true });
  const empProfile = getEmployerProfile();

  const [myOpps, setMyOpps] = useState<OpportunityRow[]>(() =>
    getEmployerStoredOpportunities().filter(
      (o) => !user?.email || o.posted_by?.toLowerCase() === user.email.toLowerCase() || o.company_name === empProfile.company_name
    )
  );

  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [categorySlug, setCategorySlug] = useState('internship');
  const [description, setDescription] = useState('');
  const [benefits, setBenefits] = useState('');
  const [eligibilitySummary, setEligibilitySummary] = useState('');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [requiredDocs, setRequiredDocs] = useState('resume, id_card');
  const [deadline, setDeadline] = useState('');
  const [isRolling, setIsRolling] = useState(false);
  const [location, setLocation] = useState('Bengaluru / Hybrid');
  const [mode, setMode] = useState<'online' | 'onsite' | 'hybrid' | 'remote'>('hybrid');
  const [educationLevels, setEducationLevels] = useState('undergraduate, postgraduate');
  const [officialUrl, setOfficialUrl] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategorySlug('internship');
    setDescription('');
    setBenefits('');
    setEligibilitySummary('');
    setRequiredSkills('');
    setRequiredDocs('resume, id_card');
    setDeadline('');
    setIsRolling(false);
    setLocation('Bengaluru / Hybrid');
    setMode('hybrid');
    setEducationLevels('undergraduate, postgraduate');
    setOfficialUrl('');
    setFormError(null);
    setShowForm(false);
  };

  const startEdit = (opp: OpportunityRow) => {
    setEditingId(opp.id);
    setTitle(opp.title);
    setCategorySlug(opp.category_slug);
    setDescription(opp.description);
    setBenefits(opp.benefits);
    setEligibilitySummary(opp.eligibility_summary);
    setRequiredSkills(opp.required_skills.join(', '));
    setRequiredDocs(opp.required_documents.join(', '));
    setDeadline(opp.deadline || '');
    setIsRolling(opp.is_rolling);
    setLocation(opp.location);
    setMode(opp.mode);
    setEducationLevels(opp.eligible_education_levels.join(', '));
    setOfficialUrl(opp.official_url);
    setFormError(null);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !officialUrl.trim()) {
      setFormError('Title, Description, and Official URL are required.');
      return;
    }
    setFormError(null);
    const now = new Date().toISOString();
    const splitCsv = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);

    const existingAll = getEmployerStoredOpportunities();
    const prev = editingId ? existingAll.find((o) => o.id === editingId) : undefined;
    const id = editingId || `emp-opp-${Date.now()}`;

    const entry: OpportunityRow = {
      id,
      title: title.trim(),
      title_hi: null,
      organization: empProfile.company_name,
      company_name: empProfile.company_name,
      posted_by: user?.email || empProfile.contact_email,
      category_slug: categorySlug,
      description: description.trim(),
      description_hi: null,
      benefits: benefits.trim() || 'Stipend & certificate',
      location: location.trim() || 'Remote',
      mode,
      deadline: isRolling ? null : deadline || null,
      is_rolling: isRolling,
      official_url: officialUrl.trim(),
      source_url: officialUrl.trim(),
      last_verified_at: prev?.last_verified_at ?? now,
      // Employer cannot verify — only Admin can approve/verify
      verification_status: prev?.verification_status === 'verified' ? 'verified' : 'pending_review',
      verified_by: prev?.verified_by ?? null,
      is_published: prev?.is_published ?? false,
      status: prev?.status ?? 'open',
      eligible_education_levels: splitCsv(educationLevels),
      eligible_years: [1, 2, 3, 4],
      min_percentage: null,
      max_income_lpa: null,
      required_skills: splitCsv(requiredSkills),
      required_documents: splitCsv(requiredDocs),
      application_steps: ['Apply on OPPORTIA', 'Employer review & interview'],
      eligibility_summary: eligibilitySummary.trim() || 'Open to eligible candidates',
      created_at: prev?.created_at ?? now,
      updated_at: now,
    };

    const nextAll = editingId
      ? existingAll.map((o) => (o.id === id ? entry : o))
      : [entry, ...existingAll];
    saveEmployerStoredOpportunities(nextAll);
    setMyOpps(nextAll.filter((o) => !user?.email || o.posted_by?.toLowerCase() === user.email.toLowerCase()));
    refetch();
    showToast(
      editingId
        ? 'Opportunity updated!'
        : 'Opportunity posted! Pending admin approval before going live.',
      'success'
    );
    resetForm();
  };

  const handleDelete = (opp: OpportunityRow) => {
    const nextAll = getEmployerStoredOpportunities().filter((o) => o.id !== opp.id);
    saveEmployerStoredOpportunities(nextAll);
    setMyOpps(nextAll.filter((o) => !user?.email || o.posted_by?.toLowerCase() === user.email.toLowerCase()));
    refetch();
    showToast(`Deleted "${opp.title}".`, 'info');
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return myOpps.filter((o) => !q || o.title.toLowerCase().includes(q) || o.location.toLowerCase().includes(q));
  }, [myOpps, search]);

  return (
    <AppLayout mode="employer">
      <PageHeader
        title="Post & Manage Opportunities"
        subtitle="Create listings for students. New listings go live in the student directory after Admin approval."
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
            {showForm ? 'Close Form' : 'Post Opportunity'}
          </button>
        }
      />

      {showForm && (
        <form onSubmit={handleSubmit} className="op-card p-4 mb-4">
          <h2 className="op-heading fs-5 fw-bold mb-3">
            {editingId ? 'Edit Opportunity' : 'Post New Opportunity'}
          </h2>
          {formError && <div className="alert alert-danger small py-2 mb-3">{formError}</div>}
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Title *</label>
              <input className="form-control form-control-sm" value={title} onChange={(e) => setTitle(e.target.value)} required />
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
                <option value="onsite">Offline / Onsite</option>
              </select>
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold">Description *</label>
              <textarea rows={2} className="form-control form-control-sm" value={description} onChange={(e) => setDescription(e.target.value)} required />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Benefits</label>
              <input className="form-control form-control-sm" value={benefits} onChange={(e) => setBenefits(e.target.value)} placeholder="₹20,000/month + PPO" />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Eligibility Summary</label>
              <input className="form-control form-control-sm" value={eligibilitySummary} onChange={(e) => setEligibilitySummary(e.target.value)} />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Required Skills (comma-separated)</label>
              <input className="form-control form-control-sm" value={requiredSkills} onChange={(e) => setRequiredSkills(e.target.value)} />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Required Documents (comma-separated)</label>
              <input className="form-control form-control-sm" value={requiredDocs} onChange={(e) => setRequiredDocs(e.target.value)} />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Education Levels (comma-separated)</label>
              <input className="form-control form-control-sm" value={educationLevels} onChange={(e) => setEducationLevels(e.target.value)} />
            </div>
            <div className="col-md-4">
              <label className="form-label small fw-semibold">Location</label>
              <input className="form-control form-control-sm" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Deadline</label>
              <input type="date" className="form-control form-control-sm" disabled={isRolling} value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </div>
            <div className="col-md-2 d-flex align-items-end">
              <div className="form-check">
                <input id="empRoll" type="checkbox" className="form-check-input" checked={isRolling} onChange={(e) => setIsRolling(e.target.checked)} />
                <label htmlFor="empRoll" className="form-check-label small">Rolling</label>
              </div>
            </div>
            <div className="col-md-3">
              <label className="form-label small fw-semibold">Official URL *</label>
              <input type="url" className="form-control form-control-sm" value={officialUrl} onChange={(e) => setOfficialUrl(e.target.value)} required />
            </div>
          </div>
          <div className="d-flex gap-2 mt-3">
            <button type="submit" className="btn btn-op-primary btn-sm">
              {editingId ? 'Save Changes' : 'Submit for Admin Approval'}
            </button>
            <button type="button" onClick={resetForm} className="btn btn-op-secondary btn-sm">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="op-card p-3 mb-4">
        <input
          type="search"
          className="form-control form-control-sm"
          placeholder="Search your posted opportunities..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="bi-briefcase"
          title="No opportunities posted"
          message="Click Post Opportunity to create your first listing."
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {filtered.map((opp) => (
            <div key={opp.id} className="op-card p-4 d-flex flex-wrap justify-content-between align-items-start gap-3">
              <div>
                <div className="d-flex flex-wrap gap-2 mb-1">
                  <span className="badge text-bg-light border text-uppercase">{opp.category_slug}</span>
                  <span className={`badge ${opp.verification_status === 'verified' ? 'text-bg-success' : 'text-bg-warning'}`}>
                    {opp.verification_status === 'verified' ? 'Approved & Verified by Admin' : 'Pending Admin Approval'}
                  </span>
                </div>
                <h3 className="op-heading fs-5 fw-bold mb-1">{opp.title}</h3>
                <div className="small op-text-secondary">
                  {opp.location} ({opp.mode}) · Deadline: {opp.deadline || (opp.is_rolling ? 'Rolling' : '—')}
                </div>
              </div>
              <div className="d-flex gap-2">
                <button type="button" onClick={() => startEdit(opp)} className="btn btn-op-secondary btn-sm">
                  Edit
                </button>
                <button type="button" onClick={() => handleDelete(opp)} className="btn btn-outline-danger btn-sm">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
