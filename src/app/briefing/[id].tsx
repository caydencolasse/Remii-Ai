import { useLocalSearchParams } from 'expo-router';
import { ExternalLink, MessageCircle } from 'lucide-react-native';

import { Linking } from 'react-native';

import { Button, Card, Page, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { ask } from '@/lib/ask';
import { getWeather } from '@/lib/briefing';
import { useLive } from '@/lib/db';
import { alertIcon, eventIcon } from '@/lib/event-icon';
import { getFeeds, PUBLISHER } from '@/lib/events';
import { eventDay, getLocalEvents } from '@/lib/local-events';
import { useSettings } from '@/lib/store/kv';
import { formatAge, formatWhen } from '@/lib/time';

/** The Weather Service wraps its lines at a fixed width. Keep only the paragraph breaks. */
const unwrap = (text: string) => text.replace(/([^\n])\n(?![\n*])/g, '$1 ').trim();

export default function BriefingItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const weather = useLive(getWeather);
  const feeds = useLive(getFeeds);
  const event = Object.values(feeds).flatMap((f) => f.items).find((e) => e.id === id);
  const { town } = useSettings();
  const nearby = useLive(() => getLocalEvents(town));
  const local = nearby?.items.find((e) => e.id === id);
  const alert = weather?.alerts.find((a) => a.id === id);
  const source = weather ? <T variant="caption" color={Colors.textSecondary}>{`Source: ${alert?.sender || 'US National Weather Service'}, checked ${formatAge(weather.at)}`}</T> : null;

  if (id === 'forecast' && weather) {
    return (
      <Page icon="weather" title={weather.place || 'Forecast'}>
        {weather.forecast.map((f) => (
          <Card key={f.name}>
            <T variant="heading">{f.name}</T>
            <T>{f.detail}</T>
          </Card>
        ))}
        {source}
        <Button icon={MessageCircle} title="Discuss" onPress={() => ask(`The forecast for ${weather.place} is: ${weather.forecast[0]?.detail} What should I get ready?`)} />
      </Page>
    );
  }
  if (local && nearby) {
    return (
      <Page icon="calendar" title={local.title} intro={eventDay(local)}>
        <Card>
          {local.venue ? <T variant="heading">{local.venue}</T> : null}
          <T>{local.summary}</T>
        </Card>
        <T color={Colors.textSecondary}>AI found this on the page below and may have misread it. Check the date, time and place there before you go.</T>
        <T variant="caption" color={Colors.textSecondary}>{`Source: ${new URL(local.url).host.replace(/^www\./, '')}, checked ${formatAge(nearby.at)}`}</T>
        <Button kind="light" icon={ExternalLink} title="Open the event page" onPress={() => void Linking.openURL(local.url).catch(() => undefined)} />
        <Button icon={MessageCircle} title="Discuss" onPress={() => ask(`I might go to ${local.title} (${eventDay(local)}, ${local.venue}). What should I get ready?`)} />
      </Page>
    );
  }
  if (event) {
    return (
      <Page icon={eventIcon(event)} title={event.title} intro={event.detail}>
        <Card>
          <T variant="heading">{`${event.title.includes('arthquake') ? 'Happened' : 'Started'} ${formatWhen(event.at).replace(/^(Today|Yesterday)/, (d) => d.toLowerCase())}`}</T>
          {event.facts.map((f) => <T key={f}>{f}</T>)}
        </Card>
        <T color={Colors.textSecondary}>This report can be late or incomplete. Follow local officials. If you are in danger, call 911.</T>
        <T variant="caption" color={Colors.textSecondary}>{`Source: ${PUBLISHER[event.source]}, checked ${formatAge(feeds[event.source]?.at ?? event.at)}`}</T>
        {event.url ? (
          <Button
            kind="light" icon={ExternalLink} title={event.source === 'fires' ? 'Open InciWeb fire updates' : 'Open the official report'}
            onPress={() => void Linking.openURL(event.url).catch(() => undefined)}
          />
        ) : null}
        <Button icon={MessageCircle} title="Discuss" onPress={() => ask(`Tell me about this: ${event.title}. ${event.detail}. What should I know or get ready?`)} />
      </Page>
    );
  }
  if (!alert) return <Page title="Briefing"><T color={Colors.textSecondary}>This is no longer on the current list.</T></Page>;
  return (
    <Page icon={alertIcon(alert.event)} title={alert.event} intro={alert.headline}>
      {alert.instruction ? (
        <Card>
          <T variant="heading">What to do</T>
          <T>{unwrap(alert.instruction)}</T>
        </Card>
      ) : null}
      <Card>
        <T>{unwrap(alert.description)}</T>
        <T variant="secondary" color={Colors.textSecondary}>{alert.areas}</T>
        {alert.ends ? <T variant="secondary" color={Colors.textSecondary}>{`Until ${formatWhen(Date.parse(alert.ends))}`}</T> : null}
      </Card>
      {source}
      <Button icon={MessageCircle} title="Discuss" onPress={() => ask(`My area has a ${alert.event}. ${alert.headline}. What should I do to get ready?`)} />
    </Page>
  );
}
