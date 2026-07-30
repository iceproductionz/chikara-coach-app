import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChatThread } from '@/components/chat/ChatThread';
import { MAIN_CHAT_ID, useCoachStore } from '@/stores/coach';
import type { ChatMessage } from '@/types/domain';

const CHIPS = ['Review my readiness', 'Log a win', "What's my next step?"];
const NO_MESSAGES: ChatMessage[] = [];

export default function CoachScreen() {
  const messages = useCoachStore((s) => s.messages[MAIN_CHAT_ID] ?? NO_MESSAGES);
  const typing = useCoachStore((s) => s.typingIn === MAIN_CHAT_ID);
  const sendMessage = useCoachStore((s) => s.sendMessage);

  return (
    <SafeAreaView className="flex-1 bg-page-bg" edges={['top']}>
      {/* App bar */}
      <View className="flex-row items-center gap-3 border-b border-border bg-surface px-4 py-3">
        <View className="h-9 w-9 items-center justify-center rounded-full bg-primary">
          <Text className="text-[15px] font-extrabold text-white">C</Text>
        </View>
        <View className="flex-1">
          <Text className="text-[15px] font-extrabold text-ink">Career Coach</Text>
          <Text className="text-[10px] font-semibold uppercase text-ink-muted">
            memory synced
          </Text>
        </View>
      </View>

      <ChatThread
        messages={messages}
        typing={typing}
        chips={CHIPS}
        onSend={(text) => sendMessage(MAIN_CHAT_ID, text)}
      />
    </SafeAreaView>
  );
}
