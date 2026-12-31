import { LinearGradient } from 'expo-linear-gradient';
import type { LucideIcon } from 'lucide-react-native';
import { createContext, use, type ReactNode } from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View,
  type PressableProps, type StyleProp, type TextInputProps, type TextProps, type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Gradients, Radius, Spacing, TouchTarget, Type } from '@/constants/theme';

export const TextScale = createContext(1);

const FONT = { '400': 'Inter_400Regular', '500': 'Inter_500Medium', '600': 'Inter_600SemiBold' } as const;

type TProps = TextProps & { variant?: keyof typeof Type; color?: string; center?: boolean };

/** All text in the app goes through here, so the font and the text-size setting apply everywhere. */
export function T({ variant = 'body', color = Colors.ink, center, style, ...rest }: TProps) {
  const scale = use(TextScale);
  const { fontWeight, fontSize, lineHeight } = Type[variant];
  return (
    <Text
      {...rest}
      style={[
        { fontFamily: FONT[fontWeight], fontSize: fontSize * scale, lineHeight: lineHeight * scale, color },
        center && styles.center,
        style,
      ]}
    />
  );
}

export function Gradient({ kind = 'brand', style, children }: { kind?: keyof typeof Gradients; style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  const g = Gradients[kind];
  return (
    <LinearGradient colors={g.colors} locations={g.locations} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={style}>
      {children}
    </LinearGradient>
  );
}

type ButtonProps = {
  title: string;
  onPress: () => void;
  icon?: LucideIcon;
  kind?: 'primary' | 'light' | 'plain' | 'danger';
  busy?: boolean;
  disabled?: boolean;
};

export function Button({ title, onPress, icon: Icon, kind = 'primary', busy, disabled }: ButtonProps) {
  const color = kind === 'primary' ? Colors.onRed : kind === 'danger' ? Colors.red : kind === 'plain' ? Colors.textSecondary : Colors.ink;
  const inside = (
    <>
      {busy ? <ActivityIndicator color={color} /> : Icon ? <Icon size={20} color={color} /> : null}
      <T variant="bodyStrong" color={color} style={styles.shrink}>{title}</T>
    </>
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || busy, busy }}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [disabled && styles.disabled, pressed && styles.pressed]}>
      {kind === 'primary'
        ? <Gradient style={styles.button}>{inside}</Gradient>
        : <View style={[styles.button, kind !== 'plain' && styles.light]}>{inside}</View>}
    </Pressable>
  );
}

/** Round icon button. The label is read out by VoiceOver. */
export function IconButton({ icon: Icon, label, size = TouchTarget, tone = 'light', ...rest }: PressableProps & {
  icon: LucideIcon; label: string; size?: number; tone?: 'light' | 'brand' | 'none';
}) {
  const shape = { width: size, height: size, borderRadius: size / 2 };
  const icon = <Icon size={size * 0.46} color={tone === 'brand' ? Colors.onRed : Colors.ink} />;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} {...rest}>
      {tone === 'brand'
        ? <Gradient style={[styles.icon, shape]}>{icon}</Gradient>
        : <View style={[styles.icon, shape, tone === 'light' && styles.raised]}>{icon}</View>}
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Row({ icon: Icon, title, detail, right, onPress, last }: {
  icon?: LucideIcon; title: string; detail?: string; right?: ReactNode; onPress?: () => void; last?: boolean;
}) {
  const text = (
    <>
      {Icon && <Icon size={20} color={Colors.ink} />}
      <View style={styles.fill}>
        <T variant="bodyStrong">{title}</T>
        {detail ? <T variant="secondary" color={Colors.textSecondary}>{detail}</T> : null}
      </View>
    </>
  );
  // `right` sits beside the pressable, not in it, so screen readers can reach a button placed there.
  return (
    <View style={[styles.row, onPress && styles.rowTight, !last && styles.divided]}>
      {onPress
        ? <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.rowPress, pressed && styles.pressed]}>{text}</Pressable>
        : text}
      {right}
    </View>
  );
}

export function SwitchRow({ title, detail, value, onChange, last }: {
  title: string; detail?: string; value: boolean; onChange: (v: boolean) => void; last?: boolean;
}) {
  return (
    <Row
      title={title} detail={detail} last={last}
      right={<Switch accessibilityLabel={title} value={value} onValueChange={onChange} trackColor={{ true: Colors.green, false: Colors.line }} />}
    />
  );
}

export function Field({ label, hint, style, ...rest }: TextInputProps & { label: string; hint?: string }) {
  const scale = use(TextScale);
  return (
    <View style={styles.field}>
      <T variant="caption" color={Colors.textSecondary}>{label}</T>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={Colors.textSecondary}
        {...rest}
        style={[styles.input, { fontSize: Type.bodyStrong.fontSize * scale }, rest.multiline && styles.tall, style]}
      />
      {hint ? <T variant="caption" color={Colors.textSecondary}>{hint}</T> : null}
    </View>
  );
}

/** A scrolling page with a title, used by every screen that is not a tab. */
export function Page({ title, intro, children, footer }: { title?: string; intro?: string; children: ReactNode; footer?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={styles.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={insets.top + 44}>
      <ScrollView
        contentContainerStyle={[styles.pageContent, { paddingBottom: insets.bottom + Spacing.xxl }]}
        keyboardShouldPersistTaps="handled">
        {title ? <T variant="title" accessibilityRole="header">{title}</T> : null}
        {intro ? <T color={Colors.textSecondary}>{intro}</T> : null}
        {children}
      </ScrollView>
      {footer ? <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.md }]}>{footer}</View> : null}
    </KeyboardAvoidingView>
  );
}

export function Sheet({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={styles.scrim} accessibilityLabel="Close" onPress={onClose} />
        <View style={styles.sheetHolder}>
          <View style={[styles.sheet, { marginBottom: Math.max(insets.bottom, Spacing.md) }]}>{children}</View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function Empty({ icon: Icon, title, detail, children }: { icon: LucideIcon; title: string; detail: string; children?: ReactNode }) {
  return (
    <View style={styles.empty}>
      <Icon size={44} color={Colors.textSecondary} strokeWidth={1.75} />
      <T variant="heading" center>{title}</T>
      <T color={Colors.textSecondary} center>{detail}</T>
      {children}
    </View>
  );
}

export function Segments<K extends string>({ value, options, onChange }: { value: K; options: Record<K, string>; onChange: (k: K) => void }) {
  return (
    <View style={styles.segments} accessibilityRole="tablist">
      {(Object.keys(options) as K[]).map((k) => (
        <Pressable
          key={k} accessibilityRole="tab" accessibilityState={{ selected: k === value }} onPress={() => onChange(k)}
          style={[styles.segment, k === value && styles.segmentOn]}>
          <T variant="bodyStrong" color={k === value ? Colors.onInk : Colors.ink}>{options[k]}</T>
        </Pressable>
      ))}
    </View>
  );
}

/** One line in a tab's list: an icon tile, a title and a detail. */
export function Item({ icon: Icon, title, detail, onPress, tag, right }: {
  icon: LucideIcon; title: string; detail?: string; onPress: () => void; tag?: ReactNode; right?: ReactNode;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
      <View style={styles.tile}><Icon size={20} color={Colors.ink} /></View>
      <View style={[styles.fill, styles.itemText]}>
        <T variant="heading">{title}</T>
        {detail ? <T variant="secondary" color={Colors.textSecondary}>{detail}</T> : null}
        {tag}
      </View>
      {right}
    </Pressable>
  );
}

/** Marks a guide no qualified person has checked yet. */
export function DraftTag() {
  return (
    <View style={styles.draft}>
      <T variant="label" color={Colors.red}>Draft, not reviewed</T>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  shrink: { flexShrink: 1 },
  fill: { flex: 1 },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.7 },
  button: {
    minHeight: 52, borderRadius: Radius.pill, paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm,
  },
  light: { backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.line },
  icon: { alignItems: 'center', justifyContent: 'center' },
  raised: { backgroundColor: Colors.card, boxShadow: '0 2px 6px rgba(22,22,22,0.08)' },
  card: { backgroundColor: Colors.card, borderRadius: Radius.card, padding: Spacing.lg, gap: Spacing.sm },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.md },
  rowTight: { paddingVertical: 0 },
  rowPress: { flex: 1, minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.md },
  divided: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.line },
  field: { gap: Spacing.xs },
  input: {
    minHeight: 48, borderRadius: Radius.card, borderWidth: 1, borderColor: Colors.line, backgroundColor: Colors.card,
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, color: Colors.ink, fontFamily: FONT['400'],
  },
  tall: { minHeight: 96, textAlignVertical: 'top' },
  page: { flex: 1, backgroundColor: Colors.background },
  pageContent: { padding: Spacing.xl, gap: Spacing.lg },
  footer: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.md, gap: Spacing.sm },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: Colors.scrim },
  sheetHolder: { flex: 1, justifyContent: 'flex-end', pointerEvents: 'box-none' },
  sheet: { marginHorizontal: Spacing.sm, backgroundColor: Colors.card, borderRadius: Radius.sheet, padding: Spacing.xxl, gap: Spacing.lg },
  empty: { alignItems: 'center', gap: Spacing.sm, paddingVertical: 56, paddingHorizontal: Spacing.xl },
  segments: { flexDirection: 'row', padding: Spacing.xs, borderRadius: Radius.pill, backgroundColor: Colors.chip },
  segment: { flex: 1, minHeight: TouchTarget, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  segmentOn: { backgroundColor: Colors.ink },
  item: {
    flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.lg, paddingVertical: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.line,
  },
  itemText: { gap: Spacing.xs },
  tile: { width: 40, height: 40, borderRadius: Spacing.md, backgroundColor: Colors.chip, alignItems: 'center', justifyContent: 'center' },
  draft: { alignSelf: 'flex-start', backgroundColor: Colors.redTint, borderRadius: Radius.pill, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs },
});
