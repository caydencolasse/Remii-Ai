import { Card, Page, SwitchRow, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { saveSettings, useSettings } from '@/lib/store/kv';

export default function BriefingSettingsScreen() {
  const s = useSettings();
  return (
    <Page title="What Remii watches">
      <Card>
        <SwitchRow title="Weather alerts and forecast" detail="US only. Checked when you open Briefing." value={s.weather} onChange={(weather) => saveSettings({ weather })} />
        <SwitchRow title="Earthquakes near you" detail="Magnitude 2.5 and up, within 200 miles, in the past day. From the US Geological Survey." value={s.quakes} onChange={(quakes) => saveSettings({ quakes })} />
        <SwitchRow title="Wildfires near you" detail="US fires of 10 acres and up, within 100 miles. From the National Interagency Fire Center." value={s.fires} onChange={(fires) => saveSettings({ fires })} />
        <SwitchRow title="Major disasters worldwide" detail="Orange and red alerts from the UN and European Commission's GDACS." value={s.world} onChange={(world) => saveSettings({ world })} />
        <SwitchRow title="Unfinished plans" detail="Items still missing from your plans" value={s.planGaps} onChange={(planGaps) => saveSettings({ planGaps })} last />
      </Card>
      <T color={Colors.textSecondary}>
        These lists can be late or miss something, and Remii does not send them as notifications yet. Keep your phone&apos;s own emergency alerts turned on.
      </T>
    </Page>
  );
}
