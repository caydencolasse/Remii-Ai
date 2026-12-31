import { BatteryMedium, Car, Clock, FileText, ShoppingBag, Users } from 'lucide-react-native';
import { router } from 'expo-router';
import { useState } from 'react';

import { CheckInSheet } from '@/components/check-in-sheet';
import { TabPage } from '@/components/tab-page';
import { Item } from '@/components/ui';
import { ask } from '@/lib/ask';

export default function IdeasScreen() {
  const [checkIn, setCheckIn] = useState(false);
  return (
    <TabPage title="Ideas">
      <Item
        icon={Car} title="I can build your car kit from what you already own" detail="Tell me what's in the trunk. I'll mark the gaps."
        onPress={() => ask('Help me build a car kit from what I already own. Ask me what is in my trunk.')}
      />
      <Item icon={Clock} title="I can check on you during the next storm" detail="Pick a time. I'll notify you, even with no signal." onPress={() => setCheckIn(true)} />
      <Item
        icon={Users} title="I can make a one-page family plan for the fridge" detail="Meeting point, phone numbers, who picks up the kids. You can print it."
        onPress={() => ask('Help me make a one-page family plan. Ask me what you need to know.')}
      />
      <Item icon={FileText} title="I can keep your own guides ready offline" detail="Add a PDF or note. I can search it with no signal." onPress={() => router.navigate('/library')} />
      <Item
        icon={BatteryMedium} title="I can test your flashlights and power banks with you" detail="A quick check, one item at a time."
        onPress={() => ask('Walk me through testing my flashlights and power banks, one at a time.')}
      />
      <Item
        icon={ShoppingBag} title="I can suggest safety tools for your car" detail="Made by resqme, the company behind Remii. Needs a connection."
        onPress={() => ask('Which resqme products should I keep in my car, and why?')}
      />
      <CheckInSheet visible={checkIn} onClose={() => setCheckIn(false)} />
    </TabPage>
  );
}
