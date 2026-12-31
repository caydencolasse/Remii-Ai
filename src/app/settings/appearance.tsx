import { Card, Page, SwitchRow, T } from '@/components/ui';
import { saveSettings, useSettings } from '@/lib/store/kv';

export default function AppearanceScreen() {
  const { largeText } = useSettings();
  return (
    <Page title="Appearance">
      <Card><SwitchRow title="Larger text" detail="On top of your phone's own text size" value={largeText} onChange={(v) => saveSettings({ largeText: v })} last /></Card>
      <Card><T variant="heading">This is how Remii looks</T><T>Fill the bathtub if you are on a well.</T></Card>
    </Page>
  );
}
