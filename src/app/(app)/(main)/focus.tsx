import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { Wordmark } from '@/components/ui/Brand';
import { FOCUS_TEMPLATES } from '@/services/coach-engine';
import { MAIN_CHAT_ID, useCoachStore } from '@/stores/coach';
import type { FocusTemplateId } from '@/types/domain';

function StatCard({ value, label }: { value: string | number; label: string }) {
  return (
    <View className="flex-1 items-center rounded-card border border-border bg-surface py-3">
      <Text className="text-[24px] font-extrabold text-ink">{value}</Text>
      <Text className="mt-0.5 text-[9px] font-bold uppercase tracking-wide text-ink-muted">
        {label}
      </Text>
    </View>
  );
}

export default function DashboardScreen() {
  const router = useRouter();
  const profile = useCoachStore((s) => s.profile);
  const chats = useCoachStore((s) => s.chats);
  const messages = useCoachStore((s) => s.messages);
  const createFocusChat = useCoachStore((s) => s.createFocusChat);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [selected, setSelected] = useState<FocusTemplateId>('promotion');

  const active = chats.filter((c) => c.kind === 'focus' && c.status === 'active');
  const archived = chats.filter((c) => c.kind === 'focus' && c.status === 'archived');
  const mainMessages = messages[MAIN_CHAT_ID] ?? [];
  const lastMain = mainMessages[mainMessages.length - 1];

  const startSession = () => {
    const id = createFocusChat(selected);
    setSheetOpen(false);
    router.push({ pathname: '/focus-thread/[id]', params: { id } });
  };

  return (
    <SafeAreaView className="flex-1 bg-page-bg" edges={['top']}>
      <View className="border-b border-border bg-surface px-4 py-3">
        <Wordmark size={15} />
        <Text className="text-[10px] font-semibold uppercase text-ink-muted">Dashboard</Text>
      </View>

      <ScrollView contentContainerClassName="p-4 pb-24">
        {/* Stats row */}
        <View className="flex-row gap-2.5">
          <StatCard value={active.length} label="Active sessions" />
          <StatCard value={profile?.winsThisQuarter ?? 0} label="Wins this qtr" />
          <StatCard value={profile?.weeksToReview ?? '—'} label="Weeks to review" />
        </View>

        {/* Continue */}
        <Text className="mb-2 mt-6 text-[11px] font-bold uppercase tracking-wide text-ink-muted">
          Continue
        </Text>
        <Pressable
          onPress={() => router.push('/')}
          className="flex-row items-center gap-3 rounded-card border border-border bg-surface p-3.5 active:bg-primary-tint">
          <View className="h-9 w-9 items-center justify-center rounded-full bg-primary">
            <Text className="text-[15px] font-extrabold text-white">C</Text>
          </View>
          <View className="flex-1">
            <Text className="text-[13.5px] font-semibold text-ink">Career Coach</Text>
            <Text className="text-[12px] text-ink-secondary" numberOfLines={1}>
              {lastMain?.text || 'Start the conversation'}
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color="#9CA3AF" />
        </Pressable>

        {/* Active focus sessions */}
        <Text className="mb-2 mt-6 text-[11px] font-bold uppercase tracking-wide text-ink-muted">
          Focus sessions
        </Text>
        {active.length === 0 ? (
          <View className="items-center rounded-card border border-dashed border-border-input bg-surface p-6">
            <Text className="text-center text-[12.5px] text-ink-secondary">
              No active sessions. Start one with the + button — promotion case, interview prep,
              salary negotiation and more.
            </Text>
          </View>
        ) : (
          active.map((chat) => (
            <Pressable
              key={chat.id}
              onPress={() =>
                router.push({ pathname: '/focus-thread/[id]', params: { id: chat.id } })
              }
              className="mb-2 rounded-card border border-border bg-surface p-3.5 active:bg-primary-tint">
              <View className="flex-row items-center justify-between">
                <Text className="text-[13.5px] font-semibold text-ink">{chat.title}</Text>
                <View className="rounded-full bg-success-bg px-2 py-0.5">
                  <Text className="text-[10px] font-bold text-success-text">Live</Text>
                </View>
              </View>
              <Text className="mt-0.5 text-[12px] text-ink-secondary" numberOfLines={1}>
                {chat.objective}
              </Text>
            </Pressable>
          ))
        )}

        {/* Archived */}
        {archived.length > 0 ? (
          <>
            <Text className="mb-2 mt-6 text-[11px] font-bold uppercase tracking-wide text-ink-muted">
              Archived
            </Text>
            {archived.map((chat) => (
              <Pressable
                key={chat.id}
                onPress={() =>
                  router.push({ pathname: '/focus-thread/[id]', params: { id: chat.id } })
                }
                className="mb-2 flex-row items-center gap-2.5 rounded-card border border-border bg-surface p-3.5 opacity-70 active:bg-primary-tint">
                <Feather name="check-circle" size={15} color="#9CA3AF" />
                <View className="flex-1">
                  <Text className="text-[13.5px] font-semibold text-ink-secondary">
                    {chat.title}
                  </Text>
                  <Text className="text-[11.5px] text-ink-muted">Summarised into memory</Text>
                </View>
              </Pressable>
            ))}
          </>
        ) : null}
      </ScrollView>

      {/* FAB */}
      <Pressable
        onPress={() => setSheetOpen(true)}
        className="absolute bottom-6 right-5 h-14 w-14 items-center justify-center rounded-full bg-primary shadow-lg active:bg-primary-pressed">
        <Feather name="plus" size={24} color="#FFFFFF" />
      </Pressable>

      {/* Template picker */}
      <BottomSheet visible={sheetOpen} onClose={() => setSheetOpen(false)}>
        <Text className="text-[17px] font-extrabold text-ink">Start a focus chat</Text>
        <Text className="mt-0.5 text-[12.5px] text-ink-secondary">
          A scoped session with its own objective. Outcomes are summarised back into your
          coach&apos;s memory.
        </Text>
        <View className="mt-4 gap-2">
          {FOCUS_TEMPLATES.map((t) => {
            const isSelected = selected === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => setSelected(t.id)}
                className={`flex-row items-center gap-3 rounded-card border p-3 ${
                  isSelected ? 'border-primary bg-primary-tint' : 'border-border bg-surface'
                }`}>
                <View className="flex-1">
                  <Text className="text-[13.5px] font-semibold text-ink">{t.name}</Text>
                  <Text className="text-[11.5px] text-ink-secondary">{t.description}</Text>
                </View>
                {isSelected ? <Feather name="check" size={16} color="#5750F1" /> : null}
              </Pressable>
            );
          })}
        </View>
        <Pressable
          onPress={startSession}
          className="mt-4 items-center rounded-card bg-primary py-3.5 active:bg-primary-pressed">
          <Text className="text-[15px] font-bold text-white">Start session</Text>
        </Pressable>
      </BottomSheet>
    </SafeAreaView>
  );
}
