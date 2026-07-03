import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  isAuthenticated: boolean;
  user: {
    name: string;
    email: string;
    avatar?: string | null;
  } | null;
  login: (email: string, name?: string) => void;
  loginWithFirebaseUser: (user: { displayName: string | null; email: string | null; photoURL: string | null }) => void;
  logout: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      login: (email, name) => set({ isAuthenticated: true, user: { name: name ?? 'Alex Creator', email } }),
      loginWithFirebaseUser: (fbUser) =>
        set({
          isAuthenticated: true,
          user: {
            name: fbUser.displayName ?? 'Creator',
            email: fbUser.email ?? '',
            avatar: fbUser.photoURL,
          },
        }),
      logout: () => set({ isAuthenticated: false, user: null }),
    }),
    {
      name: 'bromato-auth',
    }
  )
);