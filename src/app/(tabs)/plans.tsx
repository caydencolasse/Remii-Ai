import { router } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { useState } from 'react';

import { Avatar } from '@/components/remii';
import { TabPage } from '@/components/tab-page';
import { Button, Item, Sheet, T } from '@/components/ui';
import type { ClayName } from '@/constants/clay-icons';
import { Colors } from '@/constants/theme';
import { ask } from '@/lib/ask';
import { useLive } from '@/lib/db';
import { createPlan, listPlans, planStatus, type Area } from '@/lib/store/plans';

const AREAS: Record<Area, { icon: ClayName; name: string; detail: string; about: string }> = {
  home: { icon: 'home', name: 'Home', detail: 'Outages, water, supplies, getting out', about: 'what you have at home and who lives there' },
  vehicle: { icon: 'car', name: 'Vehicle', detail: 'Car kit, winter driving, breakdowns', about: "what's in your car and where you drive" },
  family: { icon: 'family', name: 'Family', detail: 'Meeting point, phone numbers, school pickup', about: 'who is in your family and where you would meet' },
  outdoors: { icon: 'outdoors', name: 'Outdoors', detail: 'Hikes, camping, off-road trips', about: 'where you go and what you carry' },
};

export default function PlansScreen() {
  const plans = useLive(listPlans);
  const [area, setArea] = useState<Area | null>(null);
  const chosen = area && AREAS[area];
  return (
    <TabPage title="Plans" expression={plans.length && plans.every((p) => p.items.length && p.items.every((i) => i.done)) ? 'happy' : 'calm'}>
      {plans.length ? <T variant="secondary" color={Colors.textSecondary}>Tracking</T> : null}
      {plans.map((p) => (
        <Item key={p.id} icon={AREAS[p.area].icon} title={p.title} detail={planStatus(p)} onPress={() => router.push(`/plans/${p.id}`)} />
      ))}
      <T variant="secondary" color={Colors.textSecondary}>Create a plan</T>
      {(Object.keys(AREAS) as Area[]).map((key) => (
        <Item
          key={key} icon={AREAS[key].icon} title={AREAS[key].name} detail={AREAS[key].detail} onPress={() => setArea(key)}
          right={<ChevronRight size={20} color={Colors.textSecondary} />}
        />
      ))}
      <Sheet visible={area !== null} onClose={() => setArea(null)}>
        <Avatar expression="explaining" />
        <T variant="heading">{`Create a ${chosen?.name.toLowerCase()} plan`}</T>
        <T color={Colors.textSecondary}>
          {`I'll ask about ${chosen?.about}, then write a checklist you can save. This needs a connection. With no signal, start a blank one.`}
        </T>
        <Button
          title="Let's do it"
          onPress={() => {
            setArea(null);
            ask(`Help me make a ${chosen?.name.toLowerCase()} plan. Ask me a few questions first.`);
          }}
        />
        <Button
          kind="light" title="Start a blank checklist"
          onPress={() => {
            if (!area) return;
            setArea(null);
            router.push(`/plans/${createPlan({ title: `${AREAS[area].name} plan`, area, items: [] })}`);
          }}
        />
        <Button kind="plain" title="Not now" onPress={() => setArea(null)} />
      </Sheet>
    </TabPage>
  );
}
