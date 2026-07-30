import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCoachStore } from '@/stores/coach';
import type { Goal, GoalStatus } from '@/types/domain';

const SECTIONS: { status: GoalStatus; label: string }[] = [
  { status: 'in-progress', label: 'In progress' },
  { status: 'draft', label: 'Draft' },
  { status: 'completed', label: 'Completed' },
];

function StatusPill({ status }: { status: GoalStatus }) {
  if (status === 'in-progress') {
    return (
      <View className="rounded-full bg-primary-tint px-2 py-0.5">
        <Text className="text-[10px] font-bold text-primary">On track</Text>
      </View>
    );
  }
  return (
    <View className="rounded-full border border-border-input px-2 py-0.5">
      <Text className="text-[10px] font-bold capitalize text-ink-secondary">{status}</Text>
    </View>
  );
}

function GoalRow({ goal }: { goal: Goal }) {
  return (
    <View className="mb-2 rounded-card border border-border bg-surface p-3.5">
      <View className="flex-row items-center justify-between gap-2">
        <Text className="flex-1 text-[13px] font-semibold text-ink">{goal.title}</Text>
        <StatusPill status={goal.status} />
      </View>
      <View className="mt-2 flex-row items-center gap-2">
        <View className="h-1.5 flex-1 overflow-hidden rounded-full bg-page-bg">
          <View
            className="h-full rounded-full bg-primary"
            style={{ width: `${Math.round(goal.progress * 100)}%` }}
          />
        </View>
        <Text className="text-[11px] font-semibold text-ink-muted">
          {Math.round(goal.progress * 100)}%
        </Text>
      </View>
      <Text className="mt-1.5 text-[11px] text-ink-muted">
        {[goal.due, `${goal.evidenceCount} evidence`].filter(Boolean).join(' · ')}
      </Text>
    </View>
  );
}

export default function GoalsScreen() {
  const router = useRouter();
  const profile = useCoachStore((s) => s.profile);
  if (!profile) return null;

  return (
    <SafeAreaView className="flex-1 bg-page-bg" edges={['top']}>
      <View className="flex-row items-center gap-2 border-b border-border bg-surface px-3 py-3">
        <Pressable onPress={() => router.back()} hitSlop={10} className="p-1">
          <Feather name="chevron-left" size={22} color="#111928" />
        </Pressable>
        <View>
          <Text className="text-[10px] font-semibold uppercase text-ink-muted">Career</Text>
          <Text className="text-[15px] font-extrabold text-ink">Strategic Goals</Text>
        </View>
      </View>

      <ScrollView contentContainerClassName="p-4 pb-10">
        {SECTIONS.map(({ status, label }) => {
          const goals = profile.goals.filter((g) => g.status === status);
          if (goals.length === 0) return null;
          return (
            <View key={status}>
              <Text className="mb-2 mt-4 text-[11px] font-bold uppercase tracking-wide text-ink-muted">
                {label}
              </Text>
              {goals.map((g) => (
                <GoalRow key={g.id} goal={g} />
              ))}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
