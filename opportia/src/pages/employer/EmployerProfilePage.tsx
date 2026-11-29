import React, { useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader } from '../../components/common/StateBlocks';
import { getEmployerProfile, saveEmployerProfile, type EmployerProfile } from '../../data/mockWorkspace';
import { useToast } from '../../context/ToastContext';

export function EmployerProfilePage() {
  const { showToast } = useToast();
  const [form, setForm] = useState<EmployerProfile>(() => getEmployerProfile());
  const [error, setError] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.company_name.trim() || !form.contact_email.trim()) {
      setError('Company Name and Contact Email are required.');
      return;
    }
    setError(null);
    saveEmployerProfile({
      ...form,
      company_name: form.company_name.trim(),
      contact_email: form.contact_email.trim(),
    });
    showToast('Company profile saved! Shown on your opportunity detail pages.', 'success');
  };

  return (
    <AppLayout mode="employer">
      <PageHeader
        title="Company Profile"
        subtitle="Displayed as 'About the Organization' on your opportunity detail pages."
      />
      <form onSubmit={handleSave} className="op-card p-4" style={{ maxWidth: '720px' }}>
        {error && <div className="alert alert-danger small py-2 mb-3">{error}</div>}
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Company Name *</label>
            <input
              className="form-control"
              value={form.company_name}
              onChange={(e) => setForm({ ...form, company_name: e.target.value })}
              required
            />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Contact Email *</label>
            <input
              type="email"
              className="form-control"
              value={form.contact_email}
              onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
              required
            />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Website</label>
            <input
              type="url"
              className="form-control"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Industry</label>
            <input
              className="form-control"
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold">Location</label>
            <input
              className="form-control"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
          <div className="col-12">
            <label className="form-label small fw-semibold">Description</label>
            <textarea
              rows={3}
              className="form-control"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
        </div>
        <button type="submit" className="btn btn-op-primary mt-4">
          Save Company Profile
        </button>
      </form>
    </AppLayout>
  );
}
