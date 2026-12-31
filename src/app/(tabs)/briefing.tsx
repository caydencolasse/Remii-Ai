import { router } from 'expo-router';
import { CalendarDays, Clock, CloudSun, Earth, Flame, SlidersHorizontal, SquareCheckBig, TriangleAlert, Waves, type LucideIcon } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { RefreshControl } from 'react-native';

import { TabPage } from '@/components/tab-page';
import { Button, Card, Empty, IconButton, Item, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { getWeather, planGaps, refreshBriefing, type Checked, type Refreshed } from '@/lib/briefing';
import { useLive } from '@/lib/db';
import { getFeeds, type EventSource, type LiveEvent } from '@/lib/events';
import { eventDay, getLocalEvents, refreshLocalEvents } from '@/lib/local-events';
import { useSettings } from '@/lib/store/kv';
import { listPlans } from '@/lib/store/plans';
import { listCheckIns } from '@/lib/store/records';
import { formatAge, formatWhen } from '@/lib/time';

const PROBLEM: Record<Exclude<Refreshed, 'ok'>, string> = {
  'no-location': 'Alerts near you need your location. Remii rounds it to about half a mile before asking the US National Weather Service. Earthquakes and wildfires are matched on this phone.',
  'outside-us': 'Weather alerts only cover the United States for now.',
  failed: "I can't check the weather without a connection. This is the last copy I saved.",
};

const ICON: Record<EventSource, LucideIcon> = { quakes: Waves, fires: Flame, world: Earth };
const NAME: Record<EventSource, string> = { quakes: 'earthquakes', fires: 'wildfires', world: 'worldwide disasters' };
const QUIET = { quakes: 'No earthquakes of magnitude 2.5 or more within 200 miles', fires: 'No US wildfires of 10 acres or more within 100 miles' };

function EventItem({ event }: { event: LiveEvent }) {
  return (
    <Item
      icon={ICON[event.source]} title={event.title} detail={`${event.detail}. ${event.title.includes('arthquake') ? '' : 'Started '}${formatAge(event.at)}`}
      onPress={() => router.push({ pathname: '/briefing/[id]', params: { id: event.id } })}
    />
  );
}

/** Events near the person's town. The lookup takes up to a minute, so it never holds up the alerts above it. */
function LocalEvents({ town, problem, busy }: { town: string; problem: string | null; busy: boolean }) {
  const saved = useLive(() => getLocalEvents(town));
  return (
    <>
      <T variant="heading" accessibilityRole="header">{`Events near ${town}`}</T>
      {busy ? <T variant="secondary" color={Colors.textSecondary}>Looking for events. This can take a minute.</T> : null}
      {problem && !busy ? <T variant="secondary" color={Colors.red}>{problem}</T> : null}
      {saved && !busy ? (
        <T variant="caption" color={Colors.textSecondary}>
          {saved.items.length
            ? `Next two weeks. Found on the web by AI ${formatAge(saved.at)}. Check the event page before you go.`
            : `I found no events with a confirmed date in the next two weeks, checked ${formatAge(saved.at)}.`}
        </T>
      ) : null}
      {saved?.items.map((e) => (
        <Item
          key={e.id} icon={CalendarDays} title={e.title} detail={[eventDay(e), e.venue].filter(Boolean).join('. ')}
          onPress={() => router.push({ pathname: '/briefing/[id]', params: { id: e.id } })}
        />
      ))}
    </>
  );
}

export default function BriefingScreen() {
  const settings = useSettings();
  const weather = useLive(getWeather);
  const feeds = useLive(getFeeds);
  const gaps = useLive(() => planGaps(listPlans()));
  const checkIns = useLive(listCheckIns);
  const [result, setResult] = useState<Checked | null>(null);
  const [busy, setBusy] = useState(false);

  const town = settings.local ? settings.town : '';
  const [local, setLocal] = useState<{ town: string; problem: string | null } | null>(null);
  const [looking, setLooking] = useState(false);

  const lookUp = async (how: 'open' | 'pull') => {
    if (!town) return;
    setLooking(true);
    const problem = await refreshLocalEvents(town, how);
    setLocal({ town, problem });
    setLooking(false);
  };
  const refresh = async (ask: boolean) => {
    void lookUp('pull');
    setBusy(true);
    setResult(await refreshBriefing(ask));
    setBusy(false);
  };
  useEffect(() => {
    let open = true;
    void refreshBriefing(false).then((r) => open && setResult(r));
    return () => {
      open = false;
    };
  }, [settings.weather, settings.quakes, settings.fires, settings.world]);
  useEffect(() => {
    if (!town) return;
    let open = true;
    void refreshLocalEvents(town, 'open').then((problem) => open && setLocal({ town, problem }));
    return () => {
      open = false;
    };
  }, [town]);

  const problem = !result ? null : !result.located ? 'no-location' : result.weather && result.weather !== 'ok' ? result.weather : null;
  const near = (['quakes', 'fires'] as const).filter((k) => settings[k] && feeds[k]);
  const world = settings.world ? feeds.world : undefined;
  const failed = result?.failed.filter((k) => settings[k]) ?? [];
  const alerts = settings.weather ? weather?.alerts.filter((a) => !a.ends || Date.parse(a.ends) > (weather?.at ?? 0)) ?? [] : [];
  const nothing = !alerts.length && !near.length && !world && !failed.length && !(settings.weather && weather) && !checkIns.length && !(settings.planGaps && gaps.length) && !problem && !town;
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
      {near.map((k) => {
        const feed = feeds[k]!;
        return feed.items.length
          ? feed.items.slice(0, 5).map((e) => <EventItem key={e.id} event={e} />)
          : <T key={k} variant="secondary" color={Colors.textSecondary}>{`${QUIET[k]}, checked ${formatAge(feed.at)}.`}</T>;
      })}
      {failed.length ? (
        <T variant="secondary" color={Colors.red}>
          {`I couldn't check ${failed.map((k) => NAME[k]).join(' or ')} just now.${failed.some((k) => feeds[k]) ? ' Showing the last copy I saved.' : ''} Pull down to try again.`}
        </T>
      ) : null}
      {checkIns.map((c) => <Item key={c.id} icon={Clock} title={c.question} detail={`Check-in, ${formatWhen(c.at)}`} onPress={() => router.push(`/check-in/${c.id}`)} />)}
      {settings.planGaps ? gaps.map((g) => <Item key={g.id} icon={SquareCheckBig} title={g.title} detail={g.detail} onPress={() => router.push(`/plans/${g.id}`)} />) : null}
      {town ? <LocalEvents town={town} problem={local?.town === town ? local.problem : null} busy={looking || local?.town !== town} /> : (
        <Item
          icon={CalendarDays} title="See local events" detail="Off. Choose your town to turn it on."
          onPress={() => router.push('/briefing/settings')}
        />
      )}
      {world ? (
        <>
          <T variant="heading" accessibilityRole="header">Around the world</T>
          <T variant="caption" color={Colors.textSecondary}>
            {`${world.items.length ? 'Major disasters in the past two weeks' : 'No orange or red alerts in the past two weeks'} from GDACS, checked ${formatAge(world.at)}`}
          </T>
          {world.items.map((e) => <EventItem key={e.id} event={e} />)}
        </>
      ) : null}
      {nothing ? <Empty icon={CloudSun} title="Nothing to report" detail="Alerts, live events, check-ins and unfinished plans show here." /> : null}
    </TabPage>
  );
}
