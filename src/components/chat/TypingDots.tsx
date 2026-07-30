import { useEffect, useState } from 'react';
import { Animated, View } from 'react-native';

function Dot({ delay }: { delay: number }) {
  const [y] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(y, { toValue: -4, duration: 220, useNativeDriver: true }),
        Animated.timing(y, { toValue: 0, duration: 220, useNativeDriver: true }),
        Animated.delay(400 - delay),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [delay, y]);

  return (
    <Animated.View
      style={{ transform: [{ translateY: y }] }}
      className="h-2 w-2 rounded-full bg-primary/70"
    />
  );
}

export function TypingDots() {
  return (
    <View className="flex-row items-center gap-1 self-start px-1 py-2">
      <Dot delay={0} />
      <Dot delay={130} />
      <Dot delay={260} />
    </View>
  );
}
