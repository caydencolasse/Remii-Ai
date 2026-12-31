import { StyleSheet, View } from 'react-native';

import { Gradient, T } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';

export function Steps({ steps, large }: { steps: string[]; large?: boolean }) {
  return (
    <View style={styles.list}>
      {steps.map((step, i) => (
        <View key={i} style={styles.step}>
          <Gradient style={styles.number}><T variant="label" color={Colors.onRed}>{i + 1}</T></Gradient>
          <T variant={large ? 'heading' : 'body'} style={styles.text}>{step}</T>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: Spacing.md },
  step: { flexDirection: 'row', gap: Spacing.md },
  number: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
});
