import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandLockup } from '@/components/ui/Brand';
import { trialDaysLeft, useAuthStore } from '@/stores/auth';
import { useCoachStore } from '@/stores/coach';

function Row({
  label,
  value,
  valueClass = 'text-ink-muted',
  onPress,
}: {
  label: string;
  value?: string;
  valueClass?: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      className="flex-row items-center justify-between border-t border-border px-4 py-3.5 first:border-t-0 active:bg-primary-tint">
      <Text className="text-[14px] font-semibold text-ink">{label}</Text>
      {value ? <Text className={`text-[13px] ${valueClass}`}>{value}</Text> : null}
    </Pressable>
  );
}

export default function AccountScreen() {
  const router = useRouter();
  const session = useAuthStore((s) => s.session);
  const signOut = useAuthStore((s) => s.signOut);
  const resetCoach = useCoachStore((s) => s.reset);

  if (!session) return null;

  const planLabel =
    session.plan === 'org'
      ? 'Organisation plan'
      : session.plan === 'trial'
        ? `Free trial · ${trialDaysLeft(session)} days left, then £8.99/mo`
        : 'Individual · £8.99/mo';

  const handleSignOut = () => {
    resetCoach();
    signOut();
    router.replace('/login');
  };

  return (
    <SafeAreaView className="flex-1 bg-page-bg" edges={['top']}>
      <View className="border-b border-border bg-surface px-4 py-3">
        <Text className="text-[10px] font-semibold uppercase text-ink-muted">Account</Text>
        <Text className="text-[15px] font-extrabold text-ink">{session.user.name}</Text>
      </View>

      <ScrollView contentContainerClassName="p-4 pb-10">
        <View className="items-center py-6">
          <BrandLockup size={20} />
        </View>

        <View className="overflow-hidden rounded-card border border-border bg-surface">
          <Row label="Plan" value={planLabel} />
          {session.plan !== 'org' ? (
            <Row label="Billing" value="Manage in Stripe →" valueClass="text-primary font-semibold" />
          ) : null}
          <Row
            label="Organisation"
            value={session.tenant ? session.tenant.name : 'None — individual account'}
          />
          <Row label="Notifications" value="Daily nudge · on" />
          <Row label="Data residency" value="UK (eu-west-2)" />
          <Row label="Export my data" value="→" />
        </View>

        <Pressable
          onPress={handleSignOut}
          className="mt-6 flex-row items-center justify-center gap-2 rounded-card border border-border bg-surface py-3.5 active:bg-primary-tint">
          <Feather name="log-out" size={15} color="#5750F1" />
          <Text className="text-[14px] font-bold text-primary">Sign out</Text>
        </Pressable>

        <Text className="mt-6 text-center text-[11px] text-ink-muted">
          Career Coach v1.0.0 · AI coach, not a human adviser.{'\n'}Conversations are stored to
          personalise your coaching.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
