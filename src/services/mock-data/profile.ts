import type { CareerProfile } from '@/types/domain';

import { seedAchievements } from './achievements';
import { seedContacts } from './contacts';
import { seedGoals } from './goals';
import { seedJourney } from './journey';

// Seed data mirrors the approved prototype (docs/features/ui/10). Replaced by
// career-profile + chat reads from the API in Phase 2.
export function seedProfile(name: string): CareerProfile {
  return {
    name,
    currentRole: 'Senior Engineer',
    targetRole: 'Staff Engineer',
    summary: 'Strong delivery record; the promotion gap is executive visibility.',
    readiness: 68,
    winsThisQuarter: 4,
    weeksToReview: 6,
    goals: seedGoals(),
    achievements: seedAchievements(),
    contacts: seedContacts(),
    journey: seedJourney(),
  };
}
