import React, { useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader } from '../../components/common/StateBlocks';
import { useAuth } from '../../context/AuthContext';
import {
  getMentorRequests,
  getMentors,
  saveMentorRequests,
  type MentorItem,
  type MentorRequestItem,
} from '../../data/mockWorkspace';

export function MentorsPage() {
  const { skills } = useAuth();
  const [mentors] = useState<MentorItem[]>(() => getMentors().filter((m) => m.is_active));
  const [requests, setRequests] = useState<MentorRequestItem[]>(() => getMentorRequests());
  const [filterSkill, setFilterSkill] = useState('');
  const [selectedMentor, setSelectedMentor] = useState<MentorItem | null>(null);
  const [message, setMessage] = useState('');

  const studentSkillSet = new Set(skills.map((s) => s.skill_name.toLowerCase()));
  const filtered = mentors.filter((m) =>
    !filterSkill.trim()
      ? true
      : m.expertise.some((e) => e.toLowerCase().includes(filterSkill.toLowerCase())) ||
        m.name.toLowerCase().includes(filterSkill.toLowerCase())
  );

  const handleSendRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMentor || !message.trim()) return;
    const next: MentorRequestItem[] = [
      {
        id: `mr-${Date.now()}`,
        mentor_id: selectedMentor.id,
        mentor_name: selectedMentor.name,
        message: message.trim(),
        status: 'pending',
        requested_at: new Date().toISOString(),
      },
      ...requests,
    ];
    setRequests(next);
    saveMentorRequests(next);
    setMessage('');
    setSelectedMentor(null);
  };

  return (
    <AppLayout>
      <PageHeader
        title="Mentor Connect"
        subtitle="Sample mentors matched to your skill gaps and preferred languages."
      />

      <div className="op-card p-3 mb-4">
        <input
          value={filterSkill}
          onChange={(e) => setFilterSkill(e.target.value)}
          placeholder="Filter mentors by skill or name (e.g., Python, NSP, SIH)..."
          className="form-control form-control-sm"
        />
      </div>

      <div className="row g-4 mb-4">
        {filtered.map((m) => {
          const isMatch = m.expertise.some((exp) => studentSkillSet.has(exp.toLowerCase()));
          return (
            <div key={m.id} className="col-md-6">
              <div className="op-card p-4 h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <div>
                      <h2 className="op-heading fs-5 fw-bold mb-0">{m.name}</h2>
                      <div className="small op-text-secondary">{m.role} · {m.organization}</div>
                    </div>
                    {isMatch && <span className="badge text-bg-success">Skill Match</span>}
                  </div>
                  <p className="small op-text-secondary mb-3">{m.bio}</p>
                  <div className="d-flex flex-wrap gap-1 mb-3">
                    {m.expertise.map((e) => (
                      <span key={e} className="badge text-bg-light border">{e}</span>
                    ))}
                  </div>
                </div>
                <div className="d-flex justify-content-between align-items-center pt-3 border-top small" style={{ borderColor: 'var(--op-border)' }}>
                  <span className="op-text-secondary">{m.languages.join(', ')} · {m.availability}</span>
                  <button type="button" onClick={() => setSelectedMentor(m)} className="btn btn-op-primary btn-sm">
                    Request Guidance
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {requests.length > 0 && (
        <div className="op-card p-4">
          <h2 className="op-section-title mb-3">My Mentorship Requests</h2>
          <div className="d-flex flex-column gap-2">
            {requests.map((r) => (
              <div key={r.id} className="p-3 rounded-3 border d-flex justify-content-between align-items-center small">
                <div>
                  <div className="fw-semibold">{r.mentor_name}</div>
                  <div className="op-text-secondary">{r.message}</div>
                </div>
                <span className="badge text-bg-warning text-capitalize">{r.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedMentor && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3" style={{ backgroundColor: 'rgba(15,23,42,0.6)', zIndex: 1055 }}>
          <div className="op-card p-4 w-100" style={{ maxWidth: '440px' }}>
            <h3 className="op-heading fs-5 fw-bold mb-3">Request Guidance from {selectedMentor.name}</h3>
            <form onSubmit={handleSendRequest} className="d-flex flex-column gap-3">
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your goal or skill gap..."
                className="form-control"
              />
              <div className="d-flex justify-content-end gap-2">
                <button type="button" onClick={() => setSelectedMentor(null)} className="btn btn-op-secondary btn-sm">Cancel</button>
                <button type="submit" className="btn btn-op-primary btn-sm">Send Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
