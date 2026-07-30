import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MAIN_CHAT_ID, useCoachStore } from '@/stores/coach';

function ProgressBar({ value }: { value: number }) {
  return (
    <View className="h-1.5 flex-1 overflow-hidden rounded-full bg-page-bg">
      <View className="h-full rounded-full bg-primary" style={{ width: `${Math.round(value * 100)}%` }} />
    </View>
  );
}

function SectionHeader({ title, onAll }: { title: string; onAll?: () => void }) {
  return (
    <View className="mb-2 mt-6 flex-row items-center justify-between border-b border-border pb-1.5">
      <Text className="text-[11px] font-bold uppercase tracking-wide text-ink-muted">{title}</Text>
      {onAll ? (
        <Pressable onPress={onAll} hitSlop={8}>
          <Text className="text-[11px] font-bold text-primary">All →</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export default function CareerOverviewScreen() {
  const router = useRouter();
  const profile = useCoachStore((s) => s.profile);
  const sendMessage = useCoachStore((s) => s.sendMessage);

  if (!profile) return null;

  const liveGoals = profile.goals.filter((g) => g.status === 'in-progress');
  const topContact = [...profile.contacts].sort((a, b) => b.confidence - a.confidence)[0];

  const askCoach = () => {
    sendMessage(MAIN_CHAT_ID, 'Review my readiness for promotion');
    router.push('/');
  };

  return (
    <SafeAreaView className="flex-1 bg-page-bg" edges={['top']}>
      <View className="border-b border-border bg-surface px-4 py-3">
        <Text className="text-[10px] font-semibold uppercase text-ink-muted">Career</Text>
        <Text className="text-[15px] font-extrabold text-ink">Overview</Text>
      </View>

      <ScrollView contentContainerClassName="p-4 pb-10">
        {/* Header card */}
        <View className="rounded-card border border-border bg-surface p-4">
          <Text className="text-[19px] font-black text-ink">{profile.name}</Text>
          <Text className="mt-0.5 text-[13px] font-semibold text-ink-body">
            {profile.currentRole} <Text className="text-primary">→</Text> {profile.targetRole}
          </Text>
          <Text className="mt-1.5 text-[12.5px] text-ink-secondary">{profile.summary}</Text>

          <Text className="mt-4 text-[10px] font-bold uppercase tracking-wide text-ink-muted">
            Readiness
          </Text>
          <View className="mt-1 flex-row items-center gap-3">
            <Text className="text-[22px] font-extrabold text-ink">{profile.readiness}%</Text>
            <ProgressBar value={profile.readiness / 100} />
          </View>

          <Pressable onPress={askCoach} hitSlop={8} className="mt-3">
            <Text className="text-[10.5px] font-bold uppercase text-primary">
              Ask coach about this →
            </Text>
          </Pressable>
        </View>

        {/* Stats row */}
        <View className="mt-3 flex-row gap-2.5">
          {[
            { value: liveGoals.length, label: 'Goals' },
            { value: profile.winsThisQuarter, label: 'Wins' },
            { value: profile.contacts.length, label: 'Network' },
          ].map((s) => (
            <View
              key={s.label}
              className="flex-1 items-center rounded-card border border-border bg-surface py-3">
              <Text className="text-[20px] font-extrabold text-ink">{s.value}</Text>
              <Text className="text-[9px] font-bold uppercase tracking-wide text-ink-muted">
                {s.label}
              </Text>
            </View>
          ))}
        </View>

        {/* Goals in flight */}
        <SectionHeader title="Goals in flight" onAll={() => router.push('/career/goals')} />
        <View className="gap-2.5">
          {liveGoals.slice(0, 3).map((g) => (
            <View key={g.id} className="rounded-card border border-border bg-surface p-3.5">
              <Text className="text-[13px] font-semibold text-ink">{g.title}</Text>
              <View className="mt-2 flex-row items-center gap-2">
                <ProgressBar value={g.progress} />
                <Text className="text-[11px] font-semibold text-ink-muted">
                  {Math.round(g.progress * 100)}%
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Journey */}
        <SectionHeader title="Journey" onAll={() => router.push('/career/activity')} />
        <View className="rounded-card border border-border bg-surface px-3.5">
          {profile.journey.slice(0, 4).map((j, i) => (
            <View
              key={j.id}
              className={`flex-row items-start gap-2.5 py-3 ${i > 0 ? 'border-t border-border' : ''}`}>
              <View className="mt-1.5 h-2 w-2 rounded-full bg-primary" />
              <View className="flex-1">
                <Text className="text-[12.5px] font-medium text-ink">{j.title}</Text>
                <Text className="mt-0.5 text-[11px] text-ink-muted">{j.meta}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Network highlight */}
        <SectionHeader title="Network" onAll={() => router.push('/career/influence')} />
        {topContact ? (
          <Pressable
            onPress={() => router.push('/career/influence')}
            className="flex-row items-center gap-3 rounded-card border border-border bg-surface p-3.5 active:bg-primary-tint">
            <View className="h-9 w-9 items-center justify-center rounded-full bg-primary-tint">
              <Text className="text-[13px] font-bold text-primary">
                {topContact.name
                  .split(' ')
                  .map((w) => w[0])
                  .join('')}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-[13px] font-semibold text-ink">{topContact.name}</Text>
              <Text className="text-[11.5px] text-ink-secondary">
                {topContact.role} · {topContact.badge}
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color="#9CA3AF" />
          </Pressable>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
