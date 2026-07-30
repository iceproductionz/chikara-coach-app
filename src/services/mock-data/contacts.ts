import type { Contact } from '@/types/domain';

let idCounter = 0;
const nextId = () => `contact-${Date.now().toString(36)}-${++idCounter}`;

// Seed data mirrors the approved prototype (docs/features/ui/10). Replaced by
// a career-profile read from the API in Phase 2.
export function seedContacts(): Contact[] {
  return [
    { id: nextId(), name: 'Jordan Lee', role: 'Engineering Manager', group: 'Manager', badge: 'Supporter', confidence: 0.85 },
    { id: nextId(), name: 'Priya Shah', role: 'VP Engineering', group: 'Executive', badge: 'Supporter', confidence: 0.7 },
    { id: nextId(), name: 'Marcus Webb', role: 'CTO', group: 'Executive', badge: 'Neutral', confidence: 0.4 },
    { id: nextId(), name: 'Sofia Reyes', role: 'Staff Engineer', group: 'Peer', badge: 'Mentor', confidence: 0.75 },
    { id: nextId(), name: 'Tom Okafor', role: 'Product Lead', group: 'Cross-functional', badge: 'Supporter', confidence: 0.65 },
    { id: nextId(), name: 'Dana Kim', role: 'Design Director', group: 'Cross-functional', badge: 'Neutral', confidence: 0.5 },
  ];
}
