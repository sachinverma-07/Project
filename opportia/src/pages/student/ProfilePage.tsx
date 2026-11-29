import React, { useEffect, useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader } from '../../components/common/StateBlocks';
import { useAuth } from '../../context/AuthContext';
import { calculateStudentCompletion } from '../../types/auth';

export function ProfilePage() {
  const { user, profile, studentProfile, skills, refreshUserData } = useAuth();

  const [fullName, setFullName] = useState('');
  const [educationLevel, setEducationLevel] = useState('undergraduate');
  const [institution, setInstitution] = useState('');
  const [course, setCourse] = useState('');
  const [academicYear, setAcademicYear] = useState(1);
  const [location, setLocation] = useState('');
  const [state, setState] = useState('');
  const [incomeBracket, setIncomeBracket] = useState('prefer_not_to_say');
  const [careerGoal, setCareerGoal] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (profile) setFullName(profile.full_name || '');
    if (studentProfile) {
      setEducationLevel(studentProfile.education_level || 'undergraduate');
      setInstitution(studentProfile.institution || '');
      setCourse(studentProfile.course || '');
      setAcademicYear(studentProfile.academic_year || 1);
      setLocation(studentProfile.location || '');
      setState(studentProfile.state || '');
      setIncomeBracket(studentProfile.income_bracket || 'prefer_not_to_say');
      setCareerGoal(studentProfile.career_goal || '');
    }
  }, [profile, studentProfile]);

  const completionPct = calculateStudentCompletion(
    { full_name: fullName },
    {
      education_level: educationLevel,
      institution,
      course,
      academic_year: academicYear,
      state,
      career_goal: careerGoal,
      preferred_categories: studentProfile?.preferred_categories ?? ['Scholarships', 'Internships'],
    },
    skills.length
  );

  const persistProfile = async (overrides?: {
    fullName?: string;
    educationLevel?: string;
    institution?: string;
    course?: string;
    academicYear?: number;
    location?: string;
    state?: string;
    incomeBracket?: string;
    careerGoal?: string;
    preferredCategories?: string[];
  }) => {
    if (!user) return;
    const now = new Date().toISOString();
    const nextName = overrides?.fullName ?? fullName;
    const nextEdu = overrides?.educationLevel ?? educationLevel;
    const nextInst = overrides?.institution ?? institution;
    const nextCourse = overrides?.course ?? course;
    const nextYear = overrides?.academicYear ?? academicYear;
    const nextLoc = overrides?.location ?? location;
    const nextState = overrides?.state ?? state;
    const nextIncome = overrides?.incomeBracket ?? incomeBracket;
    const nextGoal = overrides?.careerGoal ?? careerGoal;
    const nextCats = overrides?.preferredCategories ?? studentProfile?.preferred_categories ?? ['Scholarships', 'Internships'];

    const payload = {
      profile: {
        id: user.id,
        role: user.role,
        full_name: nextName.trim(),
        email: user.email,
        phone: null,
        avatar_url: null,
        onboarding_completed: true,
        created_at: profile?.created_at ?? now,
        updated_at: now,
      },
      studentProfile: {
        id: studentProfile?.id ?? `sp-${user.id}`,
        user_id: user.id,
        education_level: nextEdu,
        institution: nextInst.trim() || null,
        course: nextCourse.trim() || null,
        academic_year: nextYear,
        graduation_year: 2028,
        location: nextLoc.trim() || null,
        state: nextState.trim() || null,
        career_goal: nextGoal.trim() || null,
        preferred_categories: nextCats,
        income_bracket: nextIncome,
        social_category: 'prefer_not_to_say',
        gender: 'prefer_not_to_say',
        date_of_birth: null,
        profile_completion: completionPct,
        created_at: studentProfile?.created_at ?? now,
        updated_at: now,
      },
    };
    localStorage.setItem('opportia_profile', JSON.stringify(payload));
    await refreshUserData();
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await persistProfile();
    setStatusMsg('Profile saved to localStorage.');
  };

  const handleLoadDemoProfile = async () => {
    const now = new Date().toISOString();
    const demoSkills = ['Python', 'SQL', 'Git', 'Web Development'].map((skill_name, i) => ({
      id: `demo-sk-${i}`,
      user_id: user?.id ?? 'demo',
      skill_name,
      proficiency: 'intermediate',
      created_at: now,
    }));
    localStorage.setItem('opportia_skills', JSON.stringify(demoSkills));

    setFullName('Sachin Verma');
    setEducationLevel('undergraduate');
    setInstitution('Govt. Engineering College, Ajmer');
    setCourse('B.Tech Computer Science');
    setAcademicYear(2);
    setLocation('Kota');
    setState('Rajasthan');
    setIncomeBracket('below_2_5l');
    setCareerGoal('Software Engineering Internship & Merit Scholarship');

    await persistProfile({
      fullName: 'Sachin Verma',
      educationLevel: 'undergraduate',
      institution: 'Govt. Engineering College, Ajmer',
      course: 'B.Tech Computer Science',
      academicYear: 2,
      location: 'Kota',
      state: 'Rajasthan',
      incomeBracket: 'below_2_5l',
      careerGoal: 'Software Engineering Internship & Merit Scholarship',
      preferredCategories: ['Scholarships', 'Internships', 'Competitions'],
    });
    setStatusMsg('Demo profile loaded! Eligibility Checker and AI Matching are ready.');
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newSkill.trim()) return;
    const next = [
      ...skills,
      {
        id: `sk-${Date.now()}`,
        user_id: user.id,
        skill_name: newSkill.trim(),
        proficiency: 'intermediate',
        created_at: new Date().toISOString(),
      },
    ];
    localStorage.setItem('opportia_skills', JSON.stringify(next));
    setNewSkill('');
    await refreshUserData();
  };

  const handleRemoveSkill = async (skillId: string) => {
    const next = skills.filter((s) => s.id !== skillId);
    localStorage.setItem('opportia_skills', JSON.stringify(next));
    await refreshUserData();
  };

  return (
    <AppLayout>
      <PageHeader
        title="Student Profile"
        subtitle={`Profile Completion: ${completionPct}% · Stored in localStorage`}
        action={
          <button type="button" onClick={handleLoadDemoProfile} className="btn btn-op-secondary btn-sm">
            <i className="bi bi-lightning-charge me-1" />
            Load Demo Profile
          </button>
        }
      />

      {statusMsg && <div className="alert alert-success py-2 px-3 small">{statusMsg}</div>}

      <div className="row g-4">
        <div className="col-lg-8">
          <form onSubmit={handleSaveProfile} className="op-card p-4 d-flex flex-column gap-3">
            <h2 className="op-section-title mb-1">Academic & Personal Details</h2>
            <div className="row g-3">
              <div className="col-sm-6">
                <label className="form-label small fw-semibold">Full Name</label>
                <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="form-control" />
              </div>
              <div className="col-sm-6">
                <label className="form-label small fw-semibold">Education Level</label>
                <select value={educationLevel} onChange={(e) => setEducationLevel(e.target.value)} className="form-select">
                  <option value="school">School</option>
                  <option value="diploma">Diploma</option>
                  <option value="undergraduate">Undergraduate</option>
                  <option value="postgraduate">Postgraduate</option>
                  <option value="phd">PhD</option>
                </select>
              </div>
              <div className="col-sm-6">
                <label className="form-label small fw-semibold">Institution</label>
                <input value={institution} onChange={(e) => setInstitution(e.target.value)} className="form-control" />
              </div>
              <div className="col-sm-6">
                <label className="form-label small fw-semibold">Course</label>
                <input value={course} onChange={(e) => setCourse(e.target.value)} className="form-control" />
              </div>
              <div className="col-sm-4">
                <label className="form-label small fw-semibold">Academic Year</label>
                <input type="number" min={1} max={12} value={academicYear} onChange={(e) => setAcademicYear(Number(e.target.value))} className="form-control" />
              </div>
              <div className="col-sm-4">
                <label className="form-label small fw-semibold">City / Town</label>
                <input value={location} onChange={(e) => setLocation(e.target.value)} className="form-control" />
              </div>
              <div className="col-sm-4">
                <label className="form-label small fw-semibold">State</label>
                <input value={state} onChange={(e) => setState(e.target.value)} className="form-control" />
              </div>
              <div className="col-sm-6">
                <label className="form-label small fw-semibold">Family Income Bracket</label>
                <select value={incomeBracket} onChange={(e) => setIncomeBracket(e.target.value)} className="form-select">
                  <option value="prefer_not_to_say">Prefer not to say</option>
                  <option value="below_2_5l">Below ₹2.5 LPA</option>
                  <option value="2_5l_to_5l">₹2.5 – ₹5 LPA</option>
                  <option value="5l_to_8l">₹5 – ₹8 LPA</option>
                  <option value="above_8l">Above ₹8 LPA</option>
                </select>
              </div>
              <div className="col-sm-6">
                <label className="form-label small fw-semibold">Career Goal</label>
                <input value={careerGoal} onChange={(e) => setCareerGoal(e.target.value)} className="form-control" />
              </div>
            </div>
            <div>
              <button type="submit" className="btn btn-op-primary">
                Save Profile
              </button>
            </div>
          </form>
        </div>

        <div className="col-lg-4 d-flex flex-column gap-3">
          <div className="op-card p-4">
            <h2 className="op-heading fs-5 fw-bold mb-2">Completion Score</h2>
            <div className="display-6 fw-bold text-primary mb-2">{completionPct}%</div>
            <div className="progress mb-2" style={{ height: '8px' }}>
              <div className="progress-bar bg-primary" style={{ width: `${completionPct}%` }} />
            </div>
            <p className="small op-text-secondary mb-0">
              Click “Load Demo Profile” above to test instant eligibility matching.
            </p>
          </div>

          <div className="op-card p-4">
            <h2 className="op-heading fs-5 fw-bold mb-3">Skills</h2>
            <form onSubmit={handleAddSkill} className="input-group input-group-sm mb-3">
              <input
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Add skill (e.g., Python)"
                className="form-control"
              />
              <button type="submit" className="btn btn-op-primary">Add</button>
            </form>
            {skills.length === 0 ? (
              <p className="small op-text-secondary mb-0">No skills added yet.</p>
            ) : (
              <div className="d-flex flex-wrap gap-2">
                {skills.map((s) => (
                  <span key={s.id} className="badge rounded-pill text-bg-light border d-inline-flex align-items-center gap-1 px-2 py-1">
                    {s.skill_name}
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(s.id)}
                      className="btn-close"
                      style={{ fontSize: '9px' }}
                      aria-label={`Remove ${s.skill_name}`}
                    />
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
