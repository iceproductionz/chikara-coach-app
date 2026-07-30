import type { JourneyEntry } from '@/types/domain';

let idCounter = 0;
const nextId = () => `journey-${Date.now().toString(36)}-${++idCounter}`;

// Seed data mirrors the approved prototype (docs/features/ui/10). Replaced by
// a career-profile read from the API in Phase 2.
export function seedJourney(): JourneyEntry[] {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  return [
    { id: nextId(), title: 'Goal completed — Lead incident-review overhaul', meta: 'Last week', at: now - 7 * day },
    { id: nextId(), title: 'Endorsement — Priya Shah backed your strategy doc', meta: '2 weeks ago', at: now - 14 * day },
    { id: nextId(), title: 'Focus summary — Interview prep (archived)', meta: '3 weeks ago', at: now - 21 * day },
  ];
}
