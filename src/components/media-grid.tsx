import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ImageIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { Empty } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useLive } from '@/lib/db';
import { fileUri } from '@/lib/files';
import { listDocuments } from '@/lib/store/records';

export function MediaGrid() {
  const photos = useLive(() => listDocuments().filter((d) => d.kind === 'photo'));
  if (!photos.length) return <Empty icon={ImageIcon} title="No photos yet" detail="Photos you send to Remii are saved here, on this phone." />;
  return (
    <View style={styles.grid}>
      {photos.map((p) => (
        <Pressable key={p.id} accessibilityRole="imagebutton" accessibilityLabel={p.title} style={styles.cell} onPress={() => router.push(`/library/${p.id}`)}>
          <Image source={p.file ? fileUri(p.file) : null} style={styles.photo} contentFit="cover" />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  cell: { width: '31%', aspectRatio: 1 },
  photo: { flex: 1, borderRadius: Radius.card, backgroundColor: Colors.chip },
});
