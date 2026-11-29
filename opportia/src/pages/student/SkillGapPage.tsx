import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader } from '../../components/common/StateBlocks';
import { useAuth } from '../../context/AuthContext';
import { useOpportunities } from '../../hooks/useOpportunities';
import { getDocuments, getRoadmapTasks, saveRoadmapTasks } from '../../data/mockWorkspace';

export function SkillGapPage() {
  const { skills } = useAuth();
  const { opportunities } = useOpportunities();
  const [selectedId, setSelectedId] = useState('');
  const navigate = useNavigate();

  const docs = getDocuments();
  const readyDocTypes = new Set(docs.filter((d) => d.status === 'ready').map((d) => d.doc_type));
  const studentSkillSet = new Set(skills.map((s) => s.skill_name.trim().toLowerCase()));

  const targetOpp = opportunities.find((o) => o.id === selectedId) ?? opportunities[0];
  const strongSkills = (targetOpp?.required_skills ?? []).filter((s) =>
    studentSkillSet.has(s.toLowerCase())
  );
  const missingSkills = (targetOpp?.required_skills ?? []).filter(
    (s) => !studentSkillSet.has(s.toLowerCase())
  );
  const missingDocs = (targetOpp?.required_documents ?? []).filter(
    (d) => !readyDocTypes.has(d)
  );

  const handleGenerateRoadmap = () => {
    if (!targetOpp) return;
    const baseSkills = missingSkills.length > 0 ? missingSkills : ['SQL', 'Git', 'Portfolio'];
    const generated = [
      { id: `rm-gen-1-${Date.now()}`, week_number: 1 as const, title: `Learn ${baseSkills[0]} Fundamentals`, description: `Study core concepts for ${targetOpp.title}.`, resource_title: 'SWAYAM Free Courses', resource_url: 'https://swayam.gov.in/', is_completed: false },
      { id: `rm-gen-2-${Date.now()}`, week_number: 2 as const, title: `Practice ${baseSkills[1] ?? 'Applied Problem Solving'}`, description: 'Complete structured exercises and mini-tasks.', resource_title: 'NPTEL Certifications', resource_url: 'https://nptel.ac.in/', is_completed: false },
      { id: `rm-gen-3-${Date.now()}`, week_number: 3 as const, title: 'Build Demonstrable Mini-Project', description: 'Document code and upload README to GitHub.', resource_title: 'AICTE Portal', resource_url: 'https://internship.aicte-india.org/', is_completed: false },
      { id: `rm-gen-4-${Date.now()}`, week_number: 4 as const, title: `Prepare Documents & Apply to ${targetOpp.title}`, description: 'Verify all required documents and submit on official portal.', resource_title: 'Document Passport', resource_url: '/documents', is_completed: false },
    ];
    saveRoadmapTasks([...generated, ...getRoadmapTasks()]);
    navigate('/roadmap');
  };

  return (
    <AppLayout>
      <PageHeader
        title="Opportunity Gap Detector"
        subtitle="Compare your current skills and documents against any verified opportunity."
      />

      {targetOpp && (
        <div className="op-card p-4">
          <label className="form-label small fw-semibold">Target Opportunity</label>
          <select
            value={targetOpp.id}
            onChange={(e) => setSelectedId(e.target.value)}
            className="form-select mb-4"
          >
            {opportunities.map((o) => (
              <option key={o.id} value={o.id}>
                {o.title} ({o.category_slug})
              </option>
            ))}
          </select>

          <div className="row g-3 mb-4 small">
            <div className="col-md-4">
              <div className="p-3 rounded-3 border h-100">
                <div className="fw-bold text-success mb-2">Strong Skills ({strongSkills.length})</div>
                {strongSkills.length === 0 ? (
                  <p className="op-text-secondary mb-0">No overlapping required skills yet.</p>
                ) : (
                  <div className="d-flex flex-wrap gap-1">
                    {strongSkills.map((s) => <span key={s} className="badge text-bg-success">{s}</span>)}
                  </div>
                )}
              </div>
            </div>

            <div className="col-md-4">
              <div className="p-3 rounded-3 border h-100">
                <div className="fw-bold text-warning mb-2">Missing Skills ({missingSkills.length})</div>
                {missingSkills.length === 0 ? (
                  <p className="text-success mb-0">You have all listed skills!</p>
                ) : (
                  <div className="d-flex flex-wrap gap-1">
                    {missingSkills.map((s) => <span key={s} className="badge text-bg-warning">{s}</span>)}
                  </div>
                )}
              </div>
            </div>

            <div className="col-md-4">
              <div className="p-3 rounded-3 border h-100">
                <div className="fw-bold text-danger mb-2">Missing Documents ({missingDocs.length})</div>
                {missingDocs.length === 0 ? (
                  <p className="text-success mb-0">All required documents are ready!</p>
                ) : (
                  <ul className="list-unstyled mb-0">
                    {missingDocs.map((d) => <li key={d} className="text-capitalize">• {d.replace(/_/g, ' ')}</li>)}
                  </ul>
                )}
              </div>
            </div>
          </div>

          <button type="button" onClick={handleGenerateRoadmap} className="btn btn-op-primary btn-sm">
            Generate 30-Day Roadmap from Gaps →
          </button>
        </div>
      )}
    </AppLayout>
  );
}
