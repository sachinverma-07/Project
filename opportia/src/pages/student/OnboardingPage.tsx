import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader } from '../../components/common/StateBlocks';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { calculateStudentCompletion } from '../../types/auth';

const CATEGORY_OPTIONS = ['Scholarships', 'Internships', 'Fellowships', 'Competitions', 'Grants'];
const SKILL_OPTIONS = [
  'Programming',
  'Data Analysis',
  'Communication',
  'Python',
  'SQL',
  'Git',
  'Web Development',
  'Machine Learning',
  'Leadership',
];

function incomeToBracket(annual: number | null): string {
  if (annual == null || Number.isNaN(annual)) return 'prefer_not_to_say';
  if (annual <= 250000) return 'below_2_5l';
  if (annual <= 500000) return '2_5l_to_5l';
  if (annual <= 800000) return '5l_to_8l';
  return 'above_8l';
}

export function OnboardingPage() {
  const { user, profile, studentProfile, skills, refreshUserData } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [stepError, setStepError] = useState<string | null>(null);

  // Step 1: Personal
  const [fullName, setFullName] = useState(profile?.full_name || user?.name || '');
  const [dob, setDob] = useState(studentProfile?.date_of_birth || '');
  const [gender, setGender] = useState(studentProfile?.gender || 'prefer_not_to_say');
  const [phone, setPhone] = useState(profile?.phone || user?.phone || '');
  const [state, setState] = useState(studentProfile?.state || '');
  const [category, setCategory] = useState<'general' | 'obc' | 'sc' | 'st' | 'ews' | 'prefer_not_to_say'>(
    (studentProfile?.category as 'general' | 'obc' | 'sc' | 'st' | 'ews' | 'prefer_not_to_say') || 'prefer_not_to_say'
  );
  const [hasDisability, setHasDisability] = useState<'yes' | 'no'>(studentProfile?.has_disability || 'no');

  // Step 2: Academic (10th, 12th, Current)
  const [tenthBoard, setTenthBoard] = useState(studentProfile?.tenth_board || '');
  const [tenthSchool, setTenthSchool] = useState(studentProfile?.tenth_school || '');
  const [tenthYear, setTenthYear] = useState(studentProfile?.tenth_year ? String(studentProfile.tenth_year) : '');
  const [tenthMarks, setTenthMarks] = useState(studentProfile?.tenth_marks != null ? String(studentProfile.tenth_marks) : '');

  const [twelfthBoard, setTwelfthBoard] = useState(studentProfile?.twelfth_board || '');
  const [twelfthSchool, setTwelfthSchool] = useState(studentProfile?.twelfth_school || '');
  const [twelfthYear, setTwelfthYear] = useState(studentProfile?.twelfth_year ? String(studentProfile.twelfth_year) : '');
  const [twelfthStream, setTwelfthStream] = useState(studentProfile?.twelfth_stream || '');
  const [twelfthMarks, setTwelfthMarks] = useState(studentProfile?.twelfth_marks != null ? String(studentProfile.twelfth_marks) : '');

  const [educationLevel, setEducationLevel] = useState(studentProfile?.education_level || 'undergraduate');
  const [institution, setInstitution] = useState(studentProfile?.institution || '');
  const [course, setCourse] = useState(studentProfile?.course || '');
  const [currentYear, setCurrentYear] = useState(studentProfile?.academic_year ? String(studentProfile.academic_year) : '1');
  const [graduationYear, setGraduationYear] = useState(studentProfile?.graduation_year ? String(studentProfile.graduation_year) : '2027');
  const [marksType, setMarksType] = useState<'percentage' | 'cgpa'>(studentProfile?.marks_type || 'percentage');
  const [marksPercentage, setMarksPercentage] = useState(
    studentProfile?.marks_percentage != null ? String(studentProfile.marks_percentage) : ''
  );
  const [cgpa, setCgpa] = useState(studentProfile?.cgpa != null ? String(studentProfile.cgpa) : '');

  // Step 3: Family & Financial
  const [familyIncome, setFamilyIncome] = useState(
    studentProfile?.family_income != null ? String(studentProfile.family_income) : ''
  );
  const [familySize, setFamilySize] = useState(
    studentProfile?.family_size != null ? String(studentProfile.family_size) : ''
  );
  const [firstGraduate, setFirstGraduate] = useState<'yes' | 'no'>(studentProfile?.first_graduate || 'no');
  const [parentOccupation, setParentOccupation] = useState(studentProfile?.parent_occupation || '');

  // Step 4: Goals & Skills
  const [careerGoal, setCareerGoal] = useState(studentProfile?.career_goal || '');
  const [preferredCategories, setPreferredCategories] = useState<string[]>(
    studentProfile?.preferred_categories?.length ? studentProfile.preferred_categories : ['Scholarships', 'Internships']
  );
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    skills.length ? skills.map((s) => s.skill_name) : []
  );
  const [preferredLocation, setPreferredLocation] = useState(studentProfile?.preferred_location || '');
  const [preferredMode, setPreferredMode] = useState<'online' | 'offline' | 'hybrid'>(
    studentProfile?.preferred_mode || 'hybrid'
  );

  const saveStepToStorage = async (markComplete: boolean) => {
    if (!user) return;
    const now = new Date().toISOString();
    const parsedIncome = familyIncome.trim() ? Number(familyIncome) : null;
    const parsedPct = marksPercentage.trim() ? Number(marksPercentage) : null;
    const parsedCgpa = cgpa.trim() ? Number(cgpa) : null;

    const nextProfile = {
      id: user.id,
      role: user.role,
      full_name: fullName.trim() || user.name,
      email: user.email,
      phone: phone.trim() || null,
      avatar_url: null,
      onboarding_completed: markComplete ? true : profile?.onboarding_completed ?? false,
      created_at: profile?.created_at ?? now,
      updated_at: now,
    };

    const nextStudent = {
      id: studentProfile?.id ?? `sp-${user.id}`,
      user_id: user.id,
      tenth_board: tenthBoard.trim() || null,
      tenth_school: tenthSchool.trim() || null,
      tenth_year: tenthYear ? Number(tenthYear) : null,
      tenth_marks: tenthMarks ? Number(tenthMarks) : null,
      twelfth_board: twelfthBoard.trim() || null,
      twelfth_school: twelfthSchool.trim() || null,
      twelfth_year: twelfthYear ? Number(twelfthYear) : null,
      twelfth_stream: twelfthStream.trim() || null,
      twelfth_marks: twelfthMarks ? Number(twelfthMarks) : null,
      education_level: educationLevel,
      stream: twelfthStream.trim() || course.trim() || null,
      institution: institution.trim() || null,
      course: course.trim() || null,
      academic_year: currentYear ? Number(currentYear) : 1,
      graduation_year: graduationYear ? Number(graduationYear) : null,
      marks_type: marksType,
      marks_percentage: parsedPct,
      cgpa: parsedCgpa,
      family_income: parsedIncome,
      family_size: familySize ? Number(familySize) : null,
      first_graduate: firstGraduate,
      parent_occupation: parentOccupation.trim() || null,
      category,
      has_disability: hasDisability,
      location: preferredLocation.trim() || state.trim() || null,
      state: state.trim() || null,
      career_goal: careerGoal.trim() || null,
      preferred_categories: preferredCategories,
      preferred_location: preferredLocation.trim() || null,
      preferred_mode: preferredMode,
      income_bracket: incomeToBracket(parsedIncome),
      social_category: category,
      gender,
      date_of_birth: dob || null,
      profile_completion: 0,
      created_at: studentProfile?.created_at ?? now,
      updated_at: now,
    };

    nextStudent.profile_completion = calculateStudentCompletion(nextProfile, nextStudent, selectedSkills.length);

    localStorage.setItem(
      'opportia_profile',
      JSON.stringify({ profile: nextProfile, studentProfile: nextStudent })
    );
    localStorage.setItem(
      'opportia_skills',
      JSON.stringify(
        selectedSkills.map((sk, idx) => ({
          id: `sk-${Date.now()}-${idx}`,
          user_id: user.id,
          skill_name: sk,
          proficiency: 'intermediate',
          created_at: now,
        }))
      )
    );
    await refreshUserData();
  };

  const validateAndNext = async () => {
    setStepError(null);
    if (step === 1) {
      if (!fullName.trim() || !dob || !state.trim() || category === 'prefer_not_to_say') {
        setStepError('Please enter Full Name, Date of Birth, State, and Category.');
        return;
      }
      await saveStepToStorage(false);
      setStep(2);
      return;
    }
    if (step === 2) {
      if (!institution.trim() || !course.trim()) {
        setStepError('Please enter your current Institution and Course.');
        return;
      }
      if (marksType === 'percentage' && marksPercentage.trim() !== '') {
        const v = Number(marksPercentage);
        if (Number.isNaN(v) || v < 0 || v > 100) {
          setStepError('Marks percentage must be between 0 and 100.');
          return;
        }
      }
      if (marksType === 'cgpa' && cgpa.trim() !== '') {
        const v = Number(cgpa);
        if (Number.isNaN(v) || v < 0 || v > 10) {
          setStepError('CGPA must be between 0 and 10.');
          return;
        }
      }
      await saveStepToStorage(false);
      setStep(3);
      return;
    }
    if (step === 3) {
      if (!familyIncome.trim() || Number(familyIncome) < 0) {
        setStepError('Please enter a valid annual family income.');
        return;
      }
      await saveStepToStorage(false);
      setStep(4);
      return;
    }
    if (step === 4) {
      if (!careerGoal.trim() || selectedSkills.length === 0) {
        setStepError('Please enter your Career Goal and select at least one Skill.');
        return;
      }
      await saveStepToStorage(true);
      showToast('Academic profile saved successfully!', 'success');
      setStep(5);
    }
  };

  const handleLoadDemo = async () => {
    setFullName('Sachin Verma');
    setDob('2005-08-15');
    setGender('male');
    setPhone('9876543210');
    setState('Uttar Pradesh');
    setCategory('obc');
    setHasDisability('no');

    setTenthBoard('CBSE');
    setTenthSchool('Kendriya Vidyalaya, Lucknow');
    setTenthYear('2022');
    setTenthMarks('92');
    setTwelfthBoard('CBSE');
    setTwelfthSchool('Kendriya Vidyalaya, Lucknow');
    setTwelfthYear('2024');
    setTwelfthStream('Science (PCM)');
    setTwelfthMarks('88');

    setEducationLevel('undergraduate');
    setInstitution('Institute of Engineering & Technology, Lucknow');
    setCourse('B.Tech CSE');
    setCurrentYear('3');
    setGraduationYear('2027');
    setMarksType('cgpa');
    setMarksPercentage('80');
    setCgpa('8.4');

    setFamilyIncome('450000');
    setFamilySize('4');
    setFirstGraduate('yes');
    setParentOccupation('Small Business / Self-Employed');

    setCareerGoal('Software engineer at a product company');
    setPreferredCategories(['Scholarships', 'Internships', 'Competitions']);
    setSelectedSkills(['Programming', 'Data Analysis', 'Communication']);
    setPreferredLocation('Bengaluru / Remote');
    setPreferredMode('hybrid');
    setStepError(null);
    showToast('Demo profile filled! Click Next or Save to persist.', 'info');
  };

  const toggleArr = (list: string[], setList: (v: string[]) => void, val: string) => {
    setList(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  const progressPct = step === 5 ? 100 : step * 25;

  return (
    <AppLayout>
      <PageHeader
        title="4-Step Academic Profile Setup"
        subtitle="Complete all 4 steps so OPPORTIA can run accurate deterministic eligibility checks."
        action={
          <button type="button" onClick={() => void handleLoadDemo()} className="btn btn-op-secondary btn-sm">
            <i className="bi bi-magic me-1" />
            Load demo profile
          </button>
        }
      />

      <div className="op-card p-4 mb-4">
        <div className="d-flex justify-content-between small fw-semibold mb-2">
          <span>{step <= 4 ? `Step ${step} of 4` : 'Setup Complete'}</span>
          <span className="text-primary">{progressPct}%</span>
        </div>
        <div className="progress" style={{ height: '8px' }}>
          <div className="progress-bar" style={{ width: `${progressPct}%`, backgroundColor: '#1D4ED8' }} />
        </div>
      </div>

      {stepError && (
        <div className="alert alert-danger small py-2 mb-4" role="alert">
          <i className="bi bi-exclamation-circle me-2" />
          {stepError}
        </div>
      )}

      {step <= 4 ? (
        <div className="op-card p-4">
          {step === 1 && (
            <>
              <h2 className="op-heading fs-5 fw-bold mb-3">Step 1 — Personal Details</h2>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Full Name *</label>
                  <input className="form-control" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Date of Birth *</label>
                  <input type="date" className="form-control" value={dob} onChange={(e) => setDob(e.target.value)} />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Gender</label>
                  <select className="form-select" value={gender} onChange={(e) => setGender(e.target.value)}>
                    <option value="prefer_not_to_say">Prefer not to say</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Phone</label>
                  <input className="form-control" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="9876543210" />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">State *</label>
                  <input className="form-control" value={state} onChange={(e) => setState(e.target.value)} placeholder="Uttar Pradesh" />
                </div>
                <div className="col-md-2">
                  <label className="form-label small fw-semibold">Category *</label>
                  <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value as typeof category)}>
                    <option value="prefer_not_to_say">Select...</option>
                    <option value="general">General</option>
                    <option value="obc">OBC</option>
                    <option value="sc">SC</option>
                    <option value="st">ST</option>
                    <option value="ews">EWS</option>
                  </select>
                </div>
                <div className="col-md-2">
                  <label className="form-label small fw-semibold">Disability</label>
                  <select className="form-select" value={hasDisability} onChange={(e) => setHasDisability(e.target.value as 'yes' | 'no')}>
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="op-heading fs-5 fw-bold mb-3">Step 2 — Academic History & Current Education</h2>
              <div className="row g-3 mb-3">
                <div className="col-12 small fw-bold text-uppercase op-text-secondary">Class 10th</div>
                <div className="col-md-3">
                  <label className="form-label small">Board</label>
                  <input className="form-control form-control-sm" value={tenthBoard} onChange={(e) => setTenthBoard(e.target.value)} placeholder="CBSE" />
                </div>
                <div className="col-md-5">
                  <label className="form-label small">School Name</label>
                  <input className="form-control form-control-sm" value={tenthSchool} onChange={(e) => setTenthSchool(e.target.value)} />
                </div>
                <div className="col-md-2">
                  <label className="form-label small">Passing Year</label>
                  <input type="number" className="form-control form-control-sm" value={tenthYear} onChange={(e) => setTenthYear(e.target.value)} placeholder="2022" />
                </div>
                <div className="col-md-2">
                  <label className="form-label small">Marks (%)</label>
                  <input type="number" step="0.1" className="form-control form-control-sm" value={tenthMarks} onChange={(e) => setTenthMarks(e.target.value)} placeholder="92" />
                </div>

                <div className="col-12 small fw-bold text-uppercase op-text-secondary pt-2">Class 12th</div>
                <div className="col-md-2">
                  <label className="form-label small">Board</label>
                  <input className="form-control form-control-sm" value={twelfthBoard} onChange={(e) => setTwelfthBoard(e.target.value)} placeholder="CBSE" />
                </div>
                <div className="col-md-4">
                  <label className="form-label small">School Name</label>
                  <input className="form-control form-control-sm" value={twelfthSchool} onChange={(e) => setTwelfthSchool(e.target.value)} />
                </div>
                <div className="col-md-2">
                  <label className="form-label small">Passing Year</label>
                  <input type="number" className="form-control form-control-sm" value={twelfthYear} onChange={(e) => setTwelfthYear(e.target.value)} placeholder="2024" />
                </div>
                <div className="col-md-2">
                  <label className="form-label small">Stream</label>
                  <input className="form-control form-control-sm" value={twelfthStream} onChange={(e) => setTwelfthStream(e.target.value)} placeholder="Science" />
                </div>
                <div className="col-md-2">
                  <label className="form-label small">Marks (%)</label>
                  <input type="number" step="0.1" className="form-control form-control-sm" value={twelfthMarks} onChange={(e) => setTwelfthMarks(e.target.value)} placeholder="88" />
                </div>

                <div className="col-12 small fw-bold text-uppercase op-text-secondary pt-2">Current Education</div>
                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Education Level *</label>
                  <select className="form-select form-select-sm" value={educationLevel} onChange={(e) => setEducationLevel(e.target.value)}>
                    <option value="class_11">Class 11</option>
                    <option value="class_12">Class 12</option>
                    <option value="diploma">Diploma</option>
                    <option value="undergraduate">Undergraduate</option>
                    <option value="postgraduate">Postgraduate</option>
                    <option value="phd">PhD</option>
                  </select>
                </div>
                <div className="col-md-5">
                  <label className="form-label small fw-semibold">Institution *</label>
                  <input className="form-control form-control-sm" value={institution} onChange={(e) => setInstitution(e.target.value)} />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-semibold">Course / Stream *</label>
                  <input className="form-control form-control-sm" value={course} onChange={(e) => setCourse(e.target.value)} placeholder="B.Tech CSE" />
                </div>
                <div className="col-md-3">
                  <label className="form-label small">Current Year</label>
                  <input type="number" min={1} max={6} className="form-control form-control-sm" value={currentYear} onChange={(e) => setCurrentYear(e.target.value)} />
                </div>
                <div className="col-md-3">
                  <label className="form-label small">Graduation Year</label>
                  <input type="number" className="form-control form-control-sm" value={graduationYear} onChange={(e) => setGraduationYear(e.target.value)} />
                </div>
                <div className="col-md-3">
                  <label className="form-label small">Marks Type</label>
                  <select className="form-select form-select-sm" value={marksType} onChange={(e) => setMarksType(e.target.value as 'percentage' | 'cgpa')}>
                    <option value="percentage">Percentage (0–100)</option>
                    <option value="cgpa">CGPA (0–10)</option>
                  </select>
                </div>
                {marksType === 'percentage' ? (
                  <div className="col-md-3">
                    <label className="form-label small">Marks (%)</label>
                    <input type="number" step="0.1" className="form-control form-control-sm" value={marksPercentage} onChange={(e) => setMarksPercentage(e.target.value)} />
                  </div>
                ) : (
                  <div className="col-md-3">
                    <label className="form-label small">CGPA (0–10)</label>
                    <input type="number" step="0.1" className="form-control form-control-sm" value={cgpa} onChange={(e) => setCgpa(e.target.value)} />
                  </div>
                )}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="op-heading fs-5 fw-bold mb-3">Step 3 — Family & Financial Details</h2>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Annual Family Income (₹) *</label>
                  <input type="number" min={0} className="form-control" value={familyIncome} onChange={(e) => setFamilyIncome(e.target.value)} placeholder="450000" />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-semibold">Family Size</label>
                  <input type="number" min={1} className="form-control" value={familySize} onChange={(e) => setFamilySize(e.target.value)} placeholder="4" />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-semibold">First Graduate?</label>
                  <select className="form-select" value={firstGraduate} onChange={(e) => setFirstGraduate(e.target.value as 'yes' | 'no')}>
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Parent Occupation</label>
                  <input className="form-control" value={parentOccupation} onChange={(e) => setParentOccupation(e.target.value)} placeholder="e.g., Small Business / Agriculture / Govt. Employee" />
                </div>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <h2 className="op-heading fs-5 fw-bold mb-3">Step 4 — Career Goals & Skills</h2>
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label small fw-semibold">Career Goal *</label>
                  <input className="form-control" value={careerGoal} onChange={(e) => setCareerGoal(e.target.value)} placeholder="Software engineer at a product company" />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Preferred Location</label>
                  <input className="form-control" value={preferredLocation} onChange={(e) => setPreferredLocation(e.target.value)} placeholder="Bengaluru / Remote" />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Preferred Mode</label>
                  <select className="form-select" value={preferredMode} onChange={(e) => setPreferredMode(e.target.value as typeof preferredMode)}>
                    <option value="online">Online</option>
                    <option value="offline">Offline</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Preferred Categories</label>
                  <div className="d-flex flex-wrap gap-2">
                    {CATEGORY_OPTIONS.map((c) => (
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
                <div className="col-12">
                  <label className="form-label small fw-semibold">Skills (Multi-Select) *</label>
                  <div className="d-flex flex-wrap gap-2">
                    {SKILL_OPTIONS.map((sk) => (
                      <button
                        key={sk}
                        type="button"
                        onClick={() => toggleArr(selectedSkills, setSelectedSkills, sk)}
                        className={`btn btn-sm ${selectedSkills.includes(sk) ? 'btn-op-primary' : 'btn-op-secondary'}`}
                      >
                        {selectedSkills.includes(sk) ? '✓ ' : '+ '}
                        {sk}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="d-flex justify-content-between mt-4 pt-3 border-top" style={{ borderColor: 'var(--op-border)' }}>
            <button
              type="button"
              disabled={step === 1}
              onClick={() => {
                setStepError(null);
                setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : s));
              }}
              className="btn btn-op-secondary"
            >
              Back
            </button>
            <button type="button" onClick={() => void validateAndNext()} className="btn btn-op-primary">
              {step === 4 ? 'Finish & View Summary' : 'Save & Next →'}
            </button>
          </div>
        </div>
      ) : (
        <div className="op-card p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="op-heading fs-5 fw-bold mb-0">Profile Summary</h2>
            <button type="button" onClick={() => setStep(1)} className="btn btn-op-secondary btn-sm">
              <i className="bi bi-pencil me-1" /> Edit Steps
            </button>
          </div>
          <div className="row g-3 small mb-4">
            <div className="col-md-6"><strong>Name:</strong> {fullName} ({category.toUpperCase()}, {state})</div>
            <div className="col-md-6"><strong>10th / 12th:</strong> {tenthBoard} {tenthMarks}% · {twelfthBoard} {twelfthMarks}%</div>
            <div className="col-md-6"><strong>Current:</strong> {course} ({institution}) — {marksType === 'cgpa' ? `${cgpa} CGPA` : `${marksPercentage}%`}</div>
            <div className="col-md-6"><strong>Family Income:</strong> ₹{Number(familyIncome || 0).toLocaleString('en-IN')} / yr</div>
            <div className="col-12"><strong>Career Goal:</strong> {careerGoal}</div>
            <div className="col-12"><strong>Skills:</strong> {selectedSkills.join(', ')}</div>
          </div>
          <div className="d-flex gap-2">
            <button type="button" onClick={() => navigate('/dashboard')} className="btn btn-op-primary">
              Go to Dashboard
            </button>
            <Link to="/eligibility" className="btn btn-op-secondary">
              Check Eligibility Now
            </Link>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
