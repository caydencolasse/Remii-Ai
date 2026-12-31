import { useLocalSearchParams } from 'expo-router';
import { MessageCircle } from 'lucide-react-native';

import { Button, Card, Page, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { ask } from '@/lib/ask';
import { getWeather } from '@/lib/briefing';
import { useLive } from '@/lib/db';
import { formatAge, formatWhen } from '@/lib/time';

/** The Weather Service wraps its lines at a fixed width. Keep only the paragraph breaks. */
const unwrap = (text: string) => text.replace(/([^\n])\n(?![\n*])/g, '$1 ').trim();

export default function BriefingItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const weather = useLive(getWeather);
  const alert = weather?.alerts.find((a) => a.id === id);
  const source = weather ? <T variant="caption" color={Colors.textSecondary}>{`Source: ${alert?.sender || 'US National Weather Service'}, checked ${formatAge(weather.at)}`}</T> : null;

  if (id === 'forecast' && weather) {
    return (
      <Page title={weather.place || 'Forecast'}>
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
  if (!alert) return <Page title="Briefing"><T color={Colors.textSecondary}>This alert has ended.</T></Page>;
  return (
    <Page title={alert.event} intro={alert.headline}>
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
