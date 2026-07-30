import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCoachStore } from '@/stores/coach';
import type { Contact, ContactGroup } from '@/types/domain';

const GROUPS: ContactGroup[] = ['Manager', 'Executive', 'Peer', 'Cross-functional'];

function BadgePill({ badge }: { badge: Contact['badge'] }) {
  const highlighted = badge === 'Supporter' || badge === 'Mentor';
  return (
    <View
      className={`rounded-full px-2 py-0.5 ${
        highlighted ? 'bg-primary-tint' : 'border border-border-input'
      }`}>
      <Text
        className={`text-[10px] font-bold ${highlighted ? 'text-primary' : 'text-ink-secondary'}`}>
        {badge}
      </Text>
    </View>
  );
}

function ContactRow({ contact }: { contact: Contact }) {
  return (
    <View className="mb-2 flex-row items-center gap-3 rounded-card border border-border bg-surface p-3.5">
      <View className="h-9 w-9 items-center justify-center rounded-full bg-primary-tint">
        <Text className="text-[12px] font-bold text-primary">
          {contact.name
            .split(' ')
            .map((w) => w[0])
            .join('')}
        </Text>
      </View>
      <View className="flex-1">
        <Text className="text-[13px] font-semibold text-ink">{contact.name}</Text>
        <Text className="text-[11.5px] text-ink-secondary">{contact.role}</Text>
      </View>
      <View className="items-end gap-1.5">
        <BadgePill badge={contact.badge} />
        <View className="h-1.5 w-16 overflow-hidden rounded-full bg-page-bg">
          <View
            className="h-full rounded-full bg-primary"
            style={{ width: `${Math.round(contact.confidence * 100)}%` }}
          />
        </View>
      </View>
    </View>
  );
}

export default function InfluenceScreen() {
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
          <Text className="text-[15px] font-extrabold text-ink">Network & Influence</Text>
        </View>
      </View>

      <ScrollView contentContainerClassName="p-4 pb-10">
        {GROUPS.map((group) => {
          const contacts = profile.contacts.filter((c) => c.group === group);
          if (contacts.length === 0) return null;
          return (
            <View key={group}>
              <Text className="mb-2 mt-4 text-[11px] font-bold uppercase tracking-wide text-ink-muted">
                {group}
              </Text>
              {contacts.map((c) => (
                <ContactRow key={c.id} contact={c} />
              ))}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
