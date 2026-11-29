import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { calculateStudentCompletion } from '../../types/auth';
import { ThemeToggle } from '../../components/common/ThemeToggle';

const COMMON_SKILLS = ['Python', 'SQL', 'Git', 'Web Development', 'Data Analysis', 'Communication', 'Problem Solving'];
const CATEGORIES = ['Scholarships', 'Internships', 'Fellowships', 'Competitions', 'Grants'];

export function OnboardingPage() {
  const { user, profile, studentProfile, skills, refreshUserData } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [fullName, setFullName] = useState('');
  const [educationLevel, setEducationLevel] = useState('undergraduate');
  const [institution, setInstitution] = useState('');
  const [course, setCourse] = useState('');
  const [academicYear, setAcademicYear] = useState(2);
  const [graduationYear, setGraduationYear] = useState(2028);
  const [location, setLocation] = useState('');
  const [state, setState] = useState('');
  const [careerGoal, setCareerGoal] = useState('');
  const [preferredCategories, setPreferredCategories] = useState<string[]>(['Scholarships', 'Internships']);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [incomeBracket, setIncomeBracket] = useState('prefer_not_to_say');
  const [socialCategory, setSocialCategory] = useState('prefer_not_to_say');
  const [gender, setGender] = useState('prefer_not_to_say');

  useEffect(() => {
    if (profile) setFullName(profile.full_name || '');
    if (studentProfile) {
      if (studentProfile.education_level) setEducationLevel(studentProfile.education_level);
      if (studentProfile.institution) setInstitution(studentProfile.institution);
      if (studentProfile.course) setCourse(studentProfile.course);
      if (studentProfile.academic_year) setAcademicYear(studentProfile.academic_year);
      if (studentProfile.graduation_year) setGraduationYear(studentProfile.graduation_year);
      if (studentProfile.location) setLocation(studentProfile.location);
      if (studentProfile.state) setState(studentProfile.state);
      if (studentProfile.career_goal) setCareerGoal(studentProfile.career_goal);
      if (studentProfile.preferred_categories?.length) setPreferredCategories(studentProfile.preferred_categories);
      if (studentProfile.income_bracket) setIncomeBracket(studentProfile.income_bracket);
      if (studentProfile.social_category) setSocialCategory(studentProfile.social_category);
      if (studentProfile.gender) setGender(studentProfile.gender);
    }
    if (skills.length > 0) {
      setSelectedSkills(skills.map((s) => s.skill_name));
    }
  }, [profile, studentProfile, skills]);

  const toggleArr = (arr: string[], setArr: (v: string[]) => void, item: string) => {
    setArr(arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item]);
  };

  const completionPct = calculateStudentCompletion(
    { full_name: fullName },
    {
      education_level: educationLevel,
      institution,
      course,
      academic_year: academicYear,
      state,
      career_goal: careerGoal,
      preferred_categories: preferredCategories,
    },
    selectedSkills.length
  );

  const saveStep = async (nextStep?: 1 | 2 | 3, finish = false) => {
    if (!user) return;
    const now = new Date().toISOString();
    const payload = {
      profile: {
        id: user.id,
        role: user.role,
        full_name: fullName.trim(),
        email: user.email,
        phone: null,
        avatar_url: null,
        onboarding_completed: finish ? true : profile?.onboarding_completed ?? false,
        created_at: profile?.created_at ?? now,
        updated_at: now,
      },
      studentProfile: {
        id: studentProfile?.id ?? `sp-${user.id}`,
        user_id: user.id,
        education_level: educationLevel,
        institution: institution.trim() || null,
        course: course.trim() || null,
        academic_year: academicYear,
        graduation_year: graduationYear,
        location: location.trim() || null,
        state: state.trim() || null,
        career_goal: careerGoal.trim() || null,
        preferred_categories: preferredCategories,
        income_bracket: incomeBracket,
        social_category: socialCategory,
        gender,
        date_of_birth: null,
        profile_completion: completionPct,
        created_at: studentProfile?.created_at ?? now,
        updated_at: now,
      },
    };
    localStorage.setItem('opportia_profile', JSON.stringify(payload));
    localStorage.setItem(
      'opportia_skills',
      JSON.stringify(
        selectedSkills.map((skill_name, i) => ({
          id: `sk-${i}-${skill_name}`,
          user_id: user.id,
          skill_name,
          proficiency: 'intermediate',
          created_at: now,
        }))
      )
    );
    await refreshUserData();
    if (finish) navigate('/dashboard');
    else if (nextStep) setStep(nextStep);
  };

  return (
    <div className="min-vh-100 py-4 px-3">
      <div className="container" style={{ maxWidth: '720px' }}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div className="fw-bold fs-5">OPPORTIA · Onboarding</div>
          <ThemeToggle />
        </div>

        <div className="op-card p-4 p-sm-5">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="small fw-semibold">Step {step} of 3</span>
            <span className="small fw-semibold text-primary">Profile Completion: {completionPct}%</span>
          </div>
          <div className="progress mb-4" style={{ height: '8px' }}>
            <div className="progress-bar bg-primary" style={{ width: `${(step / 3) * 100}%` }} />
          </div>

          {step === 1 && (
            <div className="d-flex flex-column gap-3">
              <h1 className="op-heading fs-4 fw-bold mb-1">
                1. Education & Institution <span className="small op-text-secondary">(शिक्षा और संस्थान)</span>
              </h1>
              <div className="row g-3">
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Full Name (पूरा नाम) *</label>
                  <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="form-control" required />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Education Level (शिक्षा स्तर)</label>
                  <select value={educationLevel} onChange={(e) => setEducationLevel(e.target.value)} className="form-select">
                    <option value="school">School (Class 9–12)</option>
                    <option value="diploma">Diploma</option>
                    <option value="undergraduate">Undergraduate</option>
                    <option value="postgraduate">Postgraduate</option>
                    <option value="phd">PhD</option>
                  </select>
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">School / College (संस्थान)</label>
                  <input value={institution} onChange={(e) => setInstitution(e.target.value)} className="form-control" placeholder="e.g., Govt Engineering College" />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Course / Stream (पाठ्यक्रम)</label>
                  <input value={course} onChange={(e) => setCourse(e.target.value)} className="form-control" placeholder="e.g., B.Tech CSE" />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Academic Year (शैक्षणिक वर्ष)</label>
                  <input type="number" min={1} max={12} value={academicYear} onChange={(e) => setAcademicYear(Number(e.target.value))} className="form-control" />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">Graduation Year</label>
                  <input type="number" min={2024} max={2035} value={graduationYear} onChange={(e) => setGraduationYear(Number(e.target.value))} className="form-control" />
                </div>
              </div>
              <div className="d-flex justify-content-end mt-2">
                <button type="button" disabled={!fullName.trim()} onClick={() => saveStep(2)} className="btn btn-op-primary">
                  Save & Continue →
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="d-flex flex-column gap-3">
              <h1 className="op-heading fs-4 fw-bold mb-1">
                2. Skills, Location & Goals <span className="small op-text-secondary">(कौशल और लक्ष्य)</span>
              </h1>
              <div className="row g-3">
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">City / Town (शहर / गाँव)</label>
                  <input value={location} onChange={(e) => setLocation(e.target.value)} className="form-control" placeholder="e.g., Kota" />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold">State (राज्य)</label>
                  <input value={state} onChange={(e) => setState(e.target.value)} className="form-control" placeholder="e.g., Rajasthan" />
                </div>
              </div>
              <div>
                <label className="form-label small fw-semibold">Skills (कौशल चुनें)</label>
                <div className="d-flex flex-wrap gap-2">
                  {COMMON_SKILLS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleArr(selectedSkills, setSelectedSkills, s)}
                      className={`btn btn-sm ${selectedSkills.includes(s) ? 'btn-op-primary' : 'btn-op-secondary'}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="form-label small fw-semibold">Preferred Opportunities (पसंदीदा अवसर)</label>
                <div className="d-flex flex-wrap gap-2">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => toggleArr(preferredCategories, setPreferredCategories, c)}
                      className={`btn btn-sm ${preferredCategories.includes(c) ? 'btn-op-primary' : 'btn-op-secondary'}`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="form-label small fw-semibold">Career Goal (करियर लक्ष्य)</label>
                <input value={careerGoal} onChange={(e) => setCareerGoal(e.target.value)} className="form-control" placeholder="e.g., Software Internship & Scholarship" />
              </div>
              <div className="d-flex justify-content-between mt-2">
                <button type="button" onClick={() => setStep(1)} className="btn btn-op-secondary">← Back</button>
                <button type="button" onClick={() => saveStep(3)} className="btn btn-op-primary">
                  Save & Continue →
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="d-flex flex-column gap-3">
              <h1 className="op-heading fs-4 fw-bold mb-1">
                3. Optional Preferences <span className="small op-text-secondary">(वैकल्पिक जानकारी)</span>
              </h1>
              <div className="row g-3">
                <div className="col-sm-4">
                  <label className="form-label small fw-semibold">Income Bracket (वार्षिक आय)</label>
                  <select value={incomeBracket} onChange={(e) => setIncomeBracket(e.target.value)} className="form-select">
                    <option value="prefer_not_to_say">Prefer not to say (Skip)</option>
                    <option value="below_2_5l">Below ₹2.5 LPA</option>
                    <option value="2_5l_to_5l">₹2.5 – ₹5 LPA</option>
                    <option value="5l_to_8l">₹5 – ₹8 LPA</option>
                    <option value="above_8l">Above ₹8 LPA</option>
                  </select>
                </div>
                <div className="col-sm-4">
                  <label className="form-label small fw-semibold">Category (वर्ग)</label>
                  <select value={socialCategory} onChange={(e) => setSocialCategory(e.target.value)} className="form-select">
                    <option value="prefer_not_to_say">Prefer not to say (Skip)</option>
                    <option value="general">General</option>
                    <option value="ews">EWS</option>
                    <option value="obc">OBC</option>
                    <option value="sc">SC</option>
                    <option value="st">ST</option>
                    <option value="pwd">PwD</option>
                  </select>
                </div>
                <div className="col-sm-4">
                  <label className="form-label small fw-semibold">Gender</label>
                  <select value={gender} onChange={(e) => setGender(e.target.value)} className="form-select">
                    <option value="prefer_not_to_say">Prefer not to say (Skip)</option>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div className="d-flex justify-content-between mt-3">
                <button type="button" onClick={() => setStep(2)} className="btn btn-op-secondary">← Back</button>
                <button type="button" onClick={() => saveStep(undefined, true)} className="btn btn-op-primary">
                  Finish & Open Dashboard
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
