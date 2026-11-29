import type { UserRole } from '../types/auth';

export interface MockUser {
  id: string;
  email: string;
  role: UserRole;
  name: string;
}

const USER_STORAGE_KEY = 'opportia_user';
const REGISTERED_USERS_KEY = 'opportia_registered_users';

interface StoredCredential {
  email: string;
  password: string;
  role: UserRole;
  name: string;
}

const DEMO_ACCOUNTS: StoredCredential[] = [
  {
    email: 'sachinverma3374@gmail.com',
    password: 'user@123',
    role: 'student',
    name: 'Sachin Verma',
  },
  {
    email: 'admin@opportia.com',
    password: 'admin@123',
    role: 'admin',
    name: 'OPPORTIA Admin',
  },
];

function getRegisteredUsers(): StoredCredential[] {
  try {
    const raw = localStorage.getItem(REGISTERED_USERS_KEY);
    return raw ? (JSON.parse(raw) as StoredCredential[]) : [];
  } catch {
    return [];
  }
}

export function getStoredUser(): MockUser | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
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
  const allAccounts = [...DEMO_ACCOUNTS, ...getRegisteredUsers()];
  const match = allAccounts.find(
    (acc) => acc.email.toLowerCase() === normalizedEmail && acc.password === password
  );

  if (!match) {
    return { error: 'Invalid email or password. Try one of the demo accounts.' };
  }

  const user: MockUser = {
    id: `local-${match.role}-${normalizedEmail}`,
    email: match.email,
    role: match.role,
    name: match.name,
  };
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  return { user };
}

export function registerWithMockAuth(
  name: string,
  email: string,
  password: string
): { user?: MockUser; error?: string } {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = [...DEMO_ACCOUNTS, ...getRegisteredUsers()].find(
    (acc) => acc.email.toLowerCase() === normalizedEmail
  );
  if (existing) {
    return { error: 'An account with this email already exists. Please log in.' };
  }

  const newCred: StoredCredential = {
    email: normalizedEmail,
    password,
    role: 'student',
    name: name.trim(),
  };

  const registered = getRegisteredUsers();
  registered.push(newCred);
  localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(registered));

  const user: MockUser = {
    id: `local-student-${normalizedEmail}`,
    email: newCred.email,
    role: 'student',
    name: newCred.name,
  };
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  return { user };
}

export function logoutMockAuth(): void {
  localStorage.removeItem(USER_STORAGE_KEY);
}
