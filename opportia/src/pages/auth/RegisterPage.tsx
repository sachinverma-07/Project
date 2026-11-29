import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ThemeToggle } from '../../components/common/ThemeToggle';

export function RegisterPage() {
  const { register } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      setError('Please accept the privacy consent checkbox to register.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    const res = register(fullName, email, password);
    if (!res.ok) {
      setError(res.error || 'Registration failed');
      return;
    }
    navigate('/onboarding');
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
            <span className="op-gold-badge mb-3">Free for Every Student</span>
            <h2 className="fw-bold text-white mb-3">Build your student opportunity profile.</h2>
            <p className="text-light opacity-75 small">
              Register in seconds—your profile, skills, and saved opportunities are stored locally in your browser.
            </p>
          </div>
          <div className="small text-light opacity-50">Frontend Demo Mode</div>
        </div>

        <div className="col-lg-7 d-flex flex-column justify-content-center align-items-center p-4 p-sm-5">
          <div className="w-100 d-flex justify-content-between align-items-center mb-4" style={{ maxWidth: '440px' }}>
            <Link to="/" className="text-decoration-none small op-text-secondary d-lg-none">
              ← Back to OPPORTIA
            </Link>
            <div className="ms-auto">
              <ThemeToggle />
            </div>
          </div>

          <div className="op-card p-4 p-sm-5 w-100" style={{ maxWidth: '440px' }}>
            <h1 className="op-heading fs-3 fw-bold mb-1">Create your profile</h1>
            <p className="small op-text-secondary mb-4">Register as a student to start onboarding.</p>

            {error && (
              <div className="alert alert-danger py-2 px-3 small" role="alert">
                <i className="bi bi-exclamation-circle me-2" />
                {error}
              </div>
            )}

            <form onSubmit={handleRegister} className="d-flex flex-column gap-3">
              <div>
                <label className="form-label small fw-semibold">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="form-control"
                  placeholder="Sachin Verma"
                />
              </div>
              <div>
                <label className="form-label small fw-semibold">Email address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-control"
                  placeholder="sachin.verma@college.edu.in"
                />
              </div>
              <div>
                <label className="form-label small fw-semibold">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="form-control"
                  placeholder="Minimum 6 characters"
                />
              </div>
              <div className="form-check">
                <input
                  id="op-register-consent"
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="form-check-input"
                />
                <label htmlFor="op-register-consent" className="form-check-label small op-text-secondary">
                  I agree to store my demo profile locally in my browser.
                </label>
              </div>
              <button type="submit" className="btn btn-op-primary w-100 mt-1">
                Create Account
              </button>
            </form>

            <p className="text-center small op-text-secondary mt-4 mb-0">
              Already registered?{' '}
              <Link to="/login" className="text-decoration-none fw-semibold">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
