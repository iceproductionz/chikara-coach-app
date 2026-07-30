import type { Achievement } from '@/types/domain';

let idCounter = 0;
const nextId = () => `achievement-${Date.now().toString(36)}-${++idCounter}`;

// Seed data mirrors the approved prototype (docs/features/ui/10). Replaced by
// a career-profile read from the API in Phase 2.
export function seedAchievements(): Achievement[] {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  return [
    {
      id: nextId(),
      title: 'Cut deploy times 40% with pipeline rebuild',
      meta: 'Saved via chat · this week',
      tags: ['Execution', 'Impact'],
      monthLabel: 'This month',
      at: now - 2 * day,
    },
    {
      id: nextId(),
      title: 'Led cross-team auth migration, zero downtime',
      meta: 'Saved via chat · 2 weeks ago',
      tags: ['Leadership'],
      monthLabel: 'This month',
      at: now - 14 * day,
    },
    {
      id: nextId(),
      title: 'Mentored two engineers to promotion-ready',
      meta: 'Saved via chat · last month',
      tags: ['Mentorship'],
      monthLabel: 'Last month',
      at: now - 35 * day,
    },
    {
      id: nextId(),
      title: 'Presented platform vision to engineering all-hands',
      meta: 'Saved via chat · last month',
      tags: ['Visibility', 'Communication'],
      monthLabel: 'Last month',
      at: now - 45 * day,
    },
  ];
}
