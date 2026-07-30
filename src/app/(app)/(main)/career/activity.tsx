import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MAIN_CHAT_ID, useCoachStore } from '@/stores/coach';

export default function ActivityScreen() {
  const router = useRouter();
  const profile = useCoachStore((s) => s.profile);
  const sendMessage = useCoachStore((s) => s.sendMessage);
  if (!profile) return null;

  const months = [...new Set(profile.achievements.map((a) => a.monthLabel))];

  const tellCoach = () => {
    sendMessage(MAIN_CHAT_ID, 'I want to log a win');
    router.push('/');
  };

  return (
    <SafeAreaView className="flex-1 bg-page-bg" edges={['top']}>
      <View className="flex-row items-center gap-2 border-b border-border bg-surface px-3 py-3">
        <Pressable onPress={() => router.back()} hitSlop={10} className="p-1">
          <Feather name="chevron-left" size={22} color="#111928" />
        </Pressable>
        <View>
          <Text className="text-[10px] font-semibold uppercase text-ink-muted">Career</Text>
          <Text className="text-[15px] font-extrabold text-ink">Activities & Evidence</Text>
        </View>
      </View>

      <ScrollView contentContainerClassName="p-4 pb-10">
        {months.map((month) => (
          <View key={month}>
            <Text className="mb-2 mt-4 text-[11px] font-bold uppercase tracking-wide text-ink-muted">
              {month}
            </Text>
            {profile.achievements
              .filter((a) => a.monthLabel === month)
              .map((a) => (
                <View key={a.id} className="mb-2 rounded-card border border-border bg-surface p-3.5">
                  <View className="flex-row items-start gap-2.5">
                    <View className="mt-1.5 h-2 w-2 rounded-full bg-primary" />
                    <View className="flex-1">
                      <Text className="text-[13px] font-semibold text-ink">{a.title}</Text>
                      <Text className="mt-0.5 text-[11px] text-ink-muted">{a.meta}</Text>
                      {a.tags.length > 0 ? (
                        <View className="mt-2 flex-row flex-wrap gap-1.5">
                          {a.tags.map((tag) => (
                            <View key={tag} className="rounded-full bg-primary-tint px-2 py-0.5">
                              <Text className="text-[10px] font-bold text-primary">{tag}</Text>
                            </View>
                          ))}
                        </View>
                      ) : null}
                    </View>
                  </View>
                </View>
              ))}
          </View>
        ))}

        <Pressable
          onPress={tellCoach}
          className="mt-4 flex-row items-center justify-center gap-2 self-center rounded-full border border-border-input bg-surface px-4 py-2.5 active:bg-primary-tint">
          <Feather name="plus" size={14} color="#5750F1" />
          <Text className="text-[12.5px] font-semibold text-primary">
            Tell the coach about a win
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
