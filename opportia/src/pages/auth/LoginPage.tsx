import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ThemeToggle } from '../../components/common/ThemeToggle';

export function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = login(email, password);
    if (!res.ok) {
      setError(res.error || 'Invalid credentials');
      return;
    }
    navigate(res.role === 'admin' ? '/admin/opportunities' : '/dashboard');
  };

  const fillDemo = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
  };

  return (
    <div className="min-vh-100 d-flex flex-column">
      <div className="row g-0 flex-grow-1">
        <div
          className="col-lg-5 d-none d-lg-flex flex-column justify-content-between p-5 text-white"
          style={{ backgroundColor: '#0B1F3A' }}
        >
          <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none text-white">
            <i className="bi bi-compass fs-4" />
            <span className="fw-bold fs-5">OPPORTIA</span>
          </Link>
          <div>
            <span className="op-gold-badge mb-3">Unlock Your Opportunities.</span>
            <h2 className="fw-bold text-white mb-3">Welcome back to your opportunity companion.</h2>
            <p className="text-light opacity-75 small">
              Use the Student or Admin demo credentials to explore eligibility checks, saved opportunities, and admin verification.
            </p>
          </div>
          <div className="small text-light opacity-50">OPPORTIA · Frontend Demo Mode</div>
        </div>

        <div className="col-lg-7 d-flex flex-column justify-content-center align-items-center p-4 p-sm-5">
          <div className="w-100 d-flex justify-content-between align-items-center mb-4" style={{ maxWidth: '420px' }}>
            <Link to="/" className="text-decoration-none small op-text-secondary d-lg-none">
              ← Back to OPPORTIA
            </Link>
            <div className="ms-auto">
              <ThemeToggle />
            </div>
          </div>

          <div className="op-card p-4 p-sm-5 w-100" style={{ maxWidth: '420px' }}>
            <h1 className="op-heading fs-3 fw-bold mb-1">Sign in</h1>
            <p className="small op-text-secondary mb-3">Enter your credentials or click a demo account below.</p>

            <div className="p-2 px-3 rounded-3 mb-3 small" style={{ backgroundColor: 'var(--op-primary-soft)' }}>
              <div className="fw-semibold mb-1">Demo Accounts:</div>
              <div className="d-flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo('sachinverma3374@gmail.com', 'user@123')}
                  className="btn btn-op-secondary btn-sm"
                >
                  Fill Student Demo
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('admin@opportia.com', 'admin@123')}
                  className="btn btn-op-secondary btn-sm"
                >
                  Fill Admin Demo
                </button>
              </div>
            </div>

            {error && (
              <div className="alert alert-danger py-2 px-3 small" role="alert">
                <i className="bi bi-exclamation-circle me-2" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
              <div>
                <label className="form-label small fw-semibold">Email address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-control"
                  placeholder="sachinverma3374@gmail.com"
                />
              </div>
              <div>
                <label className="form-label small fw-semibold">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-control"
                  placeholder="••••••••"
                />
              </div>
              <button type="submit" className="btn btn-op-primary w-100 mt-1">
                Log In
              </button>
            </form>

            <div className="d-flex justify-content-between align-items-center mt-4 small">
              <Link to="/forgot-password" className="text-decoration-none">
                Forgot password?
              </Link>
              <Link to="/register" className="text-decoration-none fw-semibold">
                Create account →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
