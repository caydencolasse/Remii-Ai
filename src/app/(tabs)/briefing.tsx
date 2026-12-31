import { router } from 'expo-router';
import { Clock, CloudSun, SlidersHorizontal, SquareCheckBig, TriangleAlert } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { RefreshControl } from 'react-native';

import { TabPage } from '@/components/tab-page';
import { Button, Card, Empty, IconButton, Item, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { getWeather, planGaps, refreshWeather, type Refreshed } from '@/lib/briefing';
import { useLive } from '@/lib/db';
import { useSettings } from '@/lib/store/kv';
import { listPlans } from '@/lib/store/plans';
import { listCheckIns } from '@/lib/store/records';
import { formatAge, formatWhen } from '@/lib/time';

const PROBLEM: Record<Exclude<Refreshed, 'ok'>, string> = {
  'no-location': 'Weather alerts need your location. Remii rounds it to about half a mile before asking the US National Weather Service.',
  'outside-us': 'Weather alerts only cover the United States for now.',
  failed: "I can't check the weather without a connection. This is the last copy I saved.",
};

export default function BriefingScreen() {
  const settings = useSettings();
  const weather = useLive(getWeather);
  const gaps = useLive(() => planGaps(listPlans()));
  const checkIns = useLive(listCheckIns);
  const [result, setResult] = useState<Refreshed | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = async (ask: boolean) => {
    setBusy(true);
    setResult(await refreshWeather(ask));
    setBusy(false);
  };
  useEffect(() => {
    if (!settings.weather) return;
    let open = true;
    void refreshWeather(false).then((r) => open && setResult(r));
    return () => {
      open = false;
    };
  }, [settings.weather]);

  const problem = settings.weather && result && result !== 'ok' ? result : null;
  const alerts = settings.weather ? weather?.alerts.filter((a) => !a.ends || Date.parse(a.ends) > (weather?.at ?? 0)) ?? [] : [];
  const nothing = !alerts.length && !(settings.weather && weather) && !checkIns.length && !(settings.planGaps && gaps.length) && !problem;
  return (
    <TabPage
      title="Briefing" expression={alerts.length ? 'attention' : 'calm'}
      right={<IconButton icon={SlidersHorizontal} label="What Remii watches" onPress={() => router.push('/briefing/settings')} />}
      refresh={<RefreshControl refreshing={busy} onRefresh={() => void refresh(true)} />}>
      {problem ? (
        <Card>
          <T color={Colors.textSecondary}>{problem === 'failed' && !weather ? "I can't check the weather without a connection." : PROBLEM[problem]}</T>
          {problem === 'outside-us' ? null : (
            <Button kind="light" title={problem === 'no-location' ? 'Use my location' : 'Try again'} busy={busy} onPress={() => void refresh(true)} />
          )}
        </Card>
      ) : null}
      {alerts.map((a) => (
        <Item
          key={a.id} icon={TriangleAlert} title={a.event} detail={a.headline}
          onPress={() => router.push({ pathname: '/briefing/[id]', params: { id: a.id } })}
        />
      ))}
      {settings.weather && weather?.forecast.length ? (
        <Item
          icon={CloudSun} title={`${weather.forecast[0].name}: ${weather.forecast[0].summary}`}
          detail={`${alerts.length ? '' : 'No weather alerts. '}${weather.place}, checked ${formatAge(weather.at)}`}
          onPress={() => router.push({ pathname: '/briefing/[id]', params: { id: 'forecast' } })}
        />
      ) : null}
      {checkIns.map((c) => <Item key={c.id} icon={Clock} title={c.question} detail={`Check-in, ${formatWhen(c.at)}`} onPress={() => router.push(`/check-in/${c.id}`)} />)}
      {settings.planGaps ? gaps.map((g) => <Item key={g.id} icon={SquareCheckBig} title={g.title} detail={g.detail} onPress={() => router.push(`/plans/${g.id}`)} />) : null}
      {nothing ? <Empty icon={CloudSun} title="Nothing to report" detail="Weather alerts, check-ins and unfinished plans show here." /> : null}
    </TabPage>
  );
}
