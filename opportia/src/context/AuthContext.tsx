import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  getStoredUser,
  loginWithMockAuth,
  logoutMockAuth,
  registerWithMockAuth,
  type MockUser,
} from '../lib/mockAuth';
import type { ProfileRow, StudentProfileRow, StudentSkillRow, UserRole } from '../types/auth';

const PROFILE_STORAGE_KEY = 'opportia_profile';
const SKILLS_STORAGE_KEY = 'opportia_skills';

interface LocalProfilePayload {
  profile: ProfileRow;
  studentProfile: StudentProfileRow;
}

interface AuthContextValue {
  user: MockUser | null;
  profile: ProfileRow | null;
  studentProfile: StudentProfileRow | null;
  skills: StudentSkillRow[];
  role: UserRole;
  loading: boolean;
  login: (email: string, password: string) => { ok: boolean; role?: UserRole; error?: string };
  register: (name: string, email: string, password: string) => { ok: boolean; error?: string };
  refreshUserData: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readLocalProfile(user: MockUser | null): LocalProfilePayload | null {
  if (!user) return null;
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as LocalProfilePayload;
    }
  } catch {
    // ignore
  }
  const now = new Date().toISOString();
  return {
    profile: {
      id: user.id,
      role: user.role,
      full_name: user.name,
      email: user.email,
      phone: null,
      avatar_url: null,
      onboarding_completed: true,
      created_at: now,
      updated_at: now,
    },
    studentProfile: {
      id: `sp-${user.id}`,
      user_id: user.id,
      education_level: null,
      institution: null,
      course: null,
      academic_year: null,
      graduation_year: null,
      location: null,
      state: null,
      career_goal: null,
      preferred_categories: [],
      income_bracket: 'prefer_not_to_say',
      social_category: 'prefer_not_to_say',
      gender: 'prefer_not_to_say',
      date_of_birth: null,
      profile_completion: 15,
      created_at: now,
      updated_at: now,
    },
  };
}

function readLocalSkills(): StudentSkillRow[] {
  try {
    const raw = localStorage.getItem(SKILLS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StudentSkillRow[]) : [];
  } catch {
    return [];
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<MockUser | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfileRow | null>(null);
  const [skills, setSkills] = useState<StudentSkillRow[]>([]);
  const [loading, setLoading] = useState(true);

  const syncFromStorage = (activeUser: MockUser | null) => {
    setUser(activeUser);
    if (!activeUser) {
      setProfile(null);
      setStudentProfile(null);
      setSkills([]);
      return;
    }
    const localProf = readLocalProfile(activeUser);
    setProfile(localProf?.profile ?? null);
    setStudentProfile(localProf?.studentProfile ?? null);
    setSkills(readLocalSkills());
  };

  useEffect(() => {
    const stored = getStoredUser();
    syncFromStorage(stored);
    setLoading(false);
  }, []);

  const login = (email: string, password: string) => {
    const res = loginWithMockAuth(email, password);
    if (res.error || !res.user) {
      return { ok: false, error: res.error || 'Login failed' };
    }
    syncFromStorage(res.user);
    return { ok: true, role: res.user.role };
  };

  const register = (name: string, email: string, password: string) => {
    const res = registerWithMockAuth(name, email, password);
    if (res.error || !res.user) {
      return { ok: false, error: res.error || 'Registration failed' };
    }
    // Reset profile for new registration so onboarding starts fresh
    localStorage.removeItem(PROFILE_STORAGE_KEY);
    localStorage.removeItem(SKILLS_STORAGE_KEY);
    const now = new Date().toISOString();
    const initialPayload: LocalProfilePayload = {
      profile: {
        id: res.user.id,
        role: 'student',
        full_name: res.user.name,
        email: res.user.email,
        phone: null,
        avatar_url: null,
        onboarding_completed: false,
        created_at: now,
        updated_at: now,
      },
      studentProfile: {
        id: `sp-${res.user.id}`,
        user_id: res.user.id,
        education_level: null,
        institution: null,
        course: null,
        academic_year: null,
        graduation_year: null,
        location: null,
        state: null,
        career_goal: null,
        preferred_categories: [],
        income_bracket: 'prefer_not_to_say',
        social_category: 'prefer_not_to_say',
        gender: 'prefer_not_to_say',
        date_of_birth: null,
        profile_completion: 10,
        created_at: now,
        updated_at: now,
      },
    };
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(initialPayload));
    syncFromStorage(res.user);
    return { ok: true };
  };

  const refreshUserData = async () => {
    syncFromStorage(getStoredUser());
  };

  const signOut = async () => {
    logoutMockAuth();
    syncFromStorage(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        studentProfile,
        skills,
        role: user?.role ?? 'student',
        loading,
        login,
        register,
        refreshUserData,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
