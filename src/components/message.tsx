import * as Clipboard from 'expo-clipboard';
import { Image } from 'expo-image';
import { router, type Href } from 'expo-router';
import { Clock, ExternalLink, ListPlus, Phone, RotateCw, Siren, SquareCheckBig, UserRound } from 'lucide-react-native';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Steps } from '@/components/steps';
import { Button, Card, DraftTag, Gradient, T } from '@/components/ui';
import { Colors, Radius, Spacing, TouchTarget } from '@/constants/theme';
import { retry, savePlan, send } from '@/lib/chat';
import { fileUri } from '@/lib/files';
import type { Action, ProductCard, Reply } from '@/lib/reply';
import { dial } from '@/lib/sos';
import type { Message } from '@/lib/store/chats';

const open = (url: string) => void Linking.openURL(url).catch(() => undefined);

export function MessageView({ message, last }: { message: Message; last: boolean }) {
  if (message.role === 'user') {
    return (
      <Gradient kind="user" style={[styles.bubble, styles.mine]}>
        {message.image ? <Image source={fileUri(message.image)} style={styles.photo} contentFit="cover" accessibilityLabel="Your photo" /> : null}
        <T color={Colors.onInk} selectable>{message.text}</T>
      </Gradient>
    );
  }
  return message.reply ? <ReplyView id={message.id} reply={message.reply} last={last} /> : null;
}

function ReplyView({ id, reply, last }: { id: string; reply: Reply; last: boolean }) {
  return (
    <View style={styles.reply}>
      {reply.guide && !reply.guide.reviewed ? <DraftTag /> : null}
      {reply.text || reply.steps.length ? (
        <Pressable
          accessibilityHint="Press and hold to copy"
          onLongPress={() => void Clipboard.setStringAsync([reply.text, ...reply.steps].join('\n'))}
          style={[styles.bubble, styles.theirs]}>
          {reply.text ? <T>{reply.text}</T> : null}
          {reply.steps.length ? <Steps steps={reply.steps} /> : null}
        </Pressable>
      ) : null}
      {reply.guide ? <Chip icon={ListPlus} title={`Open ${reply.guide.title}`} onPress={() => router.push(`/library/${reply.guide!.id}`)} /> : null}
      {reply.excerpts.map((e, i) => (
        <Pressable key={i} accessibilityRole="button" onPress={() => router.push(e.route as Href)}>
          <Card>
            <T variant="label" color={Colors.textSecondary}>{e.title}</T>
            <T>{e.text}</T>
          </Card>
        </Pressable>
      ))}
      {reply.products.length ? <Products products={reply.products} /> : null}
      {reply.plan ? <PlanCard id={id} reply={reply} /> : null}
      {reply.sources.map((s) => <Chip key={s.url} icon={ExternalLink} title={s.title} onPress={() => open(s.url)} />)}
      {reply.notes.map((n, i) => (
        <View key={i} style={styles.note}>
          <Clock size={16} color={Colors.textSecondary} />
          <T variant="caption" color={Colors.textSecondary} style={styles.fill}>{n}</T>
        </View>
      ))}
      {reply.checkInId ? <Chip icon={Clock} title="See check-in" onPress={() => router.push(`/check-in/${reply.checkInId}`)} /> : null}
      {reply.actions.filter((a) => last || a !== 'retry').map((a) => <ActionButton key={a} action={a} />)}
      {last && reply.suggestions.length ? (
        <View style={styles.suggestions}>
          {reply.suggestions.map((s) => <Chip key={s} title={s} onPress={() => void send(s)} />)}
        </View>
      ) : null}
    </View>
  );
}

export function Chip({ icon: Icon, title, onPress }: { icon?: typeof Clock; title: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.chip, pressed && styles.pressed]}>
      {Icon ? <Icon size={18} color={Colors.ink} /> : null}
      <T variant="secondary" style={styles.shrink}>{title}</T>
    </Pressable>
  );
}

function ActionButton({ action }: { action: Action }) {
  switch (action) {
    case 'call911': return <Button icon={Phone} title="Call 911" onPress={() => void dial('911')} />;
    case 'call988': return (
      <>
        <Button icon={Phone} title="Call 988" onPress={() => void dial('988')} />
        <Button kind="light" title="Text 988" onPress={() => open('sms:988')} />
      </>
    );
    case 'sos': return <Button kind="light" icon={Siren} title="Open SOS" onPress={() => router.push('/sos')} />;
    case 'sign_in': return <Button kind="light" icon={UserRound} title="Sign in" onPress={() => router.push('/settings/account')} />;
    case 'retry': return <Chip icon={RotateCw} title="Try again" onPress={() => void retry()} />;
  }
}

function Products({ products }: { products: ProductCard[] }) {
  return (
    <View style={styles.reply}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.products}>
        {products.map((p) => (
          <View key={p.handle} style={styles.product}>
            {p.image ? <Image source={p.image} style={styles.productImage} contentFit="contain" /> : null}
            <T variant="label" color={Colors.red}>{p.tag}</T>
            <T variant="bodyStrong">{p.title}</T>
            <T variant="caption" color={Colors.textSecondary} style={styles.fill}>{p.reason}</T>
            <T variant="bodyStrong">{p.price}</T>
            <Button icon={ExternalLink} title="View" onPress={() => open(p.url)} />
          </View>
        ))}
      </ScrollView>
      <T variant="caption" color={Colors.textSecondary}>Made by resqme, the company behind Remii. Links open resqme.com in your browser.</T>
    </View>
  );
}

function PlanCard({ id, reply }: { id: string; reply: Reply }) {
  if (!reply.plan) return null;
  return (
    <Card>
      <T variant="heading">{reply.plan.title}</T>
      {reply.plan.items.map((item, i) => <T key={i} color={Colors.textSecondary}>{`\u2022 ${item}`}</T>)}
      {reply.planId
        ? <Button kind="light" icon={SquareCheckBig} title="Open in Plans" onPress={() => router.push(`/plans/${reply.planId}`)} />
        : <Button icon={ListPlus} title="Save to Plans" onPress={() => savePlan(id, reply)} />}
    </Card>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  shrink: { flexShrink: 1 },
  pressed: { opacity: 0.7 },
  reply: { gap: Spacing.sm, alignItems: 'stretch' },
  bubble: { borderRadius: Radius.bubble, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, gap: Spacing.md, maxWidth: '92%' },
  mine: { alignSelf: 'flex-end', borderBottomRightRadius: 5 },
  theirs: { alignSelf: 'flex-start', backgroundColor: Colors.card, borderBottomLeftRadius: 5, boxShadow: '0 1px 2px rgba(22,22,22,0.05)' },
  photo: { width: 200, height: 200, borderRadius: Radius.card },
  chip: {
    alignSelf: 'flex-start', minHeight: TouchTarget, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, maxWidth: '100%',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: Radius.bubble, borderWidth: 1, borderColor: Colors.line, backgroundColor: Colors.card,
  },
  note: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.xs },
  suggestions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  bleed: { marginHorizontal: -Spacing.lg },
  products: { paddingHorizontal: Spacing.lg, gap: Spacing.sm },
  product: { width: 184, backgroundColor: Colors.card, borderRadius: Radius.card, padding: Spacing.sm, gap: Spacing.xs },
  productImage: { height: 96, borderRadius: Radius.card - 4, borderWidth: 1, borderColor: Colors.line, backgroundColor: Colors.card },
});
