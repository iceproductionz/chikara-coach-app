import { Redirect, Stack } from 'expo-router';
import { useEffect } from 'react';

import { useAuthStore } from '@/stores/auth';
import { useCoachStore } from '@/stores/coach';

export default function AppLayout() {
  const session = useAuthStore((s) => s.session);
  const bootstrap = useCoachStore((s) => s.bootstrap);

  useEffect(() => {
    if (session) bootstrap(session.user.name);
  }, [session, bootstrap]);

  if (!session) return <Redirect href="/login" />;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(main)" />
      <Stack.Screen name="focus-thread/[id]" />
    </Stack>
  );
}
