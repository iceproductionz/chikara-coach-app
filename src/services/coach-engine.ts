import type { CareerProfile, FocusTemplate, ToolCard } from '@/types/domain';

// Simulated coach for the prototype phase. Mirrors the intent routing of the
// approved hi-fi prototype (docs/features/ui/10 §3): readiness/promo → status
// summary; win/log/achievement → STAR prompt then capture; next/step/gap →
// 3-step plan tool card. Replaced by the streamed LLM endpoint
// POST /v1/coach/chats/{ref}/messages when the API lands.

export interface CoachTurn {
  text: string;
  tool?: ToolCard;
  effect?: 'await-win' | 'capture-win' | 'save-plan';
}

export const FOCUS_TEMPLATES: FocusTemplate[] = [
  {
    id: 'promotion',
    name: 'Promotion case',
    description: 'Build the evidence and narrative for your next level',
    objective: 'Build a compelling promotion case for the next review cycle',
    opener:
      "Let's build your promotion case. First: what's the single strongest piece of evidence you have right now that you're already operating at the next level?",
  },
  {
    id: 'interview',
    name: 'Interview prep',
    description: 'Practise stories and answers for a specific role',
    objective: 'Prepare for upcoming interviews with sharp STAR stories',
    opener:
      "Interview prep it is. Which role or company are we preparing for, and when's the interview?",
  },
  {
    id: 'salary',
    name: 'Salary negotiation',
    description: 'Prepare your number, evidence and script',
    objective: 'Prepare a confident, evidence-backed salary negotiation',
    opener:
      "Let's get you paid properly. What's the situation — new offer, review cycle, or a raise you want to initiate?",
  },
  {
    id: 'ninety-day',
    name: 'New-role 90-day plan',
    description: 'Land well and build early momentum',
    objective: 'Design a 90-day plan for a strong start in a new role',
    opener:
      'Congratulations on the new role. What does success at day 90 look like from your manager’s point of view?',
  },
  {
    id: 'difficult-conversation',
    name: 'Difficult conversation',
    description: 'Plan a hard conversation with a colleague or manager',
    objective: 'Prepare for a difficult workplace conversation',
    opener:
      "These are worth preparing for. Who's the conversation with, and what outcome would make it a success?",
  },
  {
    id: 'custom',
    name: 'Custom',
    description: 'Define your own focus',
    objective: 'Custom focus session',
    opener: "What would you like this session to focus on? One sentence on the outcome you're after.",
  },
];

const WIN_PROMPT =
  "Nice — let's capture that properly so it counts as evidence. Give me the story in a few lines: the situation, what you did, and the result (numbers if you have them).";

function readinessSummary(p: CareerProfile): string {
  const topGoal = p.goals.find((g) => g.status === 'in-progress');
  return (
    `Here's where you stand for ${p.targetRole}: readiness is at ${p.readiness}%. ` +
    `Your delivery evidence is strong — ${p.winsThisQuarter} captured wins this quarter. ` +
    `The gap is executive visibility: only one exec sponsor is actively supporting you. ` +
    (topGoal ? `Your live goal "${topGoal.title}" is the fastest lever. ` : '') +
    `Want a 3-step plan to close the gap before your review in ${p.weeksToReview} weeks?`
  );
}

function threeStepPlan(p: CareerProfile): CoachTurn {
  return {
    text:
      `Here's the plan for the next ${Math.min(p.weeksToReview, 4)} weeks:\n\n` +
      `1. Book 30 minutes with a second exec sponsor — bring your two strongest wins.\n` +
      `2. Publish the strategy doc you've drafted; circulate it beyond your team.\n` +
      `3. Capture one STAR achievement each week so review season is evidence-rich.\n\n` +
      `I've saved this against your goals so we can track it.`,
    tool: {
      kind: 'plan',
      kicker: 'PLAN SAVED',
      title: '3-step visibility plan',
      link: 'goals',
    },
    effect: 'save-plan',
  };
}

function captureWin(text: string): CoachTurn {
  const title = summariseWin(text);
  return {
    text:
      `That's a solid piece of evidence — captured. ` +
      `I've logged "${title}" as a STAR achievement and nudged your readiness up. ` +
      `One concrete next step: mention it in your next 1:1 so it's on the record with your manager.`,
    tool: {
      kind: 'achievement',
      kicker: 'ACHIEVEMENT SAVED',
      title,
      link: 'activity',
    },
    effect: 'capture-win',
  };
}

export function summariseWin(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  const words = clean.split(' ');
  const short = words.slice(0, 8).join(' ');
  return words.length > 8 ? `${short}…` : short;
}

export function coachReply(
  userText: string,
  profile: CareerProfile,
  awaitingWin: boolean
): CoachTurn {
  const t = userText.toLowerCase();

  if (awaitingWin) return captureWin(userText);

  if (/(win|achiev|accomplish|\blog\b|shipped|delivered)/.test(t)) {
    return { text: WIN_PROMPT, effect: 'await-win' };
  }
  if (/(readiness|promot|ready|review|level)/.test(t)) {
    return { text: readinessSummary(profile) };
  }
  if (/(next|step|gap|plan|improve|focus)/.test(t)) {
    return threeStepPlan(profile);
  }

  return {
    text:
      `Understood. Given your goal of moving from ${profile.currentRole} to ${profile.targetRole}, ` +
      `the highest-leverage things we track together are evidence (STAR wins), sponsorship and visibility. ` +
      `Tell me about a recent win, ask about your readiness, or ask for your next step.`,
  };
}

export function mainChatOpener(profile: CareerProfile): string {
  return (
    `Welcome back, ${profile.name.split(' ')[0]}. Your review is about ${profile.weeksToReview} weeks out ` +
    `and readiness is at ${profile.readiness}%. Want to check where you stand, or log a win from this week?`
  );
}

export function focusClosingSummary(title: string): ToolCard {
  return {
    kind: 'memory',
    kicker: 'MEMORY UPDATED',
    title: `Focus summary — ${title}`,
    link: 'overview',
  };
}
