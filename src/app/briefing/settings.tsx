import { Card, Page, SwitchRow, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { saveSettings, useSettings } from '@/lib/store/kv';

export default function BriefingSettingsScreen() {
  const s = useSettings();
  return (
    <Page title="What Remii watches">
      <Card>
        <SwitchRow title="Weather alerts and forecast" detail="US only. Checked when you open Briefing." value={s.weather} onChange={(weather) => saveSettings({ weather })} />
        <SwitchRow title="Unfinished plans" detail="Items still missing from your plans" value={s.planGaps} onChange={(planGaps) => saveSettings({ planGaps })} last />
      </Card>
      <T color={Colors.textSecondary}>
        Remii does not send weather alerts as notifications yet. Keep your phone&apos;s own emergency alerts turned on.
      </T>
    </Page>
  );
}
