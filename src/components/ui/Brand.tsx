import { Text, View } from 'react-native';

export function Wordmark({ size = 19 }: { size?: number }) {
  return (
    <Text
      style={{ fontSize: size, letterSpacing: -0.03 * size }}
      className="font-extrabold text-ink">
      Career Coach<Text className="text-primary">.</Text>
    </Text>
  );
}

export function BrandLockup({ size = 24 }: { size?: number }) {
  return (
    <View className="items-center gap-1">
      <Wordmark size={size} />
      <Text className="text-[11px] font-semibold text-ink-secondary/80">
        by Chikara Intelligence
      </Text>
    </View>
  );
}
