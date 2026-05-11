import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types';

interface AuthState {
  users: User[];
  currentUser: User | null;
  mfaPending: boolean;
  mfaPendingUserId: string | null;
  register: (input: Omit<User, 'id' | 'createdAt' | 'mfaCode'>) => { ok: boolean; error?: string };
  login: (email: string, password: string) => { ok: boolean; requiresMfa?: boolean; error?: string };
  verifyMfa: (code: string) => { ok: boolean; error?: string };
  logout: () => void;
  updateProfile: (updates: Partial<Pick<User, 'firstName' | 'lastName' | 'phone' | 'mfaEnabled'>>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      users: [],
      currentUser: null,
      mfaPending: false,
      mfaPendingUserId: null,

      register: (input) => {
        const { users } = get();
        const existing = users.find((u) => u.email === input.email);
        if (existing) {
          return { ok: false, error: 'Email already registered' };
        }
        const newUser: User = {
          ...input,
          id: crypto.randomUUID(),
          createdAt: new Date(),
          mfaCode: null,
        };
        set((state) => ({
          users: [...state.users, newUser],
          currentUser: newUser,
        }));
        return { ok: true };
      },

      login: (email, password) => {
        const { users } = get();
        const user = users.find((u) => u.email === email && u.password === password);
        if (!user) {
          return { ok: false, error: 'Invalid credentials' };
        }
        if (user.mfaEnabled) {
          const mfaCode = String(Math.floor(100000 + Math.random() * 900000));
          set((state) => ({
            mfaPending: true,
            mfaPendingUserId: user.id,
            users: state.users.map((u) => (u.id === user.id ? { ...u, mfaCode } : u)),
          }));
          return { ok: true, requiresMfa: true };
        }
        set({ currentUser: user });
        return { ok: true };
      },

      verifyMfa: (code) => {
        const { users, mfaPendingUserId } = get();
        const user = users.find((u) => u.id === mfaPendingUserId);
        if (!user) {
          return { ok: false, error: 'Invalid MFA code' };
        }
        if (user.mfaCode !== code) {
          return { ok: false, error: 'Invalid MFA code' };
        }
        set({
          currentUser: user,
          mfaPending: false,
          mfaPendingUserId: null,
        });
        return { ok: true };
      },

      logout: () => {
        set({ currentUser: null, mfaPending: false, mfaPendingUserId: null });
      },

      updateProfile: (updates) => {
        const { currentUser } = get();
        if (!currentUser) return;
        const updated = { ...currentUser, ...updates };
        set((state) => ({
          currentUser: updated,
          users: state.users.map((u) => (u.id === updated.id ? updated : u)),
        }));
      },
    }),
    { name: 'mediconnect-auth' }
  )
);
