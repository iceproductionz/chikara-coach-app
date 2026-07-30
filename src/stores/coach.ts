import { create } from 'zustand';

import {
  FOCUS_TEMPLATES,
  coachReply,
  focusClosingSummary,
  mainChatOpener,
} from '@/services/coach-engine';
import { seedProfile } from '@/services/mock-data';
import type {
  Achievement,
  CareerProfile,
  Chat,
  ChatMessage,
  FocusTemplateId,
  JourneyEntry,
  ToolCard,
} from '@/types/domain';

const MAIN_CHAT_ID = 'main';
const STREAM_TICK_MS = 18;
const TYPING_DELAY_MS = 800;

let idCounter = 0;
const nextId = () => `${Date.now().toString(36)}-${++idCounter}`;

interface CoachState {
  profile: CareerProfile | null;
  chats: Chat[];
  messages: Record<string, ChatMessage[]>;
  typingIn: string | null;
  /** Main-chat capture flow: next user message is saved as an achievement. */
  awaitingWinIn: string | null;

  bootstrap: (userName: string) => void;
  reset: () => void;
  sendMessage: (chatId: string, text: string) => void;
  createFocusChat: (templateId: FocusTemplateId) => string;
  endFocusChat: (chatId: string) => void;
}

function pushJourney(profile: CareerProfile, title: string): JourneyEntry[] {
  return [
    { id: nextId(), title, meta: 'Just now', at: Date.now() },
    ...profile.journey,
  ];
}

export const useCoachStore = create<CoachState>((set, get) => {
  function appendMessage(chatId: string, message: ChatMessage) {
    set((s) => ({
      messages: { ...s.messages, [chatId]: [...(s.messages[chatId] ?? []), message] },
      chats: s.chats.map((c) => (c.id === chatId ? { ...c, lastActivityAt: Date.now() } : c)),
    }));
  }

  function applyToolEffects(tool: ToolCard | undefined, userText: string) {
    const profile = get().profile;
    if (!tool || !profile) return;

    if (tool.kind === 'achievement') {
      const achievement: Achievement = {
        id: nextId(),
        title: tool.title,
        meta: 'Saved via chat · just now',
        tags: ['Evidence'],
        monthLabel: 'This month',
        at: Date.now(),
      };
      set({
        profile: {
          ...profile,
          readiness: Math.min(100, profile.readiness + 2),
          winsThisQuarter: profile.winsThisQuarter + 1,
          achievements: [achievement, ...profile.achievements],
          goals: profile.goals.map((g) =>
            g.title.includes('STAR')
              ? {
                  ...g,
                  evidenceCount: g.evidenceCount + 1,
                  progress: Math.min(1, (g.evidenceCount + 1) / 6),
                }
              : g
          ),
          journey: pushJourney(profile, `Achievement captured — ${tool.title}`),
        },
      });
    }

    if (tool.kind === 'plan') {
      set({
        profile: {
          ...profile,
          journey: pushJourney(profile, 'Plan saved — 3-step visibility plan'),
        },
      });
    }

    if (tool.kind === 'memory') {
      set({
        profile: {
          ...profile,
          journey: pushJourney(profile, tool.title),
        },
      });
    }
  }

  function streamCoachMessage(chatId: string, text: string, tool?: ToolCard) {
    const messageId = nextId();
    appendMessage(chatId, {
      id: messageId,
      role: 'coach',
      text: '',
      at: Date.now(),
      streaming: true,
    });
    set({ typingIn: null });

    let i = 0;
    const timer = setInterval(() => {
      i = Math.min(text.length, i + 3);
      const done = i >= text.length;
      set((s) => ({
        messages: {
          ...s.messages,
          [chatId]: (s.messages[chatId] ?? []).map((m) =>
            m.id === messageId
              ? { ...m, text: text.slice(0, i), streaming: !done, tool: done ? tool : undefined }
              : m
          ),
        },
      }));
      if (done) clearInterval(timer);
    }, STREAM_TICK_MS);
  }

  return {
    profile: null,
    chats: [],
    messages: {},
    typingIn: null,
    awaitingWinIn: null,

    bootstrap: (userName) => {
      if (get().profile) return;
      const profile = seedProfile(userName);
      const mainChat: Chat = {
        id: MAIN_CHAT_ID,
        kind: 'main',
        title: 'Career Coach',
        status: 'active',
        createdAt: Date.now(),
        lastActivityAt: Date.now(),
      };
      set({
        profile,
        chats: [mainChat],
        messages: {
          [MAIN_CHAT_ID]: [
            { id: nextId(), role: 'coach', text: mainChatOpener(profile), at: Date.now() },
          ],
        },
      });
    },

    reset: () =>
      set({ profile: null, chats: [], messages: {}, typingIn: null, awaitingWinIn: null }),

    sendMessage: (chatId, text) => {
      const trimmed = text.trim();
      const profile = get().profile;
      if (!trimmed || !profile) return;
      if (get().typingIn === chatId) return;

      appendMessage(chatId, { id: nextId(), role: 'user', text: trimmed, at: Date.now() });
      set({ typingIn: chatId });

      const awaiting = get().awaitingWinIn === chatId;
      const turn = coachReply(trimmed, profile, awaiting);
      set({ awaitingWinIn: turn.effect === 'await-win' ? chatId : null });

      setTimeout(() => {
        applyToolEffects(turn.tool, trimmed);
        streamCoachMessage(chatId, turn.text, turn.tool);
      }, TYPING_DELAY_MS);
    },

    createFocusChat: (templateId) => {
      const template = FOCUS_TEMPLATES.find((t) => t.id === templateId) ?? FOCUS_TEMPLATES[0];
      const id = nextId();
      const chat: Chat = {
        id,
        kind: 'focus',
        title: template.name,
        objective: template.objective,
        status: 'active',
        createdAt: Date.now(),
        lastActivityAt: Date.now(),
      };
      set((s) => ({
        chats: [...s.chats, chat],
        messages: {
          ...s.messages,
          [id]: [{ id: nextId(), role: 'coach', text: template.opener, at: Date.now() }],
        },
      }));
      return id;
    },

    endFocusChat: (chatId) => {
      const chat = get().chats.find((c) => c.id === chatId);
      const profile = get().profile;
      if (!chat || !profile) return;

      const card = focusClosingSummary(chat.title);
      appendMessage(chatId, {
        id: nextId(),
        role: 'coach',
        text: `Good session. I've folded the outcomes into your career memory — you'll see them reflected in your overview.`,
        at: Date.now(),
        tool: card,
      });
      set((s) => ({
        chats: s.chats.map((c) => (c.id === chatId ? { ...c, status: 'archived' } : c)),
        profile: { ...profile, journey: pushJourney(profile, card.title) },
      }));
    },
  };
});

export { FOCUS_TEMPLATES, MAIN_CHAT_ID };
