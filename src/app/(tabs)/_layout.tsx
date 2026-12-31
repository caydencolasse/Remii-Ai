import { Redirect, Tabs } from 'expo-router';

import { TabBar } from '@/components/tab-bar';
import { Colors } from '@/constants/theme';
import { useSettings } from '@/lib/store/kv';

export default function TabsLayout() {
  const { welcomed } = useSettings();
  if (!welcomed) return <Redirect href="/welcome" />;
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: Colors.background } }}>
      <Tabs.Screen name="index" options={{ title: 'Chat' }} />
      <Tabs.Screen name="briefing" options={{ title: 'Briefing' }} />
      <Tabs.Screen name="ideas" options={{ title: 'Ideas' }} />
      <Tabs.Screen name="plans" options={{ title: 'Plans' }} />
      <Tabs.Screen name="library" options={{ title: 'Library' }} />
    </Tabs>
  );
}
