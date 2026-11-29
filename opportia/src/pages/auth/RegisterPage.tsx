import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ThemeToggle } from '../../components/common/ThemeToggle';

interface FieldErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  consent?: string;
}

export function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'student' | 'employer'>('student');
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (!fullName.trim()) next.fullName = 'Full name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!/^\d{10}$/.test(phone.replace(/\D/g, ''))) {
      next.phone = 'Enter a valid 10-digit phone number.';
    }
    if (password.length < 8 || !/\d/.test(password)) {
      next.password = 'Password must be at least 8 characters and include one number.';
    }
    if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    if (!consent) {
      next.consent = 'Please accept the privacy consent to continue.';
    }
    return next;
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const fieldErrs = validate();
    setErrors(fieldErrs);
    if (Object.keys(fieldErrs).length > 0) return;

    const cleanPhone = phone.replace(/\D/g, '');
    const res = register(fullName, email, password, role, cleanPhone);
    if (!res.ok) {
      setServerError(res.error || 'Registration failed.');
      return;
    }
    showToast('Account created. Welcome to OPPORTIA.', 'success');
    navigate(role === 'employer' ? '/employer' : '/profile/setup');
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
            <span className="op-gold-badge mb-3">Students & Employers</span>
            <h2 className="fw-bold text-white mb-3">Create your OPPORTIA account.</h2>
            <p className="text-light opacity-75 small">
              Students unlock verified scholarships, internships, and deterministic eligibility checks. Employers post opportunities and connect with candidates.
            </p>
          </div>
          <div className="small text-light opacity-50">OPPORTIA · 3-Role Platform</div>
        </div>

        <div className="col-lg-7 d-flex flex-column justify-content-center align-items-center p-4 p-sm-5">
          <div className="w-100 d-flex justify-content-between align-items-center mb-4" style={{ maxWidth: '460px' }}>
            <Link to="/" className="text-decoration-none small op-text-secondary d-lg-none">
              ← Back to OPPORTIA
            </Link>
            <div className="ms-auto">
              <ThemeToggle />
            </div>
          </div>

          <div className="op-card p-4 p-sm-5 w-100" style={{ maxWidth: '460px' }}>
            <h1 className="op-heading fs-3 fw-bold mb-1">Create your account</h1>
            <p className="small op-text-secondary mb-3">Choose Student or Employer to get started.</p>

            {serverError && (
              <div className="alert alert-danger py-2 px-3 small" role="alert">
                <i className="bi bi-exclamation-circle me-2" />
                {serverError}
              </div>
            )}

            <form onSubmit={handleRegister} noValidate className="d-flex flex-column gap-3">
              <div>
                <label className="form-label small fw-semibold">I am registering as</label>
                <select
                  className="form-select"
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'student' | 'employer')}
                >
                  <option value="student">Student</option>
                  <option value="employer">Employer / Organization</option>
                </select>
              </div>

              <div>
                <label className="form-label small fw-semibold">
                  {role === 'employer' ? 'Company / Full Name' : 'Full Name'}
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
                  placeholder={role === 'employer' ? 'TechNova Solutions' : 'Sachin Verma'}
                />
                {errors.fullName && <div className="invalid-feedback">{errors.fullName}</div>}
              </div>

              <div>
                <label className="form-label small fw-semibold">Email address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                  placeholder="you@example.com"
                />
                {errors.email && <div className="invalid-feedback">{errors.email}</div>}
              </div>

              <div>
                <label className="form-label small fw-semibold">10-Digit Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                  placeholder="9876543210"
                />
                {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
              </div>

              <div className="row g-2">
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                    placeholder="8+ chars & 1 number"
                  />
                  {errors.password && <div className="invalid-feedback">{errors.password}</div>}
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Confirm Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                    placeholder="Re-enter password"
                  />
                  {errors.confirmPassword && (
                    <div className="invalid-feedback">{errors.confirmPassword}</div>
                  )}
                </div>
              </div>

              <div>
                <div className="form-check">
                  <input
                    id="op-register-consent"
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className={`form-check-input ${errors.consent ? 'is-invalid' : ''}`}
                  />
                  <label htmlFor="op-register-consent" className="form-check-label small op-text-secondary">
                    I agree to OPPORTIA&apos;s local privacy policy and student-first data terms.
                  </label>
                  {errors.consent && <div className="invalid-feedback d-block">{errors.consent}</div>}
                </div>
              </div>

              <button type="submit" className="btn btn-op-primary w-100 mt-1">
                Create Account
              </button>
            </form>

            <div className="text-center mt-4 small">
              Already have an account?{' '}
              <Link to="/login" className="text-decoration-none fw-semibold">
                Login.
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
