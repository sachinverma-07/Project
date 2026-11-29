import React, { useEffect, useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader } from '../../components/common/StateBlocks';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { calculateStudentCompletion, getMissingProfileFields } from '../../types/auth';

const SUGGESTED_SKILLS = [
  'Python',
  'SQL',
  'Git',
  'Web Development',
  'React',
  'TypeScript',
  'Java',
  'C++',
  'Data Analysis',
  'Machine Learning',
  'Communication',
  'UI/UX Design',
];

function incomeToBracket(annual: number | null): string {
  if (annual == null || Number.isNaN(annual)) return 'prefer_not_to_say';
  if (annual <= 250000) return 'below_2_5l';
  if (annual <= 500000) return '2_5l_to_5l';
  if (annual <= 800000) return '5l_to_8l';
  return 'above_8l';
}

export function ProfilePage() {
  const { user, profile, studentProfile, skills, refreshUserData } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [educationLevel, setEducationLevel] = useState('undergraduate');
  const [stream, setStream] = useState('');
  const [institution, setInstitution] = useState('');
  const [graduationYear, setGraduationYear] = useState('2028');
  const [marksType, setMarksType] = useState<'percentage' | 'cgpa'>('percentage');
  const [marksPercentage, setMarksPercentage] = useState('');
  const [cgpa, setCgpa] = useState('');
  const [familyIncome, setFamilyIncome] = useState('');
  const [category, setCategory] = useState<'general' | 'obc' | 'sc' | 'st' | 'ews' | 'prefer_not_to_say'>('prefer_not_to_say');
  const [gender, setGender] = useState('prefer_not_to_say');
  const [state, setState] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [hasDisability, setHasDisability] = useState<'yes' | 'no'>('no');
  const [careerGoal, setCareerGoal] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setPhone(profile.phone || '');
    }
    if (studentProfile) {
      setEducationLevel(studentProfile.education_level || 'undergraduate');
      setStream(studentProfile.stream || studentProfile.course || '');
      setInstitution(studentProfile.institution || '');
      setGraduationYear(studentProfile.graduation_year ? String(studentProfile.graduation_year) : '');
      setMarksType(studentProfile.marks_type || 'percentage');
      setMarksPercentage(studentProfile.marks_percentage != null ? String(studentProfile.marks_percentage) : '');
      setCgpa(studentProfile.cgpa != null ? String(studentProfile.cgpa) : '');
      setFamilyIncome(studentProfile.family_income != null ? String(studentProfile.family_income) : '');
      setCategory((studentProfile.category || studentProfile.social_category || 'prefer_not_to_say') as typeof category);
      setGender(studentProfile.gender || 'prefer_not_to_say');
      setState(studentProfile.state || '');
      setDateOfBirth(studentProfile.date_of_birth || '');
      setHasDisability(studentProfile.has_disability || 'no');
      setCareerGoal(studentProfile.career_goal || '');
    }
  }, [profile, studentProfile]);

  const parsedPct = marksPercentage.trim() !== '' ? Number(marksPercentage) : null;
  const parsedCgpa = cgpa.trim() !== '' ? Number(cgpa) : null;
  const parsedIncome = familyIncome.trim() !== '' ? Number(familyIncome) : null;
  const parsedGradYear = graduationYear.trim() !== '' ? Number(graduationYear) : null;

  const draftProfile = { full_name: fullName, phone };
  const draftStudent = {
    education_level: educationLevel,
    stream,
    course: stream,
    institution,
    graduation_year: parsedGradYear,
    marks_type: marksType,
    marks_percentage: parsedPct,
    cgpa: parsedCgpa,
    family_income: parsedIncome,
    income_bracket: incomeToBracket(parsedIncome),
    category,
    social_category: category,
    gender,
    state,
    date_of_birth: dateOfBirth || null,
    has_disability: hasDisability,
    career_goal: careerGoal,
  };

  const completionPct = calculateStudentCompletion(draftProfile, draftStudent, skills.length);
  const missingFields = getMissingProfileFields(draftProfile, draftStudent, skills.length);

  const validate = (): string | null => {
    if (!fullName.trim()) return 'Full name is required.';
    if (marksType === 'percentage' && marksPercentage.trim() !== '') {
      if (Number.isNaN(parsedPct) || (parsedPct as number) < 0 || (parsedPct as number) > 100) {
        return 'Marks percentage must be between 0 and 100.';
      }
    }
    if (marksType === 'cgpa' && cgpa.trim() !== '') {
      if (Number.isNaN(parsedCgpa) || (parsedCgpa as number) < 0 || (parsedCgpa as number) > 10) {
        return 'CGPA must be between 0 and 10.';
      }
    }
    if (familyIncome.trim() !== '' && (Number.isNaN(parsedIncome) || (parsedIncome as number) < 0)) {
      return 'Annual family income must be a valid positive number.';
    }
    if (graduationYear.trim() !== '' && (Number.isNaN(parsedGradYear) || (parsedGradYear as number) < 2015 || (parsedGradYear as number) > 2035)) {
      return 'Graduation year must be between 2015 and 2035.';
    }
    return null;
  };

  const saveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      setValidationError(err);
      showToast(err, 'danger');
      return;
    }
    setValidationError(null);
    if (!user) return;
    const now = new Date().toISOString();

    const payload = {
      profile: {
        id: user.id,
        role: user.role,
        full_name: fullName.trim(),
        email: user.email,
        phone: phone.trim() || null,
        avatar_url: null,
        onboarding_completed: true,
        created_at: profile?.created_at ?? now,
        updated_at: now,
      },
      studentProfile: {
        id: studentProfile?.id ?? `sp-${user.id}`,
        user_id: user.id,
        education_level: educationLevel,
        stream: stream.trim() || null,
        course: stream.trim() || null,
        institution: institution.trim() || null,
        academic_year: studentProfile?.academic_year ?? 2,
        graduation_year: parsedGradYear,
        marks_type: marksType,
        marks_percentage: parsedPct,
        cgpa: parsedCgpa,
        family_income: parsedIncome,
        income_bracket: incomeToBracket(parsedIncome),
        category,
        social_category: category,
        gender,
        state: state.trim() || null,
        location: studentProfile?.location ?? state.trim() ?? null,
        date_of_birth: dateOfBirth || null,
        has_disability: hasDisability,
        career_goal: careerGoal.trim() || null,
        preferred_categories: studentProfile?.preferred_categories ?? ['Scholarships', 'Internships'],
        profile_completion: completionPct,
        created_at: studentProfile?.created_at ?? now,
        updated_at: now,
      },
    };

    localStorage.setItem('opportia_profile', JSON.stringify(payload));
    await refreshUserData();
    showToast('Profile saved! Eligibility & match scores updated.', 'success');
  };

  const handleLoadDemoProfile = async () => {
    if (!user) return;
    const now = new Date().toISOString();
    const demoName = user.email === 'sachinverma3374@gmail.com' ? 'Sachin Verma' : user.name;
    const payload = {
      profile: {
        id: user.id,
        role: user.role,
        full_name: demoName,
        email: user.email,
        phone: '+91 98765 43210',
        avatar_url: null,
        onboarding_completed: true,
        created_at: profile?.created_at ?? now,
        updated_at: now,
      },
      studentProfile: {
        id: studentProfile?.id ?? `sp-${user.id}`,
        user_id: user.id,
        education_level: 'undergraduate',
        stream: 'Computer Science & Engineering',
        course: 'B.Tech Computer Science',
        institution: 'Govt. Engineering College, Ajmer',
        academic_year: 2,
        graduation_year: 2028,
        marks_type: 'percentage' as const,
        marks_percentage: 86.4,
        cgpa: 8.9,
        family_income: 220000,
        income_bracket: 'below_2_5l',
        category: 'general' as const,
        social_category: 'general',
        gender: 'male',
        state: 'Rajasthan',
        location: 'Kota',
        date_of_birth: '2006-05-14',
        has_disability: 'no' as const,
        career_goal: 'Software Engineering Internship & Merit Scholarship',
        preferred_categories: ['Scholarships', 'Internships', 'Competitions'],
        profile_completion: 100,
        created_at: studentProfile?.created_at ?? now,
        updated_at: now,
      },
    };
    const demoSkills = ['Python', 'SQL', 'Git', 'Web Development', 'React'].map((skill_name, i) => ({
      id: `demo-sk-${Date.now()}-${i}`,
      user_id: user.id,
      skill_name,
      proficiency: 'intermediate',
      created_at: now,
    }));
    localStorage.setItem('opportia_profile', JSON.stringify(payload));
    localStorage.setItem('opportia_skills', JSON.stringify(demoSkills));
    await refreshUserData();
    showToast('Demo profile loaded (100% complete)!', 'success');
  };

  const addSkill = async (skillNameRaw: string) => {
    const trimmed = skillNameRaw.trim();
    if (!trimmed || !user) return;
    if (skills.some((s) => s.skill_name.toLowerCase() === trimmed.toLowerCase())) {
      showToast(`Skill "${trimmed}" is already added.`, 'info');
      return;
    }
    const next = [
      ...skills,
      {
        id: `sk-${Date.now()}`,
        user_id: user.id,
        skill_name: trimmed,
        proficiency: 'intermediate',
        created_at: new Date().toISOString(),
      },
    ];
    localStorage.setItem('opportia_skills', JSON.stringify(next));
    setNewSkill('');
    await refreshUserData();
    showToast(`Added skill: ${trimmed}`, 'success');
  };

  const removeSkill = async (id: string) => {
    const next = skills.filter((s) => s.id !== id);
    localStorage.setItem('opportia_skills', JSON.stringify(next));
    await refreshUserData();
    showToast('Skill removed.', 'info');
  };

  return (
    <AppLayout>
      <PageHeader
        title="Student Profile"
        subtitle="Complete academic, financial, and personal details so eligibility checks are 100% accurate."
        action={
          <button type="button" onClick={handleLoadDemoProfile} className="btn btn-op-secondary btn-sm">
            <i className="bi bi-magic me-1" />
            Load demo profile
          </button>
        }
      />

      <div className="op-card p-4 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <span className="fw-semibold">Profile Completeness</span>
          <span className="fw-bold text-primary">{completionPct}%</span>
        </div>
        <div className="progress mb-2" style={{ height: '8px' }}>
          <div
            className="progress-bar"
            role="progressbar"
            style={{ width: `${completionPct}%`, backgroundColor: '#1D4ED8' }}
            aria-valuenow={completionPct}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
        {missingFields.length > 0 ? (
          <div className="small op-text-secondary">
            Missing for full accuracy: <strong className="text-dark">{missingFields.join(', ')}</strong>
          </div>
        ) : (
          <div className="small text-success fw-semibold">
            <i className="bi bi-check-circle-fill me-1" /> All eligibility profile fields are complete!
          </div>
        )}
      </div>

      {validationError && (
        <div className="alert alert-danger small py-2 mb-4" role="alert">
          <i className="bi bi-exclamation-circle me-2" />
          {validationError}
        </div>
      )}

      <div className="row g-4">
        <div className="col-lg-8">
          <form onSubmit={saveAll} className="op-card p-4">
            <h2 className="op-heading fs-5 fw-bold mb-3">Personal & Contact Details</h2>
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Full Name *</label>
                <input
                  type="text"
                  className="form-control"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Email</label>
                <input type="email" className="form-control" value={user?.email ?? ''} disabled />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Phone</label>
                <input
                  type="tel"
                  className="form-control"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Date of Birth</label>
                <input
                  type="date"
                  className="form-control"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Gender</label>
                <select className="form-select" value={gender} onChange={(e) => setGender(e.target.value)}>
                  <option value="prefer_not_to_say">Prefer not to say</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">State</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g., Rajasthan"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Category</label>
                <select
                  className="form-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as typeof category)}
                >
                  <option value="prefer_not_to_say">Prefer not to say</option>
                  <option value="general">General</option>
                  <option value="obc">OBC</option>
                  <option value="sc">SC</option>
                  <option value="st">ST</option>
                  <option value="ews">EWS</option>
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Disability Status</label>
                <select
                  className="form-select"
                  value={hasDisability}
                  onChange={(e) => setHasDisability(e.target.value as 'yes' | 'no')}
                >
                  <option value="no">No</option>
                  <option value="yes">Yes (PwD / Divyang)</option>
                </select>
              </div>
            </div>

            <h2 className="op-heading fs-5 fw-bold mb-3 pt-3 border-top" style={{ borderColor: 'var(--op-border)' }}>
              Academic & Financial Details
            </h2>
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Education Level</label>
                <select
                  className="form-select"
                  value={educationLevel}
                  onChange={(e) => setEducationLevel(e.target.value)}
                >
                  <option value="school">School (Class 9–12)</option>
                  <option value="diploma">Diploma / Polytechnic</option>
                  <option value="undergraduate">Undergraduate (UG)</option>
                  <option value="postgraduate">Postgraduate (PG)</option>
                  <option value="phd">PhD / Research</option>
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Stream / Course</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g., Computer Science & Engineering"
                  value={stream}
                  onChange={(e) => setStream(e.target.value)}
                />
              </div>
              <div className="col-md-8">
                <label className="form-label small fw-semibold">Institution</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="College or School Name"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Graduation Year</label>
                <input
                  type="number"
                  min={2015}
                  max={2035}
                  className="form-control"
                  placeholder="2028"
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                />
              </div>

              <div className="col-md-4">
                <label className="form-label small fw-semibold">Marks Type</label>
                <select
                  className="form-select"
                  value={marksType}
                  onChange={(e) => setMarksType(e.target.value as 'percentage' | 'cgpa')}
                >
                  <option value="percentage">Percentage (0–100)</option>
                  <option value="cgpa">CGPA (0–10)</option>
                </select>
              </div>
              {marksType === 'percentage' ? (
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Marks Percentage (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    min={0}
                    max={100}
                    className="form-control"
                    placeholder="e.g., 85.5"
                    value={marksPercentage}
                    onChange={(e) => setMarksPercentage(e.target.value)}
                  />
                </div>
              ) : (
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">CGPA (out of 10)</label>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    max={10}
                    className="form-control"
                    placeholder="e.g., 8.8"
                    value={cgpa}
                    onChange={(e) => setCgpa(e.target.value)}
                  />
                </div>
              )}
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Annual Family Income (₹)</label>
                <input
                  type="number"
                  min={0}
                  step="1000"
                  className="form-control"
                  placeholder="e.g., 250000"
                  value={familyIncome}
                  onChange={(e) => setFamilyIncome(e.target.value)}
                />
              </div>

              <div className="col-12">
                <label className="form-label small fw-semibold">Career Goal</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g., Software Engineering Internship & Merit Scholarship"
                  value={careerGoal}
                  onChange={(e) => setCareerGoal(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-op-primary">
              <i className="bi bi-check2-circle me-1" />
              Save Full Profile
            </button>
          </form>
        </div>

        <div className="col-lg-4">
          <div className="op-card p-4 h-100">
            <h2 className="op-heading fs-5 fw-bold mb-2">Skills (Multi-Select & Custom)</h2>
            <p className="small op-text-secondary mb-3">
              Tap suggested skills or add your own. Used for matching & gap analysis.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void addSkill(newSkill);
              }}
              className="d-flex gap-2 mb-3"
            >
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Add custom skill..."
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
              />
              <button type="submit" className="btn btn-op-primary btn-sm">
                Add
              </button>
            </form>

            <div className="small fw-semibold mb-2">Your Skills ({skills.length})</div>
            <div className="d-flex flex-wrap gap-2 mb-4">
              {skills.length === 0 ? (
                <span className="small op-text-secondary">No skills added yet.</span>
              ) : (
                skills.map((s) => (
                  <span
                    key={s.id}
                    className="badge rounded-pill text-bg-primary d-inline-flex align-items-center gap-1 px-3 py-2"
                  >
                    {s.skill_name}
                    <button
                      type="button"
                      className="btn-close btn-close-white ms-1"
                      style={{ fontSize: '0.55rem' }}
                      aria-label={`Remove ${s.skill_name}`}
                      onClick={() => void removeSkill(s.id)}
                    />
                  </span>
                ))
              )}
            </div>

            <div className="small fw-semibold mb-2">Quick Select Skills</div>
            <div className="d-flex flex-wrap gap-1">
              {SUGGESTED_SKILLS.map((sk) => {
                const selected = skills.some((s) => s.skill_name.toLowerCase() === sk.toLowerCase());
                return (
                  <button
                    key={sk}
                    type="button"
                    disabled={selected}
                    onClick={() => void addSkill(sk)}
                    className={`btn btn-sm ${selected ? 'btn-op-primary opacity-50' : 'btn-op-secondary'}`}
                  >
                    {selected ? '✓ ' : '+ '}
                    {sk}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
