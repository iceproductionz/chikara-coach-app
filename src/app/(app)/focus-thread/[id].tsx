import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChatThread } from '@/components/chat/ChatThread';
import { useCoachStore } from '@/stores/coach';
import type { ChatMessage } from '@/types/domain';

const NO_MESSAGES: ChatMessage[] = [];

export default function FocusThreadScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const chat = useCoachStore((s) => s.chats.find((c) => c.id === id));
  const messages = useCoachStore((s) => s.messages[id ?? ''] ?? NO_MESSAGES);
  const typing = useCoachStore((s) => s.typingIn === id);
  const sendMessage = useCoachStore((s) => s.sendMessage);
  const endFocusChat = useCoachStore((s) => s.endFocusChat);

  if (!chat) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-page-bg">
        <Text className="text-ink-secondary">Session not found.</Text>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text className="mt-2 font-semibold text-primary">Back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const archived = chat.status === 'archived';

  return (
    <SafeAreaView className="flex-1 bg-page-bg">
      {/* App bar */}
      <View className="flex-row items-center gap-2 border-b border-border bg-surface px-3 py-3">
        <Pressable onPress={() => router.back()} hitSlop={10} className="p-1">
          <Feather name="chevron-left" size={22} color="#111928" />
        </Pressable>
        <View className="flex-1">
          <Text className="text-[10px] font-semibold uppercase text-ink-muted">
            {archived ? 'Archived session' : 'Focus session'}
          </Text>
          <Text className="text-[15px] font-extrabold text-ink" numberOfLines={1}>
            {chat.title}
          </Text>
        </View>
        {!archived ? (
          <Pressable
            onPress={() => endFocusChat(chat.id)}
            className="rounded-full bg-primary px-3.5 py-1.5 active:bg-primary-pressed">
            <Text className="text-[11.5px] font-bold text-white">End & summarise</Text>
          </Pressable>
        ) : null}
      </View>

      {/* Objective banner */}
      <View className="border-b border-border bg-primary-tint px-4 py-2.5">
        <Text className="text-[12px] leading-4 text-ink-body">
          <Text className="font-bold text-primary">Objective</Text> — {chat.objective}
        </Text>
      </View>

      <ChatThread
        messages={messages}
        typing={typing}
        disabled={archived}
        onSend={(text) => sendMessage(chat.id, text)}
      />
    </SafeAreaView>
  );
}
