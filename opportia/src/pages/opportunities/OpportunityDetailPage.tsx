import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { EmptyState, LoadingSkeleton } from '../../components/common/StateBlocks';
import { useOpportunities } from '../../hooks/useOpportunities';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  applyToOpportunity,
  getApplications,
  getEmployerProfile,
  getReports,
  recordViewedOpportunity,
  saveApplications,
  saveReports,
  type ApplicationStatus,
} from '../../data/mockWorkspace';

const SAVED_KEY = 'opportia_saved';

function readSavedSet(): Set<string> {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

export function OpportunityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { opportunities, loading } = useOpportunities({ includeAllForAdmin: true });

  const opportunity = opportunities.find((o) => o.id === id) ?? null;
  const employerProfile = getEmployerProfile();

  useEffect(() => {
    if (id && opportunity) {
      recordViewedOpportunity(id);
    }
  }, [id, opportunity]);
  const [isSaved, setIsSaved] = useState(() => (id ? readSavedSet().has(id) : false));
  const [trackedStatus, setTrackedStatus] = useState<ApplicationStatus | null>(() => {
    if (!id) return null;
    return getApplications().find((a) => a.opportunity_id === id)?.status ?? null;
  });
  const [trackMsg, setTrackMsg] = useState<string | null>(null);

  const handleApply = () => {
    if (!user || !opportunity) {
      navigate('/login');
      return;
    }
    const res = applyToOpportunity({
      id: opportunity.id,
      title: opportunity.title,
      organization: opportunity.organization,
    });
    if (res.created) {
      setTrackedStatus('applied');
      setTrackMsg('Application saved to Application History.');
      showToast(`Applied to ${opportunity.title}!`, 'success');
    }
  };

  const handleTrack = (status: ApplicationStatus) => {
    if (!user || !opportunity) {
      navigate('/login');
      return;
    }
    const existing = getApplications();
    const idx = existing.findIndex((a) => a.opportunity_id === opportunity.id);
    const now = new Date().toISOString();
    if (idx >= 0) {
      existing[idx] = { ...existing[idx], status, updated_at: now };
    } else {
      existing.unshift({
        id: `app-${Date.now()}`,
        opportunity_id: opportunity.id,
        opportunity_title: opportunity.title,
        organization: opportunity.organization,
        applied_at: now,
        status,
        notes: 'Tracked from Opportunity Details',
        updated_at: now,
      });
    }
    saveApplications(existing);
    setTrackedStatus(status);
    setTrackMsg(`Status updated to "${status.replace('_', ' ')}".`);
    showToast(`Application status updated to ${status.replace('_', ' ')}.`, 'success');
  };

  const handleReportIssue = () => {
    if (!opportunity) return;
    const reports = getReports();
    reports.unshift({
      id: `rep-${Date.now()}`,
      opportunity_id: opportunity.id,
      opportunity_title: opportunity.title,
      reason: 'Student flagged link/deadline for admin review',
      status: 'open',
      created_at: new Date().toISOString(),
    });
    saveReports(reports);
    setTrackMsg('Flagged for Admin Review.');
  };

  const handleToggleSave = () => {
    if (!user || !opportunity) {
      navigate('/login');
      return;
    }
    const set = readSavedSet();
    if (set.has(opportunity.id)) {
      set.delete(opportunity.id);
      setIsSaved(false);
    } else {
      set.add(opportunity.id);
      setIsSaved(true);
    }
    localStorage.setItem(SAVED_KEY, JSON.stringify(Array.from(set)));
  };

  return (
    <AppLayout>
      <Link to="/explore" className="text-decoration-none small op-text-secondary d-inline-block mb-3">
        ← Back to Explore Opportunities
      </Link>

      {loading ? (
        <LoadingSkeleton count={2} />
      ) : !opportunity ? (
        <EmptyState
          icon="bi-search"
          title="Opportunity not found"
          message="This opportunity may be unpublished or removed."
          action={<Link to="/explore" className="btn btn-op-primary btn-sm">Browse Directory</Link>}
        />
      ) : (
        <div className="d-flex flex-column gap-4">
          <div className="op-card p-4 p-sm-5">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
              <div className="d-flex flex-wrap gap-2">
                <span className="badge rounded-pill text-bg-light border text-uppercase">
                  {opportunity.category_slug.replace('-', ' ')}
                </span>
                {opportunity.company_name && (
                  <span className="badge rounded-pill text-bg-info">
                    Posted by {opportunity.company_name}
                  </span>
                )}
                {opportunity.verification_status === 'verified' && (
                  <span className="op-gold-badge">
                    <i className="bi bi-patch-check-fill" />
                    Verified · {new Date(opportunity.last_verified_at).toLocaleDateString('en-IN')}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleToggleSave}
                className={`btn btn-sm ${isSaved ? 'btn-op-primary' : 'btn-op-secondary'}`}
              >
                <i className={`bi ${isSaved ? 'bi-bookmark-fill' : 'bi-bookmark'} me-1`} />
                {isSaved ? 'Saved' : 'Save Opportunity'}
              </button>
            </div>

            <h1 className="op-page-title mb-1">{opportunity.title}</h1>
            <p className="small op-text-secondary mb-3">{opportunity.organization}</p>
            <p className="mb-4">{opportunity.description}</p>

            <div className="row g-3 p-3 rounded-3 mb-4" style={{ backgroundColor: 'var(--op-primary-soft)' }}>
              <div className="col-md-4">
                <div className="small op-text-secondary">Benefits / Stipend</div>
                <div className="fw-semibold small mt-1">{opportunity.benefits}</div>
              </div>
              <div className="col-md-4">
                <div className="small op-text-secondary">Deadline</div>
                <div className="fw-semibold small mt-1">
                  {opportunity.deadline ? opportunity.deadline : 'Rolling / Annual Cycle'}
                </div>
              </div>
              <div className="col-md-4">
                <div className="small op-text-secondary">Location & Mode</div>
                <div className="fw-semibold small mt-1 text-capitalize">
                  {opportunity.location} ({opportunity.mode})
                </div>
              </div>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                disabled={Boolean(trackedStatus)}
                onClick={handleApply}
                className={`btn ${trackedStatus ? 'btn-success disabled' : 'btn-op-primary'}`}
              >
                <i className={`bi ${trackedStatus ? 'bi-check2-circle' : 'bi-send'} me-1`} />
                {trackedStatus ? 'Applied' : 'Apply Now'}
              </button>
              <a
                href={opportunity.official_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-op-secondary"
              >
                Official Website <i className="bi bi-box-arrow-up-right ms-1" />
              </a>
              <a
                href={opportunity.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-op-secondary"
              >
                Official Source <i className="bi bi-link-45deg ms-1" />
              </a>
              <Link to="/eligibility" className="btn btn-op-secondary">
                Check My Eligibility
              </Link>
              <button type="button" onClick={handleReportIssue} className="btn btn-op-secondary">
                <i className="bi bi-flag me-1" />
                Report Issue
              </button>
            </div>

            <div className="d-flex flex-wrap align-items-center gap-2 mt-3 pt-3 border-top" style={{ borderColor: 'var(--op-border)' }}>
              <span className="small fw-semibold op-text-secondary me-1">Application Status:</span>
              {(['applied', 'under_review', 'shortlisted', 'selected', 'rejected'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleTrack(st)}
                  className={`btn btn-sm text-capitalize ${trackedStatus === st ? 'btn-op-primary' : 'btn-op-secondary'}`}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
              {trackMsg && <span className="small text-success ms-2">{trackMsg}</span>}
            </div>

            <div className="alert alert-warning mt-4 mb-0 py-2 px-3 small">
              <i className="bi bi-exclamation-triangle me-2" />
              Always verify on the official website before applying.
            </div>
          </div>

          {opportunity.posted_by && (
            <div className="op-card p-4">
              <h2 className="op-heading fs-5 fw-bold mb-2">About the Organization</h2>
              <div className="fw-semibold">{employerProfile.company_name}</div>
              <div className="small op-text-secondary mb-2">
                {employerProfile.industry} · {employerProfile.location}
              </div>
              <p className="small mb-2">{employerProfile.description}</p>
              <div className="small">
                Contact: <a href={`mailto:${employerProfile.contact_email}`}>{employerProfile.contact_email}</a>
              </div>
            </div>
          )}

          <div className="row g-4">
            <div className="col-md-6">
              <div className="op-card p-4 h-100">
                <h2 className="op-heading fs-5 fw-bold mb-2">Eligibility Summary</h2>
                <p className="small op-text-secondary mb-3">
                  {opportunity.eligibility_summary || 'See official portal for complete rules.'}
                </p>
                <h3 className="small fw-bold text-uppercase op-text-secondary mb-2">Required Skills</h3>
                {opportunity.required_skills.length === 0 ? (
                  <p className="small op-text-secondary mb-0">No specific technical skills listed.</p>
                ) : (
                  <div className="d-flex flex-wrap gap-2">
                    {opportunity.required_skills.map((skill) => (
                      <span key={skill} className="badge text-bg-light border">{skill}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="col-md-6">
              <div className="op-card p-4 h-100">
                <h2 className="op-heading fs-5 fw-bold mb-2">Required Documents</h2>
                {opportunity.required_documents.length === 0 ? (
                  <p className="small op-text-secondary mb-0">Check official portal for document list.</p>
                ) : (
                  <ul className="small ps-3 mb-0 d-flex flex-column gap-1">
                    {opportunity.required_documents.map((doc) => (
                      <li key={doc} className="text-capitalize">{doc.replace(/_/g, ' ')}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
