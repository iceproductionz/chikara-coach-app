export type ToolCardKind = 'achievement' | 'plan' | 'memory';

export interface ToolCard {
  kind: ToolCardKind;
  kicker: string; // e.g. "ACHIEVEMENT SAVED"
  title: string;
  /** Career sub-screen the card deep-links to */
  link: 'overview' | 'goals' | 'activity' | 'influence';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'coach';
  text: string;
  at: number; // epoch ms
  tool?: ToolCard;
  streaming?: boolean;
}

export type FocusTemplateId =
  | 'promotion'
  | 'interview'
  | 'salary'
  | 'ninety-day'
  | 'difficult-conversation'
  | 'custom';

export interface FocusTemplate {
  id: FocusTemplateId;
  name: string;
  description: string;
  objective: string;
  opener: string;
}

export interface Chat {
  id: string;
  kind: 'main' | 'focus';
  title: string;
  objective?: string;
  status: 'active' | 'archived';
  createdAt: number;
  lastActivityAt: number;
}

export type GoalStatus = 'in-progress' | 'draft' | 'completed';

export interface Goal {
  id: string;
  title: string;
  status: GoalStatus;
  /** 0..1 */
  progress: number;
  due?: string;
  evidenceCount: number;
}

export interface Achievement {
  id: string;
  title: string;
  meta: string; // e.g. "Saved via chat · this week"
  tags: string[];
  monthLabel: string; // e.g. "July"
  at: number;
}

export type ContactGroup = 'Manager' | 'Executive' | 'Peer' | 'Cross-functional';
export type ContactBadge = 'Supporter' | 'Gatekeeper' | 'Mentor' | 'Neutral';

export interface Contact {
  id: string;
  name: string;
  role: string;
  group: ContactGroup;
  badge: ContactBadge;
  /** 0..1 */
  confidence: number;
}

export interface JourneyEntry {
  id: string;
  title: string;
  meta: string;
  at: number;
}

export interface CareerProfile {
  name: string;
  currentRole: string;
  targetRole: string;
  summary: string;
  /** 0..100 */
  readiness: number;
  winsThisQuarter: number;
  weeksToReview: number;
  goals: Goal[];
  achievements: Achievement[];
  contacts: Contact[];
  journey: JourneyEntry[];
}
