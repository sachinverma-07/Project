import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ThemeToggle } from '../../components/common/ThemeToggle';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-vh-100 d-flex flex-column align-items-center justify-content-center p-4">
      <div className="w-100 d-flex justify-content-between align-items-center mb-3" style={{ maxWidth: '420px' }}>
        <Link to="/login" className="text-decoration-none small op-text-secondary">
          ← Back to Login
        </Link>
        <ThemeToggle />
      </div>

      <div className="op-card p-4 p-sm-5 w-100" style={{ maxWidth: '420px' }}>
        <h1 className="op-heading fs-3 fw-bold mb-1">Forgot Password</h1>
        <p className="small op-text-secondary mb-4">
          In frontend demo mode, use the demo accounts on the Login page (`sachinverma3374@gmail.com` / `user@123` or `admin@opportia.com` / `admin@123`).
        </p>

        {submitted ? (
          <div className="alert alert-success py-2 px-3 small">
            Demo reset instructions acknowledged for <strong>{email}</strong>. Return to Login to sign in.
          </div>
        ) : (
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
            <button type="submit" className="btn btn-op-primary w-100">
              Continue
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
