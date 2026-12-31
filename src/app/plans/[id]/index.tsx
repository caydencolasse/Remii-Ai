import { router, useLocalSearchParams } from 'expo-router';
import { Circle, CircleCheck, Plus, Share2, ShoppingBag, X } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { Button, Card, Field, IconButton, Page, T } from '@/components/ui';
import { Colors, Spacing, TouchTarget } from '@/constants/theme';
import { ask } from '@/lib/ask';
import { useLive } from '@/lib/db';
import { addPlanItem, deletePlan, deletePlanItem, getPlan, planStatus, renamePlan, setItemDone } from '@/lib/store/plans';

export default function PlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const plan = useLive(() => getPlan(id), [id]);
  const [text, setText] = useState('');
  const [title, setTitle] = useState<string | null>(null);
  if (!plan) return <Page title="Plan"><T color={Colors.textSecondary}>This plan is no longer saved.</T></Page>;

  const missing = plan.items.filter((i) => !i.done).map((i) => i.text);
  const add = () => {
    if (text.trim()) addPlanItem(id, text.trim());
    setText('');
  };
  const remove = () =>
    Alert.alert('Delete this plan?', 'It is only saved on this phone, so it cannot be brought back.', [
      { text: 'Keep it', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { router.back(); deletePlan(id); } },
    ]);
  return (
    <Page title={title === null ? plan.title : undefined} intro={planStatus(plan)}>
      {title !== null ? (
        <>
          <Field label="Plan name" value={title} onChangeText={setTitle} maxLength={80} autoFocus />
          <Button title="Save name" disabled={!title.trim()} onPress={() => { renamePlan(id, title.trim()); setTitle(null); }} />
        </>
      ) : null}
      {plan.items.length ? (
        <Card>
          {plan.items.map((item) => {
            const Icon = item.done ? CircleCheck : Circle;
            return (
              <View key={item.id} style={styles.item}>
                <Pressable
                  accessibilityRole="checkbox" accessibilityState={{ checked: item.done }} accessibilityLabel={item.text}
                  onPress={() => setItemDone(item.id, !item.done)} style={styles.check}>
                  <Icon size={24} color={item.done ? Colors.green : Colors.textSecondary} />
                  <T color={item.done ? Colors.textSecondary : Colors.ink} style={styles.fill}>{item.text}</T>
                </Pressable>
                <IconButton icon={X} label={`Remove ${item.text}`} tone="none" onPress={() => deletePlanItem(item.id)} />
              </View>
            );
          })}
        </Card>
      ) : null}
      <Field label="Add an item" value={text} onChangeText={setText} onSubmitEditing={add} returnKeyType="done" submitBehavior="submit" maxLength={200} />
      <Button kind="light" icon={Plus} title="Add" disabled={!text.trim()} onPress={add} />
      {missing.length ? (
        <Button
          kind="light" icon={ShoppingBag} title="Ask Remii about what is missing"
          onPress={() => ask(`My ${plan.title} is still missing: ${missing.slice(0, 10).join('; ')}. What should I get first, and why?`)}
        />
      ) : null}
      {plan.items.length ? <Button icon={Share2} title="Share or print" onPress={() => router.push(`/plans/${id}/share`)} /> : null}
      {title === null ? <Button kind="plain" title="Rename" onPress={() => setTitle(plan.title)} /> : null}
      <Button kind="danger" title="Delete plan" onPress={remove} />
    </Page>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  item: { flexDirection: 'row', alignItems: 'center' },
  check: { flex: 1, minHeight: TouchTarget, flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.sm },
});
