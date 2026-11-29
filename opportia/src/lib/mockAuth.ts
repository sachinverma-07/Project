import { DEMO_USERS } from '../data/users';
import type { UserRole } from '../types/auth';

export interface MockUser {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  phone?: string;
}

export interface StoredAccount {
  id: string;
  email: string;
  password: string;
  role: UserRole;
  name: string;
  phone?: string;
  suspended?: boolean;
  created_at: string;
}

const SESSION_STORAGE_KEY = 'opportia_session';
const LEGACY_USER_KEY = 'opportia_user';
const USERS_STORAGE_KEY = 'opportia_users';

export function getAllUsers(): StoredAccount[] {
  let stored: StoredAccount[] = [];
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (raw) stored = JSON.parse(raw) as StoredAccount[];
  } catch {
    stored = [];
  }

  // Always ensure pre-seeded demo accounts exist even after storage clear
  const byEmail = new Map(stored.map((u) => [u.email.toLowerCase(), u]));
  let changed = false;
  for (const demo of DEMO_USERS) {
    const key = demo.email.toLowerCase();
    if (!byEmail.has(key)) {
      byEmail.set(key, {
        id: demo.id,
        email: demo.email,
        password: demo.password,
        role: demo.role,
        name: demo.name,
        phone: demo.phone,
        suspended: false,
        created_at: '2026-11-01T10:00:00.000Z',
      });
      changed = true;
    }
  }
  const merged = Array.from(byEmail.values());
  if (changed || stored.length === 0) {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(merged));
  }
  return merged;
}

export function saveAllUsers(users: StoredAccount[]): void {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

export function getStoredUser(): MockUser | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY) || localStorage.getItem(LEGACY_USER_KEY);
    return raw ? (JSON.parse(raw) as MockUser) : null;
  } catch {
    return null;
  }
}

export function loginWithMockAuth(
  email: string,
  password: string
): { user?: MockUser; error?: string } {
  const normalizedEmail = email.trim().toLowerCase();
  const allAccounts = getAllUsers();
  const match = allAccounts.find(
    (acc) => acc.email.toLowerCase() === normalizedEmail && acc.password === password
  );

  if (!match) {
    return { error: 'Incorrect email or password.' };
  }

  if (match.suspended) {
    return { error: 'This account has been suspended by an administrator.' };
  }

  const user: MockUser = {
    id: match.id,
    email: match.email,
    role: match.role,
    name: match.name,
    phone: match.phone,
  };
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
  return { user };
}

export function registerWithMockAuth(
  name: string,
  email: string,
  password: string,
  role: 'student' | 'employer' = 'student',
  phone?: string
): { user?: MockUser; error?: string } {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = getAllUsers().find((acc) => acc.email.toLowerCase() === normalizedEmail);
  if (existing) {
    return { error: 'An account with this email already exists. Please log in.' };
  }

  const newAccount: StoredAccount = {
    id: `local-${role}-${normalizedEmail}`,
    email: normalizedEmail,
    password,
    role,
    name: name.trim(),
    phone: phone?.trim(),
    suspended: false,
    created_at: new Date().toISOString(),
  };

  const all = getAllUsers();
  all.push(newAccount);
  saveAllUsers(all);

  const user: MockUser = {
    id: newAccount.id,
    email: newAccount.email,
    role: newAccount.role,
    name: newAccount.name,
    phone: newAccount.phone,
  };
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
  return { user };
}

export function logoutMockAuth(): void {
  localStorage.removeItem(SESSION_STORAGE_KEY);
  localStorage.removeItem(LEGACY_USER_KEY);
}
