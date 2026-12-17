import { setAdminAuth } from './adminStore.ts';
import type { Language } from '../types/index.ts';

export type UserRole = 'admin' | 'user';

export interface AuthUser {
  id: string;
  name: string;
  nameLocal?: string;
  phone: string;
  email?: string;
  role: UserRole;
  businessType?: string;
  businessName?: string;
  district?: string;
  state?: string;
  location?: string;
  language?: Language;
  createdAt: string;
  avatar?: string;
}

export interface RegisterUserData {
  name: string;
  nameLocal?: string;
  phone: string;
  password: string;
  businessType: string;
  businessName: string;
  district: string;
  state: string;
  language?: Language;
}

interface StoredUserAccount extends AuthUser {
  passwordHash: string;
}

const STORAGE_KEYS = {
  SESSION: 'arthsaarthi_auth_session',
  USERS: 'arthsaarthi_registered_users',
};

// Hardcoded Master Admin account as per requirement
export const MASTER_ADMIN_CREDENTIALS = {
  phone: '9182248788',
  password: '123456',
};

export const MASTER_ADMIN_USER: AuthUser = {
  id: 'usr_admin_master',
  name: 'Ananya Rao',
  nameLocal: 'అనన్య రావు',
  phone: '9182248788',
  email: 'admin@udyamvaani.gov.in',
  role: 'admin',
  businessType: 'Government Administration',
  businessName: 'UdyamVaani Admin Command Center',
  district: 'East Godavari',
  state: 'Andhra Pradesh',
  location: 'Rajahmundry HQ',
  language: 'te',
  createdAt: '2026-01-01',
  avatar: 'AR',
};

// Default Demo User (Lakshmi Devi)
export const DEFAULT_DEMO_USER: AuthUser = {
  id: 'usr_lakshmi_001',
  name: 'Lakshmi Devi',
  nameLocal: 'లక్ష్మీ దేవి',
  phone: '9876543210',
  email: 'lakshmi.devi@example.com',
  role: 'user',
  businessType: 'Dairy',
  businessName: 'Lakshmi Dairy Farm',
  district: 'East Godavari',
  state: 'Andhra Pradesh',
  location: 'Rajahmundry',
  language: 'te',
  createdAt: '2026-02-15',
  avatar: 'LD',
};

// Seed initial registered users
const INITIAL_USERS: StoredUserAccount[] = [
  {
    ...DEFAULT_DEMO_USER,
    passwordHash: '123456',
  },
  {
    id: 'usr_ramesh_002',
    name: 'Ramesh Kumar',
    nameLocal: 'రమేష్ కుమార్',
    phone: '9848012345',
    email: 'ramesh.kirana@example.com',
    role: 'user',
    businessType: 'Kirana Store',
    businessName: 'Kumar Provision Stores',
    district: 'West Godavari',
    state: 'Andhra Pradesh',
    location: 'Eluru',
    language: 'te',
    createdAt: '2026-03-10',
    passwordHash: '123456',
    avatar: 'RK',
  },
];

function getStoredUsers(): StoredUserAccount[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
      return INITIAL_USERS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_USERS;
  }
}

function saveStoredUsers(users: StoredUserAccount[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  } catch (err) {
    console.error('Failed to save registered users in localStorage', err);
  }
}

export function getCurrentUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setCurrentUser(user: AuthUser | null): void {
  try {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user));
      // If the authenticated user is an admin, sync with adminStore
      if (user.role === 'admin') {
        setAdminAuth({
          name: user.name,
          email: user.email || `${user.phone}@udyamvaani.gov.in`,
          role: 'Super Administrator',
          department: 'Scheme Verification & Operations Team',
          status: 'Verified Administrator',
          avatar: user.avatar || 'AD',
        });
      }
    } else {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
      setAdminAuth(null);
    }
    window.dispatchEvent(new CustomEvent('arthsaarthi_auth_change', { detail: user }));
  } catch (err) {
    console.error('Failed to persist auth session', err);
  }
}

export function subscribeAuth(callback: (user: AuthUser | null) => void): () => void {
  const handler = (e: any) => callback(e.detail ?? getCurrentUser());
  window.addEventListener('arthsaarthi_auth_change', handler);
  return () => window.removeEventListener('arthsaarthi_auth_change', handler);
}

export function isAdmin(): boolean {
  const user = getCurrentUser();
  return user?.role === 'admin';
}

export function isUser(): boolean {
  const user = getCurrentUser();
  return user?.role === 'user';
}

export interface LoginResult {
  success: boolean;
  user?: AuthUser;
  role?: UserRole;
  error?: string;
}

function normalizePhone(val: string): string {
  const digits = val.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits || val.replace(/\s+/g, '').toLowerCase();
}

export function login(identifier: string, password: string): LoginResult {
  const cleanId = normalizePhone(identifier);
  const cleanPass = password.trim();

  if (!identifier.trim() || !cleanPass) {
    return { success: false, error: 'Please enter both phone/email and password.' };
  }

  // 1. Check Master Admin credentials (9182248788 / 123456)
  if (
    (cleanId === MASTER_ADMIN_CREDENTIALS.phone || cleanId === '9182248788' || cleanId === 'admin@udyamvaani.gov.in' || identifier.trim().toLowerCase() === 'admin@udyamvaani.gov.in') &&
    cleanPass === MASTER_ADMIN_CREDENTIALS.password
  ) {
    const adminUser: AuthUser = {
      ...MASTER_ADMIN_USER,
    };
    setCurrentUser(adminUser);
    return {
      success: true,
      user: adminUser,
      role: 'admin',
    };
  }

  // 2. Check Registered Users from localStorage
  const registeredUsers = getStoredUsers();
  const matchedUser = registeredUsers.find(
    u => (u.phone.replace(/\s+/g, '') === cleanId || u.email?.toLowerCase() === cleanId.toLowerCase()) &&
         u.passwordHash === cleanPass
  );

  if (matchedUser) {
    const sessionUser: AuthUser = {
      id: matchedUser.id,
      name: matchedUser.name,
      nameLocal: matchedUser.nameLocal,
      phone: matchedUser.phone,
      email: matchedUser.email,
      role: matchedUser.role || 'user',
      businessType: matchedUser.businessType,
      businessName: matchedUser.businessName,
      district: matchedUser.district,
      state: matchedUser.state,
      location: matchedUser.location,
      language: matchedUser.language,
      createdAt: matchedUser.createdAt,
      avatar: matchedUser.avatar,
    };
    setCurrentUser(sessionUser);
    return {
      success: true,
      user: sessionUser,
      role: sessionUser.role,
    };
  }

  // 3. Fallback for demo phone (Lakshmi: 9876543210 with 123456 or 1234)
  if (cleanId === '9876543210' && (cleanPass === '123456' || cleanPass === '1234')) {
    const demoUser = { ...DEFAULT_DEMO_USER };
    setCurrentUser(demoUser);
    return {
      success: true,
      user: demoUser,
      role: 'user',
    };
  }

  return {
    success: false,
    error: 'Invalid mobile number or password. Please check your credentials or register a new account.',
  };
}

export function registerUser(data: RegisterUserData): LoginResult {
  const cleanPhone = data.phone.replace(/\s+/g, '').replace(/[-+]/g, '').trim();

  if (!data.name.trim()) {
    return { success: false, error: 'Full name is required.' };
  }
  if (!cleanPhone || cleanPhone.length < 10) {
    return { success: false, error: 'Valid 10-digit mobile number is required.' };
  }
  if (!data.password || data.password.length < 4) {
    return { success: false, error: 'Password must be at least 4 characters long.' };
  }

  // Check if admin phone number is attempted for user registration
  if (cleanPhone === MASTER_ADMIN_CREDENTIALS.phone) {
    return { success: false, error: 'This number is reserved for Administrative access.' };
  }

  const existingUsers = getStoredUsers();
  const phoneExists = existingUsers.some(u => u.phone.replace(/\s+/g, '') === cleanPhone);

  if (phoneExists) {
    return { success: false, error: 'An account with this mobile number already exists. Please sign in.' };
  }

  const initials = data.name
    .split(' ')
    .map(p => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U';

  const newUser: StoredUserAccount = {
    id: `usr_${Date.now()}`,
    name: data.name.trim(),
    nameLocal: data.nameLocal?.trim(),
    phone: cleanPhone,
    role: 'user',
    businessType: data.businessType || 'General Business',
    businessName: data.businessName.trim() || `${data.name}'s Business`,
    district: data.district || 'East Godavari',
    state: data.state || 'Andhra Pradesh',
    location: `${data.district || 'East Godavari'}, ${data.state || 'AP'}`,
    language: data.language || 'te',
    createdAt: new Date().toISOString().split('T')[0],
    passwordHash: data.password.trim(),
    avatar: initials,
  };

  const updatedUsers = [newUser, ...existingUsers];
  saveStoredUsers(updatedUsers);

  // Auto-login registered user
  const sessionUser: AuthUser = {
    id: newUser.id,
    name: newUser.name,
    nameLocal: newUser.nameLocal,
    phone: newUser.phone,
    role: 'user',
    businessType: newUser.businessType,
    businessName: newUser.businessName,
    district: newUser.district,
    state: newUser.state,
    location: newUser.location,
    language: newUser.language,
    createdAt: newUser.createdAt,
    avatar: newUser.avatar,
  };

  setCurrentUser(sessionUser);

  return {
    success: true,
    user: sessionUser,
    role: 'user',
  };
}

export function logout(): void {
  setCurrentUser(null);
}
