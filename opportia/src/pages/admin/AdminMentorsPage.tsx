import React, { useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader } from '../../components/common/StateBlocks';
import { getMentors, saveMentors, type MentorItem } from '../../data/mockWorkspace';

export function AdminMentorsPage() {
  const [mentors, setMentors] = useState<MentorItem[]>(() => getMentors());
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [organization, setOrganization] = useState('');
  const [expertise, setExpertise] = useState('Python, SQL');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const next: MentorItem[] = [
      {
        id: `m-${Date.now()}`,
        name: name.trim(),
        role: role.trim(),
        organization: organization.trim(),
        expertise: expertise.split(',').map((s) => s.trim()).filter(Boolean),
        languages: ['English', 'Hindi'],
        location: 'Virtual',
        availability: '2 slots / week',
        bio: 'Added via OPPORTIA Admin Console.',
        is_active: true,
      },
      ...mentors,
    ];
    setMentors(next);
    saveMentors(next);
    setName('');
    setRole('');
    setOrganization('');
  };

  const toggleActive = (id: string) => {
    const next = mentors.map((m) => (m.id === id ? { ...m, is_active: !m.is_active } : m));
    setMentors(next);
    saveMentors(next);
  };

  return (
    <AppLayout mode="admin">
      <PageHeader title="Mentor Management" subtitle="Add or toggle active mentors shown in Mentor Connect." />

      <form onSubmit={handleAdd} className="op-card p-4 mb-4">
        <div className="row g-2">
          <div className="col-sm-3"><input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Mentor Name" className="form-control form-control-sm" /></div>
          <div className="col-sm-3"><input required value={role} onChange={(e) => setRole(e.target.value)} placeholder="Role Title" className="form-control form-control-sm" /></div>
          <div className="col-sm-3"><input required value={organization} onChange={(e) => setOrganization(e.target.value)} placeholder="Organization" className="form-control form-control-sm" /></div>
          <div className="col-sm-3"><input value={expertise} onChange={(e) => setExpertise(e.target.value)} placeholder="Expertise" className="form-control form-control-sm" /></div>
        </div>
        <button type="submit" className="btn btn-op-primary btn-sm mt-3">+ Add Mentor</button>
      </form>

      <div className="d-flex flex-column gap-2">
        {mentors.map((m) => (
          <div key={m.id} className="op-card p-3 d-flex justify-content-between align-items-center">
            <div>
              <div className="fw-semibold small">{m.name}</div>
              <div className="small op-text-secondary">{m.role} · {m.organization}</div>
            </div>
            <button type="button" onClick={() => toggleActive(m.id)} className={`btn btn-sm ${m.is_active ? 'btn-op-primary' : 'btn-op-secondary'}`}>
              {m.is_active ? 'Active' : 'Inactive'}
            </button>
          </div>
        ))}
      </div>
    </AppLayout>
  );
}
