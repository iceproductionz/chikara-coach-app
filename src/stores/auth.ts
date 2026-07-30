import { create } from 'zustand';

export type Plan = 'trial' | 'individual' | 'org';

export interface Session {
  user: { name: string; username: string };
  tenant: { slug: string; name: string } | null;
  plan: Plan;
  trialEndsAt?: number;
}

interface AuthState {
  session: Session | null;
  /** Individual user who authenticated but hasn't passed the paywall yet. */
  pendingUser: { name: string; username: string } | null;
  signInIndividual: (username: string) => void;
  signInOrg: (slug: string, username: string) => void;
  startTrial: () => void;
  signOut: () => void;
}

// Mock auth for the prototype phase: accepts any credentials and derives a
// display name from the username. Swapped for POST /v1/auth/credentials and
// POST /v1/auth/tenant/credentials when the API endpoints land (docs/features/ui/05).
function displayName(username: string) {
  const base = username.split('@')[0].replace(/[._-]+/g, ' ').trim();
  if (!base) return 'Alex Morgan';
  return base
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function orgName(slug: string) {
  const base = slug.replace(/[._-]+/g, ' ').trim();
  return base ? base.charAt(0).toUpperCase() + base.slice(1) : 'Organisation';
}

const TRIAL_DAYS = 3;

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  pendingUser: null,

  signInIndividual: (username) =>
    set({ pendingUser: { name: displayName(username), username } }),

  signInOrg: (slug, username) =>
    set({
      pendingUser: null,
      session: {
        user: { name: displayName(username), username },
        tenant: { slug, name: orgName(slug) },
        plan: 'org',
      },
    }),

  startTrial: () => {
    const pending = get().pendingUser;
    if (!pending) return;
    set({
      pendingUser: null,
      session: {
        user: pending,
        tenant: null,
        plan: 'trial',
        trialEndsAt: Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000,
      },
    });
  },

  signOut: () => set({ session: null, pendingUser: null }),
}));

export function trialDaysLeft(session: Session): number {
  if (!session.trialEndsAt) return 0;
  return Math.max(0, Math.ceil((session.trialEndsAt - Date.now()) / (24 * 60 * 60 * 1000)));
}
