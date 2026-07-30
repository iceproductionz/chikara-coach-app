import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import type { ToolCard } from '@/types/domain';

const LINKS: Record<ToolCard['link'], { href: '/career' | '/career/goals' | '/career/activity' | '/career/influence'; label: string }> = {
  overview: { href: '/career', label: 'View in Career →' },
  goals: { href: '/career/goals', label: 'View in Goals →' },
  activity: { href: '/career/activity', label: 'View in Career →' },
  influence: { href: '/career/influence', label: 'View in Network →' },
};

export function ToolCardView({ card }: { card: ToolCard }) {
  const router = useRouter();
  const link = LINKS[card.link];

  return (
    <View className="mt-2 max-w-[84%] self-start rounded-card border border-border bg-surface p-3">
      <View className="flex-row items-center gap-1.5">
        <Feather name="check-circle" size={12} color="#5750F1" />
        <Text className="text-[10px] font-bold uppercase tracking-wide text-primary">
          {card.kicker}
        </Text>
      </View>
      <Text className="mt-1 text-[13.5px] font-semibold text-ink">{card.title}</Text>
      <Pressable hitSlop={8} onPress={() => router.push(link.href)}>
        <Text className="mt-1.5 text-[11px] font-bold uppercase text-primary">{link.label}</Text>
      </Pressable>
    </View>
  );
}
