import { Link } from 'react-router-dom';
import { ThemeToggle } from '../components/common/ThemeToggle';

export function LandingPage() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <header className="op-topbar sticky-top">
        <div className="container-xl h-100 d-flex align-items-center justify-content-between">
          <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none">
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-3"
              style={{ width: '34px', height: '34px', backgroundColor: '#0B1F3A', color: '#FFFFFF' }}
            >
              <i className="bi bi-compass" />
            </span>
            <span className="op-heading fw-bold fs-5">OPPORTIA</span>
          </Link>

          <div className="d-flex align-items-center gap-2">
            <ThemeToggle />
            <Link to="/login" className="btn btn-op-secondary btn-sm">
              Log in
            </Link>
            <Link to="/register" className="btn btn-op-primary btn-sm">
              Create your profile
            </Link>
          </div>
        </div>
      </header>

      <section className="py-5" style={{ backgroundColor: '#0B1F3A', color: '#F8FAFC' }}>
        <div className="container-xl py-lg-4">
          <div className="row align-items-center g-4">
            <div className="col-lg-7">
              <span className="op-gold-badge mb-3">
                <i className="bi bi-patch-check" />
                OPPORTIA · Unlock Your Opportunities.
              </span>
              <h1 className="display-5 fw-bold text-white mb-3" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Find opportunities you can actually pursue.
              </h1>
              <p className="lead text-light opacity-75 mb-4">
                OPPORTIA matches verified scholarships, internships, and fellowships to your profile, explains eligibility in simple language, and tells you what to do next.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Link to="/register" className="btn btn-op-primary btn-lg">
                  Create your profile
                </Link>
                <Link to="/explore" className="btn btn-outline-light btn-lg">
                  Explore opportunities
                </Link>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="op-card p-4" style={{ color: 'var(--op-text)' }}>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="small fw-semibold op-text-secondary">INSTANT DEMO READY</span>
                  <span className="op-gold-badge">12 Verified Listings</span>
                </div>
                <h2 className="op-heading fs-5 fw-bold mb-1">Deterministic Eligibility Engine</h2>
                <p className="small op-text-secondary mb-3">
                  Explore 12 curated scholarships, internships, fellowships, grants, and competitions—or log in with demo credentials.
                </p>
                <Link to="/dashboard" className="btn btn-op-primary btn-sm w-100">
                  Open Student Dashboard <i className="bi bi-arrow-right ms-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="mt-auto py-4 border-top" style={{ borderColor: 'var(--op-border)' }}>
        <div className="container-xl d-flex flex-column flex-sm-row justify-content-between gap-2 small op-text-secondary">
          <span>OPPORTIA — Unlock Your Opportunities.</span>
          <span>Frontend Demo Mode · Zero Setup Required</span>
        </div>
      </footer>
    </div>
  );
}
