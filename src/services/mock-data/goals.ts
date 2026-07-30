import type { Goal } from '@/types/domain';

let idCounter = 0;
const nextId = () => `goal-${Date.now().toString(36)}-${++idCounter}`;

// Seed data mirrors the approved prototype (docs/features/ui/10). Replaced by
// a career-profile read from the API in Phase 2.
export function seedGoals(): Goal[] {
  return [
    {
      id: nextId(),
      title: 'Secure two exec sponsors',
      status: 'in-progress',
      progress: 0.5,
      due: 'Due 28 Feb',
      evidenceCount: 1,
    },
    {
      id: nextId(),
      title: 'Publish platform strategy doc',
      status: 'in-progress',
      progress: 0.3,
      due: 'Due 14 Feb',
      evidenceCount: 0,
    },
    {
      id: nextId(),
      title: 'Capture 6 STAR achievements',
      status: 'in-progress',
      progress: 4 / 6,
      due: 'Review season',
      evidenceCount: 4,
    },
    {
      id: nextId(),
      title: 'Mentor a mid-level engineer',
      status: 'draft',
      progress: 0,
      evidenceCount: 0,
    },
    {
      id: nextId(),
      title: 'Lead incident-review overhaul',
      status: 'completed',
      progress: 1,
      evidenceCount: 2,
    },
  ];
}
