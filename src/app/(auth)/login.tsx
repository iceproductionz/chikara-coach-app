import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandLockup } from '@/components/ui/Brand';
import { useAuthStore } from '@/stores/auth';

type Mode = 'individual' | 'organisation';

export default function LoginScreen() {
  const router = useRouter();
  const signInIndividual = useAuthStore((s) => s.signInIndividual);
  const signInOrg = useAuthStore((s) => s.signInOrg);

  const [mode, setMode] = useState<Mode>('individual');
  const [slug, setSlug] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const canSubmit =
    username.trim().length > 0 &&
    password.length > 0 &&
    (mode === 'individual' || slug.trim().length > 0);

  const submit = () => {
    if (!canSubmit) {
      setError(
        mode === 'organisation' && !slug.trim()
          ? 'Enter your organisation slug — it’s in your admin’s invite link.'
          : 'Enter your username and password.'
      );
      return;
    }
    setError(null);
    if (mode === 'organisation') {
      signInOrg(slug.trim().toLowerCase(), username.trim());
      router.replace('/');
    } else {
      signInIndividual(username.trim());
      router.push('/paywall');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-page-bg">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerClassName="flex-grow justify-center px-6 py-10"
          keyboardShouldPersistTaps="handled">
          <View className="mb-8 items-center">
            <BrandLockup size={28} />
            <Text className="mt-3 text-center text-[13px] text-ink-secondary">
              Your AI career coach, with a memory.
            </Text>
          </View>

          {/* Segmented control */}
          <View className="mb-5 flex-row rounded-input border border-border bg-surface p-1">
            {(['individual', 'organisation'] as Mode[]).map((m) => (
              <Pressable
                key={m}
                onPress={() => {
                  setMode(m);
                  setError(null);
                }}
                className={`flex-1 items-center rounded-[6px] py-2 ${
                  mode === m ? 'bg-primary' : ''
                }`}>
                <Text
                  className={`text-[13px] font-semibold capitalize ${
                    mode === m ? 'text-white' : 'text-ink-secondary'
                  }`}>
                  {m}
                </Text>
              </Pressable>
            ))}
          </View>

          <View className="gap-3">
            {mode === 'organisation' ? (
              <View>
                <Text className="mb-1 text-[12px] font-semibold text-ink-body">
                  Organisation slug
                </Text>
                <TextInput
                  value={slug}
                  onChangeText={setSlug}
                  autoCapitalize="none"
                  autoCorrect={false}
                  placeholder="e.g. nexholm"
                  placeholderTextColor="#9CA3AF"
                  className="rounded-input border border-border-input bg-surface px-4 py-3 text-[14px] text-ink"
                />
                <Text className="mt-1 text-[11px] text-ink-muted">
                  From your admin’s invite link, e.g. chikara.app/nexholm
                </Text>
              </View>
            ) : null}

            <View>
              <Text className="mb-1 text-[12px] font-semibold text-ink-body">Username</Text>
              <TextInput
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="you@example.com"
                placeholderTextColor="#9CA3AF"
                className="rounded-input border border-border-input bg-surface px-4 py-3 text-[14px] text-ink"
              />
            </View>

            <View>
              <Text className="mb-1 text-[12px] font-semibold text-ink-body">Password</Text>
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholder="••••••••"
                placeholderTextColor="#9CA3AF"
                className="rounded-input border border-border-input bg-surface px-4 py-3 text-[14px] text-ink"
              />
            </View>

            {error ? <Text className="text-[12px] text-red-600">{error}</Text> : null}

            <Pressable
              onPress={submit}
              className="mt-2 flex-row items-center justify-center gap-2 rounded-card bg-primary py-3.5 active:bg-primary-pressed">
              <Text className="text-[15px] font-bold text-white">Sign in</Text>
              <Feather name="arrow-right" size={16} color="#FFFFFF" />
            </Pressable>
          </View>

          <Text className="mt-6 text-center text-[11.5px] text-ink-muted">
            {mode === 'individual'
              ? '£8.99/month · 3-day free trial · cancel anytime'
              : "Covered by your organisation's plan"}
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
