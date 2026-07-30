import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { BrandLockup } from '@/components/ui/Brand';
import { useAuthStore } from '@/stores/auth';

const FEATURES = [
  'Unlimited coaching conversations',
  'Persistent career memory',
  'Focus sessions for interviews, promotions & more',
  'UK data residency (eu-west-2)',
];

function billingStartDate() {
  const d = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  return d.toLocaleDateString([], { day: 'numeric', month: 'short' });
}

export default function PaywallScreen() {
  const router = useRouter();
  const startTrial = useAuthStore((s) => s.startTrial);
  const pendingUser = useAuthStore((s) => s.pendingUser);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [card, setCard] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');

  // Mock payment flow — replaced by the Stripe payment sheet (docs/features/ui/08).
  const pay = () => {
    setSheetOpen(false);
    startTrial();
    router.replace('/');
  };

  if (!pendingUser) {
    router.replace('/login');
    return null;
  }

  return (
    <SafeAreaView className="flex-1 bg-page-bg">
      <View className="flex-1 justify-center px-6">
        <View className="items-center">
          <BrandLockup size={24} />
        </View>

        <Text className="mt-8 text-center text-[34px] font-black leading-10 text-ink">
          3 days free
        </Text>
        <Text className="text-center text-[14px] font-semibold text-ink-secondary">
          then £8.99/month · cancel anytime
        </Text>

        <View className="mt-8 gap-3 rounded-card border border-border bg-surface p-5">
          {FEATURES.map((f) => (
            <View key={f} className="flex-row items-center gap-2.5">
              <Feather name="check" size={16} color="#5750F1" />
              <Text className="flex-1 text-[13.5px] text-ink-body">{f}</Text>
            </View>
          ))}
        </View>

        <Pressable
          onPress={() => setSheetOpen(true)}
          className="mt-6 items-center rounded-card bg-primary py-3.5 active:bg-primary-pressed">
          <Text className="text-[15px] font-bold text-white">Start free trial</Text>
        </Pressable>
        <Text className="mt-2 text-center text-[11px] text-ink-muted">
          £0.00 today. Billing starts {billingStartDate()} unless you cancel.
        </Text>

        <Pressable className="mt-6" hitSlop={8}>
          <Text className="text-center text-[12.5px] font-semibold text-primary">
            Restore purchase
          </Text>
        </Pressable>
      </View>

      <BottomSheet visible={sheetOpen} onClose={() => setSheetOpen(false)}>
        <Text className="text-[17px] font-extrabold text-ink">Start your trial</Text>
        <Text className="mt-0.5 text-[12.5px] text-ink-secondary">
          £0.00 today · £8.99/mo from {billingStartDate()}
        </Text>

        <Pressable className="mt-4 items-center rounded-card bg-ink py-3 active:opacity-80">
          <Text className="text-[15px] font-bold text-white">
            {Platform.OS === 'ios' ? ' Pay' : 'Google Pay'}
          </Text>
        </Pressable>

        <View className="my-4 flex-row items-center gap-3">
          <View className="h-px flex-1 bg-border" />
          <Text className="text-[11px] font-semibold uppercase text-ink-muted">
            or pay with card
          </Text>
          <View className="h-px flex-1 bg-border" />
        </View>

        <TextInput
          value={card}
          onChangeText={setCard}
          placeholder="Card number"
          placeholderTextColor="#9CA3AF"
          keyboardType="number-pad"
          className="rounded-input border border-border-input bg-surface px-4 py-3 text-[14px] text-ink"
        />
        <View className="mt-2 flex-row gap-2">
          <TextInput
            value={expiry}
            onChangeText={setExpiry}
            placeholder="MM / YY"
            placeholderTextColor="#9CA3AF"
            keyboardType="number-pad"
            className="flex-1 rounded-input border border-border-input bg-surface px-4 py-3 text-[14px] text-ink"
          />
          <TextInput
            value={cvc}
            onChangeText={setCvc}
            placeholder="CVC"
            placeholderTextColor="#9CA3AF"
            keyboardType="number-pad"
            className="flex-1 rounded-input border border-border-input bg-surface px-4 py-3 text-[14px] text-ink"
          />
        </View>

        <Pressable
          onPress={pay}
          className="mt-4 items-center rounded-card bg-primary py-3.5 active:bg-primary-pressed">
          <Text className="text-[15px] font-bold text-white">Start trial — £0.00 today</Text>
        </Pressable>
        <View className="mt-3 flex-row items-center justify-center gap-1.5">
          <Feather name="lock" size={11} color="#9CA3AF" />
          <Text className="text-[11px] text-ink-muted">Secured by Stripe</Text>
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}
