import { useState } from 'react';

import { Button, Card, Field, Page, SwitchRow, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { getWeather } from '@/lib/briefing';
import { saveSettings, useSettings } from '@/lib/store/kv';

/** The town is typed, not read from the phone's location, so the person sees exactly what is sent. */
function TownCard() {
  const s = useSettings();
  const [town, setTown] = useState(() => s.town || getWeather()?.place || '');
  const typed = town.trim();
  const on = s.local && s.town !== '';
  return (
    <Card>
      <T variant="heading">Local events near you</T>
      <T>Festivals, markets, classes, concerts and sports in the next two weeks.</T>
      <Field label="Town" placeholder="Town and state" value={town} onChangeText={setTown} autoCapitalize="words" maxLength={80} hint="When you open Briefing, at most once a day, or pull it down to refresh, only this town name and the date go to the Remii server and OpenAI, which searches the web. Your exact location is not sent." />
      {on && typed === s.town ? null : (
        <Button title={on ? 'Save town' : 'Turn on local events'} disabled={typed.length < 2} onPress={() => saveSettings({ local: true, town: typed })} />
      )}
      {on ? <T variant="secondary" color={Colors.textSecondary}>{`On for ${s.town}. You need to be signed in.`}</T> : null}
      {on ? <Button kind="light" title="Turn off local events" onPress={() => saveSettings({ local: false })} /> : null}
    </Card>
  );
}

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
      <TownCard />
      <T color={Colors.textSecondary}>
        These lists can be late or miss something, and Remii does not send them as notifications yet. Keep your phone&apos;s own emergency alerts turned on.
      </T>
    </Page>
  );
}
