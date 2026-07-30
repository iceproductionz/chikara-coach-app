import { Modal, Pressable, View } from 'react-native';

interface Props {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

/** Simple scrim + bottom sheet (16px top radius per design system). */
export function BottomSheet({ visible, onClose, children }: Props) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end">
        <Pressable className="absolute inset-0 bg-black/40" onPress={onClose} />
        <View className="rounded-t-sheet bg-surface px-5 pb-10 pt-3">
          <View className="mb-4 h-1 w-10 self-center rounded-full bg-border-input" />
          {children}
        </View>
      </View>
    </Modal>
  );
}
