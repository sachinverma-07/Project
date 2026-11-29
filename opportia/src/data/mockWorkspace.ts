export type ApplicationStatus =
  | 'applied'
  | 'under_review'
  | 'shortlisted'
  | 'selected'
  | 'rejected';

export interface TrackedApplication {
  id: string;
  opportunity_id: string;
  opportunity_title: string;
  organization: string;
  student_name?: string;
  student_email?: string;
  applied_at: string;
  status: ApplicationStatus;
  notes: string;
  admin_notes?: string;
  updated_at: string;
}

export interface ThreadMessage {
  id: string;
  application_id: string;
  sender_role: 'student' | 'employer';
  sender_name: string;
  sender_email: string;
  text: string;
  created_at: string;
  read_by_student: boolean;
  read_by_employer: boolean;
  flagged?: boolean;
}

export interface EmployerProfile {
  company_name: string;
  website: string;
  industry: string;
  location: string;
  description: string;
  contact_email: string;
}

export interface ViewedItem {
  opportunity_id: string;
  viewed_at: string;
}

export interface DocumentItem {
  id: string;
  doc_type: string;
  title: string;
  status: 'not_started' | 'in_progress' | 'ready' | 'not_applicable';
  updated_at: string;
}

export interface RoadmapTaskItem {
  id: string;
  week_number: 1 | 2 | 3 | 4;
  title: string;
  description: string;
  resource_title: string;
  resource_url: string;
  is_completed: boolean;
}

export interface ReminderItem {
  id: string;
  title: string;
  remind_at: string;
  opportunity_id?: string;
  notes?: string;
}

export interface NotificationEntry {
  id: string;
  title: string;
  body: string;
  type: 'deadline' | 'verification' | 'mentor' | 'system';
  is_read: boolean;
  link?: string;
  created_at: string;
}

export interface MentorItem {
  id: string;
  name: string;
  role: string;
  organization: string;
  expertise: string[];
  languages: string[];
  location: string;
  availability: string;
  bio: string;
  is_active: boolean;
}

export interface MentorRequestItem {
  id: string;
  mentor_id: string;
  mentor_name: string;
  message: string;
  status: 'pending' | 'accepted' | 'declined' | 'completed';
  requested_at: string;
}

export interface ReportItem {
  id: string;
  opportunity_id: string;
  opportunity_title: string;
  reason: string;
  status: 'open' | 'resolved' | 'dismissed';
  created_at: string;
}

const KEYS = {
  apps: 'opportia_applications',
  docs: 'opportia_documents',
  roadmap: 'opportia_roadmap',
  reminders: 'opportia_reminders',
  notifications: 'opportia_notifications',
  mentors: 'opportia_mentors',
  mentorRequests: 'opportia_mentor_requests',
  reports: 'opportia_reports',
  saved: 'opportia_saved',
  messages: 'opportia_messages',
  employerProfile: 'opportia_employer_profile',
  viewed: 'opportia_viewed',
};

function readOrSeed<T>(key: string, seed: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // ignore
  }
  localStorage.setItem(key, JSON.stringify(seed));
  return seed;
}

export function ensureSeededSaved(): string[] {
  return readOrSeed<string[]>(KEYS.saved, ['opp-1', 'opp-2', 'opp-7']);
}

export function getApplications(): TrackedApplication[] {
  const items = readOrSeed<TrackedApplication[]>(KEYS.apps, [
    {
      id: 'app-1',
      opportunity_id: 'opp-2',
      opportunity_title: 'AICTE National Tech Internship Programme',
      organization: 'AICTE, Ministry of Education',
      student_name: 'Sachin Verma',
      student_email: 'sachinverma3374@gmail.com',
      applied_at: '2026-11-25T14:30:00Z',
      status: 'applied',
      notes: 'Submitted resume & GitHub link',
      updated_at: '2026-11-25T14:30:00Z',
    },
    {
      id: 'app-2',
      opportunity_id: 'opp-12',
      opportunity_title: 'Google Summer of Code (GSoC)',
      organization: 'Google Open Source',
      student_name: 'Sachin Verma',
      student_email: 'sachinverma3374@gmail.com',
      applied_at: '2026-11-22T16:00:00Z',
      status: 'shortlisted',
      notes: 'Starter PR merged in open-source repo',
      updated_at: '2026-11-26T16:00:00Z',
    },
    {
      id: 'app-3',
      opportunity_id: 'emp-opp-1',
      opportunity_title: 'TechNova Frontend Engineering Intern (React & TypeScript)',
      organization: 'TechNova Solutions',
      student_name: 'Sachin Verma',
      student_email: 'sachinverma3374@gmail.com',
      applied_at: '2026-11-27T11:15:00Z',
      status: 'under_review',
      notes: 'Shortlisted for React technical round',
      updated_at: '2026-11-28T09:30:00Z',
    },
  ]);
  // Normalize any legacy items that may lack opportunity_title/applied_at
  return items.map((item) => ({
    ...item,
    opportunity_title: item.opportunity_title || item.opportunity_id,
    organization: item.organization || 'Verified Partner',
    student_name: item.student_name || 'Sachin Verma',
    student_email: item.student_email || 'sachinverma3374@gmail.com',
    applied_at: item.applied_at || item.updated_at,
    status: (['applied', 'under_review', 'shortlisted', 'selected', 'rejected'].includes(item.status)
      ? item.status
      : 'applied') as ApplicationStatus,
  }));
}

export function saveApplications(items: TrackedApplication[]): void {
  localStorage.setItem(KEYS.apps, JSON.stringify(items));
  window.dispatchEvent(new Event('opportia-applications-updated'));
}

export function applyToOpportunity(opp: {
  id: string;
  title: string;
  organization: string;
  studentName?: string;
  studentEmail?: string;
}): { created: boolean; items: TrackedApplication[] } {
  const current = getApplications();
  if (current.some((a) => a.opportunity_id === opp.id)) {
    return { created: false, items: current };
  }
  const now = new Date().toISOString();
  let sessionName = opp.studentName;
  let sessionEmail = opp.studentEmail;
  if (!sessionName || !sessionEmail) {
    try {
      const raw = localStorage.getItem('opportia_session');
      if (raw) {
        const parsed = JSON.parse(raw) as { name?: string; email?: string };
        sessionName = sessionName || parsed.name;
        sessionEmail = sessionEmail || parsed.email;
      }
    } catch {
      // ignore
    }
  }
  const next: TrackedApplication[] = [
    {
      id: `app-${Date.now()}`,
      opportunity_id: opp.id,
      opportunity_title: opp.title,
      organization: opp.organization,
      student_name: sessionName || 'Student',
      student_email: sessionEmail || 'sachinverma3374@gmail.com',
      applied_at: now,
      status: 'applied',
      notes: '',
      updated_at: now,
    },
    ...current,
  ];
  saveApplications(next);
  return { created: true, items: next };
}

export function getDocuments(): DocumentItem[] {
  return readOrSeed<DocumentItem[]>(KEYS.docs, [
    { id: 'doc-1', doc_type: 'resume', title: 'Updated Student Resume (PDF)', status: 'ready', updated_at: '2026-11-20T10:00:00Z' },
    { id: 'doc-2', doc_type: 'marksheet_12', title: 'Class 12 Board Marksheet', status: 'ready', updated_at: '2026-11-20T10:00:00Z' },
    { id: 'doc-3', doc_type: 'id_card', title: 'College Identity Card', status: 'ready', updated_at: '2026-11-20T10:00:00Z' },
    { id: 'doc-4', doc_type: 'income_certificate', title: 'Family Income Certificate', status: 'in_progress', updated_at: '2026-11-24T12:00:00Z' },
    { id: 'doc-5', doc_type: 'bonafide', title: 'Bonafide Student Certificate', status: 'not_started', updated_at: '2026-11-24T12:00:00Z' },
    { id: 'doc-6', doc_type: 'college_marksheet', title: 'College Semester Marksheet', status: 'ready', updated_at: '2026-11-24T12:00:00Z' },
  ]);
}

export function saveDocuments(items: DocumentItem[]): void {
  localStorage.setItem(KEYS.docs, JSON.stringify(items));
}

export function getRoadmapTasks(): RoadmapTaskItem[] {
  return readOrSeed<RoadmapTaskItem[]>(KEYS.roadmap, [
    { id: 'rm-1', week_number: 1, title: 'Revise Python & Data Structures Basics', description: 'Complete 10 core exercises on loops, lists, and functions.', resource_title: 'SWAYAM / NPTEL Python', resource_url: 'https://swayam.gov.in/', is_completed: true },
    { id: 'rm-2', week_number: 2, title: 'Master SQL Joins & Aggregations', description: 'Practice SELECT, GROUP BY, and JOIN queries on sample tables.', resource_title: 'NPTEL DBMS Course', resource_url: 'https://nptel.ac.in/', is_completed: false },
    { id: 'rm-3', week_number: 3, title: 'Build Mini-Project & Push to GitHub', description: 'Create a clean README and commit history using Git.', resource_title: 'AICTE Internship Guide', resource_url: 'https://internship.aicte-india.org/', is_completed: false },
    { id: 'rm-4', week_number: 4, title: 'Collect Bonafide & Apply Before Deadline', description: 'Verify all required documents in Document Passport and submit.', resource_title: 'Document Passport', resource_url: '/documents', is_completed: false },
  ]);
}

export function saveRoadmapTasks(items: RoadmapTaskItem[]): void {
  localStorage.setItem(KEYS.roadmap, JSON.stringify(items));
}

export function getReminders(): ReminderItem[] {
  return readOrSeed<ReminderItem[]>(KEYS.reminders, [
    { id: 'rem-1', title: 'Upload Income Certificate for PM-USP CSSS', remind_at: '2026-12-10', opportunity_id: 'opp-1', notes: 'Get tehsil stamp verified' },
    { id: 'rem-2', title: 'Complete Reliance Foundation Aptitude Test', remind_at: '2026-12-12', opportunity_id: 'opp-3', notes: '60-minute online test' },
    { id: 'rem-3', title: 'Prepare React Demo for TechNova Interview', remind_at: '2026-12-03', opportunity_id: 'emp-opp-1', notes: 'Review TypeScript hooks' },
  ]);
}

export function saveReminders(items: ReminderItem[]): void {
  localStorage.setItem(KEYS.reminders, JSON.stringify(items));
}

export function getNotifications(): NotificationEntry[] {
  return readOrSeed<NotificationEntry[]>(KEYS.notifications, [
    { id: 'notif-1', title: 'Deadline Approaching: Reliance Foundation UG', body: 'Application deadline is 2026-12-15. Ensure Class 12 marksheet & income proof are ready.', type: 'deadline', is_read: false, link: '/deadlines', created_at: '2026-11-29T08:00:00Z' },
    { id: 'notif-2', title: 'Verified Source Updated: PM-USP CSSS', body: 'Official NSP portal link and eligibility criteria verified.', type: 'verification', is_read: false, link: '/opportunities/opp-1', created_at: '2026-11-28T15:00:00Z' },
    { id: 'notif-3', title: 'New Message from TechNova Solutions', body: 'TechNova Solutions replied regarding your Frontend Engineering Intern application.', type: 'mentor', is_read: false, link: '/applications', created_at: '2026-11-28T12:00:00Z' },
    { id: 'notif-4', title: 'Urgent Deadline: TechNova Data Analytics Fellowship', body: 'Closes on 2026-12-04. Submit your SQL assessment before midnight.', type: 'deadline', is_read: true, link: '/opportunities/emp-opp-2', created_at: '2026-11-27T18:00:00Z' },
    { id: 'notif-5', title: 'Roadmap Week 1 Completed', body: 'Great progress! Continue to Week 2: Master SQL Joins & Aggregations.', type: 'system', is_read: true, link: '/roadmap', created_at: '2026-11-27T11:00:00Z' },
  ]);
}

export function saveNotifications(items: NotificationEntry[]): void {
  localStorage.setItem(KEYS.notifications, JSON.stringify(items));
  window.dispatchEvent(new Event('opportia-notifications-updated'));
}

export function getMentors(): MentorItem[] {
  return readOrSeed<MentorItem[]>(KEYS.mentors, [
    { id: 'm-1', name: 'Ananya Sharma', role: 'Software Engineer', organization: 'TCS Digital / NIT Alumni', expertise: ['Python', 'SQL', 'Git', 'Web Development'], languages: ['English', 'Hindi'], location: 'Jaipur / Virtual', availability: '3 slots / week', bio: 'First-generation B.Tech graduate helping tier-2/3 students build their first GitHub portfolio.', is_active: true },
    { id: 'm-2', name: 'Dr. Rajesh Verma', role: 'Scholarship & Research Advisor', organization: 'State University Faculty', expertise: ['NSP Scholarships', 'DST INSPIRE', 'PMRF', 'Research Writing'], languages: ['Hindi', 'English'], location: 'Lucknow / Virtual', availability: '2 slots / week', bio: 'Guides students on scholarship documentation, income/bonafide verification, and fellowships.', is_active: true },
    { id: 'm-3', name: 'Priya Nair', role: 'Product & Hackathon Mentor', organization: 'SIH Winner & Tech Lead', expertise: ['Smart India Hackathon', 'Problem Solving', 'Web Development'], languages: ['English', 'Malayalam'], location: 'Kochi / Virtual', availability: '2 slots / week', bio: 'Two-time SIH finalist mentoring student teams on MVP scoping and pitch decks.', is_active: true },
    { id: 'm-4', name: 'Vikram Patel', role: 'Data & Cloud Career Coach', organization: 'AICTE Industry Mentor', expertise: ['Data Analysis', 'SQL', 'Python'], languages: ['Hindi', 'Gujarati', 'English'], location: 'Surat / Virtual', availability: '4 slots / week', bio: 'Helps diploma and B.Tech students bridge skill gaps from NPTEL courses to paid internships.', is_active: true },
  ]);
}

export function saveMentors(items: MentorItem[]): void {
  localStorage.setItem(KEYS.mentors, JSON.stringify(items));
}

export function getMentorRequests(): MentorRequestItem[] {
  return readOrSeed<MentorRequestItem[]>(KEYS.mentorRequests, [
    { id: 'mr-1', mentor_id: 'm-1', mentor_name: 'Ananya Sharma', message: 'Looking for feedback on my GitHub portfolio for AICTE Tech Internship.', status: 'pending', requested_at: '2026-11-28T11:30:00Z' },
  ]);
}

export function saveMentorRequests(items: MentorRequestItem[]): void {
  localStorage.setItem(KEYS.mentorRequests, JSON.stringify(items));
}

export function getReports(): ReportItem[] {
  return readOrSeed<ReportItem[]>(KEYS.reports, [
    { id: 'rep-1', opportunity_id: 'opp-4', opportunity_title: 'Tata Capital Pankh Scholarship Programme', reason: 'Verify latest cycle opening date on official CSR page', status: 'open', created_at: '2026-11-28T14:00:00Z' },
  ]);
}

export function saveReports(items: ReportItem[]): void {
  localStorage.setItem(KEYS.reports, JSON.stringify(items));
}

// ---------- Messages (opportia_messages keyed by application_id) ----------
const DEFAULT_MESSAGES: Record<string, ThreadMessage[]> = {
  'app-3': [
    {
      id: 'msg-1',
      application_id: 'app-3',
      sender_role: 'employer',
      sender_name: 'TechNova Solutions',
      sender_email: 'employer@opportia.com',
      text: 'Hi Sachin! We reviewed your React & TypeScript portfolio for our Frontend Engineering Intern role. Are you available for a 30-minute technical chat this Thursday?',
      created_at: '2026-11-28T10:15:00Z',
      read_by_student: false,
      read_by_employer: true,
    },
    {
      id: 'msg-2',
      application_id: 'app-3',
      sender_role: 'student',
      sender_name: 'Sachin Verma',
      sender_email: 'sachinverma3374@gmail.com',
      text: 'Thank you! Yes, I am available Thursday after 2:00 PM IST.',
      created_at: '2026-11-28T11:05:00Z',
      read_by_student: true,
      read_by_employer: false,
    },
  ],
  'app-2': [
    {
      id: 'msg-3',
      application_id: 'app-2',
      sender_role: 'employer',
      sender_name: 'Google Open Source',
      sender_email: 'mentor@opensource.example.org',
      text: 'Congrats on getting shortlisted! Keep polishing your GSoC proposal timeline.',
      created_at: '2026-11-26T16:30:00Z',
      read_by_student: true,
      read_by_employer: true,
    },
  ],
};

export function getMessagesMap(): Record<string, ThreadMessage[]> {
  return readOrSeed<Record<string, ThreadMessage[]>>(KEYS.messages, DEFAULT_MESSAGES);
}

export function saveMessagesMap(map: Record<string, ThreadMessage[]>): void {
  localStorage.setItem(KEYS.messages, JSON.stringify(map));
  window.dispatchEvent(new Event('opportia-messages-updated'));
}

export function getThreadMessages(applicationId: string): ThreadMessage[] {
  return getMessagesMap()[applicationId] ?? [];
}

export function sendThreadMessage(params: {
  application_id: string;
  sender_role: 'student' | 'employer';
  sender_name: string;
  sender_email: string;
  text: string;
}): ThreadMessage[] {
  const map = getMessagesMap();
  const thread = map[params.application_id] ?? [];
  const nextMsg: ThreadMessage = {
    id: `msg-${Date.now()}`,
    application_id: params.application_id,
    sender_role: params.sender_role,
    sender_name: params.sender_name,
    sender_email: params.sender_email,
    text: params.text.trim(),
    created_at: new Date().toISOString(),
    read_by_student: params.sender_role === 'student',
    read_by_employer: params.sender_role === 'employer',
    flagged: false,
  };
  const updated = [...thread, nextMsg];
  map[params.application_id] = updated;
  saveMessagesMap(map);
  return updated;
}

export function markThreadRead(applicationId: string, role: 'student' | 'employer'): void {
  const map = getMessagesMap();
  const thread = map[applicationId];
  if (!thread) return;
  let changed = false;
  map[applicationId] = thread.map((m) => {
    if (role === 'student' && !m.read_by_student) {
      changed = true;
      return { ...m, read_by_student: true };
    }
    if (role === 'employer' && !m.read_by_employer) {
      changed = true;
      return { ...m, read_by_employer: true };
    }
    return m;
  });
  if (changed) saveMessagesMap(map);
}

export function toggleFlagMessage(applicationId: string, messageId: string): void {
  const map = getMessagesMap();
  const thread = map[applicationId] ?? [];
  map[applicationId] = thread.map((m) =>
    m.id === messageId ? { ...m, flagged: !m.flagged } : m
  );
  saveMessagesMap(map);
}

// ---------- Employer Profile (opportia_employer_profile) ----------
export function getEmployerProfile(): EmployerProfile {
  return readOrSeed<EmployerProfile>(KEYS.employerProfile, {
    company_name: 'TechNova Solutions',
    website: 'https://technova.example.com',
    industry: 'Software & Cloud Engineering',
    location: 'Bengaluru, Karnataka',
    description:
      'TechNova Solutions is a product engineering company offering paid internships, analytics fellowships, and campus hackathons for Indian students.',
    contact_email: 'employer@opportia.com',
  });
}

export function saveEmployerProfile(profile: EmployerProfile): void {
  localStorage.setItem(KEYS.employerProfile, JSON.stringify(profile));
}

// ---------- Recently Viewed (opportia_viewed) ----------
export function getViewedOpportunities(): ViewedItem[] {
  try {
    const raw = localStorage.getItem(KEYS.viewed);
    return raw ? (JSON.parse(raw) as ViewedItem[]) : [];
  } catch {
    return [];
  }
}

export function recordViewedOpportunity(opportunityId: string): void {
  const list = getViewedOpportunities().filter((v) => v.opportunity_id !== opportunityId);
  list.unshift({ opportunity_id: opportunityId, viewed_at: new Date().toISOString() });
  localStorage.setItem(KEYS.viewed, JSON.stringify(list.slice(0, 10)));
}
