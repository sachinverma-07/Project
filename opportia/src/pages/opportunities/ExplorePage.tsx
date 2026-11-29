import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader, EmptyState, ErrorState, LoadingSkeleton } from '../../components/common/StateBlocks';
import { OpportunityCard } from '../../components/opportunities/OpportunityCard';
import { useOpportunities } from '../../hooks/useOpportunities';
import { useAuth } from '../../context/AuthContext';
import { evaluateOpportunityEligibility } from '../../lib/eligibility';

const SAVED_KEY = 'opportia_saved';

function readSavedIds(): Set<string> {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

export function ExplorePage() {
  const { user, studentProfile, skills } = useAuth();
  const navigate = useNavigate();
  const { opportunities, categories, requirementsByOpp, loading, error, refetch } = useOpportunities();

  const [savedIds, setSavedIds] = useState<Set<string>>(() => readSavedIds());
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [educationLevel, setEducationLevel] = useState('all');
  const [mode, setMode] = useState('all');
  const [deadlineFilter, setDeadlineFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'deadline' | 'title'>('newest');

  useEffect(() => {
    setSavedIds(readSavedIds());
  }, [user]);

  const handleToggleSave = (oppId: string) => {
    if (!user) {
      navigate('/login');
      return;
    }
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(oppId)) next.delete(oppId);
      else next.add(oppId);
      localStorage.setItem(SAVED_KEY, JSON.stringify(Array.from(next)));
      return next;
    });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = opportunities.filter((opp) => {
      if (category !== 'all' && opp.category_slug !== category) return false;
      if (mode !== 'all' && opp.mode !== mode) return false;
      if (
        educationLevel !== 'all' &&
        opp.eligible_education_levels.length > 0 &&
        !opp.eligible_education_levels.includes(educationLevel)
      ) {
        return false;
      }
      if (deadlineFilter === 'rolling' && !opp.is_rolling) return false;
      if (deadlineFilter === 'fixed' && !opp.deadline) return false;
      if (!q) return true;
      return (
        opp.title.toLowerCase().includes(q) ||
        opp.organization.toLowerCase().includes(q) ||
        opp.description.toLowerCase().includes(q) ||
        opp.benefits.toLowerCase().includes(q) ||
        opp.required_skills.some((s) => s.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'deadline') {
        if (a.deadline && b.deadline) return a.deadline.localeCompare(b.deadline);
        if (a.deadline) return -1;
        if (b.deadline) return 1;
        return 0;
      }
      return b.last_verified_at.localeCompare(a.last_verified_at);
    });
  }, [opportunities, search, category, educationLevel, mode, deadlineFilter, sortBy]);

  return (
    <AppLayout>
      <PageHeader
        title="Explore Opportunities"
        subtitle={`Showing ${filtered.length} verified opportunities with official source links.`}
      />

      {/* Category Chips */}
      <div className="d-flex flex-wrap gap-2 mb-3">
        <button
          type="button"
          onClick={() => setCategory('all')}
          className={`btn btn-sm ${category === 'all' ? 'btn-op-primary' : 'btn-op-secondary'}`}
        >
          All Categories
        </button>
        {categories.map((c) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => setCategory(c.slug)}
            className={`btn btn-sm ${category === c.slug ? 'btn-op-primary' : 'btn-op-secondary'}`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Search, Filters & Sort */}
      <div className="op-card p-3 mb-4">
        <div className="row g-2">
          <div className="col-md-4">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, org, skills, stipend..."
              className="form-control form-control-sm"
            />
          </div>
          <div className="col-6 col-md-2">
            <select
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value)}
              className="form-select form-select-sm"
              aria-label="Education level filter"
            >
              <option value="all">All Levels</option>
              <option value="school">School</option>
              <option value="diploma">Diploma</option>
              <option value="undergraduate">Undergraduate</option>
              <option value="postgraduate">Postgraduate</option>
              <option value="phd">PhD</option>
            </select>
          </div>
          <div className="col-6 col-md-2">
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="form-select form-select-sm"
              aria-label="Location mode filter"
            >
              <option value="all">All Modes</option>
              <option value="online">Online</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">Onsite</option>
            </select>
          </div>
          <div className="col-6 col-md-2">
            <select
              value={deadlineFilter}
              onChange={(e) => setDeadlineFilter(e.target.value)}
              className="form-select form-select-sm"
              aria-label="Deadline filter"
            >
              <option value="all">All Deadlines</option>
              <option value="rolling">Rolling / Annual</option>
              <option value="fixed">Fixed Date</option>
            </select>
          </div>
          <div className="col-6 col-md-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'deadline' | 'title')}
              className="form-select form-select-sm"
              aria-label="Sort opportunities"
            >
              <option value="newest">Newest Verified</option>
              <option value="deadline">Deadline Soonest</option>
              <option value="title">Title A–Z</option>
            </select>
          </div>
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={refetch} />}

      {loading ? (
        <LoadingSkeleton count={3} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="bi-funnel"
          title="No opportunities match your filters"
          message="No opportunities match your filters. Try removing a filter."
          action={
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('all');
                setEducationLevel('all');
                setMode('all');
                setDeadlineFilter('all');
              }}
              className="btn btn-op-primary btn-sm"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="row g-4">
          {filtered.map((opp) => (
            <div key={opp.id} className="col-md-6 col-lg-4">
              <OpportunityCard
                opportunity={opp}
                evaluation={
                  user
                    ? evaluateOpportunityEligibility(
                        studentProfile,
                        skills,
                        opp,
                        requirementsByOpp[opp.id] ?? []
                      )
                    : undefined
                }
                isSaved={savedIds.has(opp.id)}
                onToggleSave={handleToggleSave}
              />
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
