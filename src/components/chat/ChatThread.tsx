import { Feather } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';

import { TypingDots } from '@/components/chat/TypingDots';
import { ToolCardView } from '@/components/chat/ToolCardView';
import type { ChatMessage } from '@/types/domain';

interface Props {
  messages: ChatMessage[];
  typing: boolean;
  chips?: string[];
  disabled?: boolean;
  onSend: (text: string) => void;
}

function timeLabel(at: number) {
  return new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function MessageRow({ message }: { message: ChatMessage }) {
  if (message.role === 'user') {
    return (
      <View className="mb-3 items-end">
        <View
          className="max-w-[84%] bg-primary px-4 py-2.5"
          style={{
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
            borderBottomRightRadius: 4,
            borderBottomLeftRadius: 16,
          }}>
          <Text className="text-[14px] leading-5 text-white">{message.text}</Text>
        </View>
        <Text className="mt-1 text-[9.5px] font-semibold uppercase text-ink-muted">
          {timeLabel(message.at)}
        </Text>
      </View>
    );
  }

  return (
    <View className="mb-3 items-start">
      <View className="max-w-[84%]">
        <Text className="text-[14px] leading-5 text-ink-body">{message.text}</Text>
      </View>
      {!message.streaming && message.tool ? <ToolCardView card={message.tool} /> : null}
      {!message.streaming ? (
        <Text className="mt-1 text-[9.5px] font-semibold uppercase text-ink-muted">
          {timeLabel(message.at)}
        </Text>
      ) : null}
    </View>
  );
}

export function ChatThread({ messages, typing, chips, disabled, onSend }: Props) {
  const [input, setInput] = useState('');
  const listRef = useRef<FlatList<ChatMessage>>(null);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    setInput('');
    onSend(trimmed);
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}>
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={({ item }) => <MessageRow message={item} />}
        contentContainerClassName="px-4 pb-2 pt-4"
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        ListFooterComponent={typing ? <TypingDots /> : null}
      />

      {chips && chips.length > 0 ? (
        <View className="flex-row flex-wrap gap-2 px-4 pb-2">
          {chips.map((chip) => (
            <Pressable
              key={chip}
              disabled={disabled}
              onPress={() => send(chip)}
              className="rounded-full border border-border-input bg-surface px-3.5 py-2 active:bg-primary-tint">
              <Text className="text-[12px] font-medium text-ink-body">{chip}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <View className="flex-row items-center gap-2 border-t border-border bg-surface px-4 py-2.5">
        <TextInput
          value={input}
          onChangeText={setInput}
          editable={!disabled}
          placeholder="Message your coach…"
          placeholderTextColor="#9CA3AF"
          multiline
          className="max-h-24 flex-1 rounded-3xl border border-border-input bg-page-bg px-4 py-2.5 text-[14px] text-ink"
          onSubmitEditing={() => send(input)}
        />
        <Pressable
          onPress={() => send(input)}
          disabled={disabled || !input.trim()}
          className={`h-10 w-10 items-center justify-center rounded-full ${
            input.trim() && !disabled ? 'bg-primary active:bg-primary-pressed' : 'bg-primary/40'
          }`}>
          <Feather name="arrow-up" size={18} color="#FFFFFF" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
