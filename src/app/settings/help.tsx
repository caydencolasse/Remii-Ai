import { router } from 'expo-router';

import { Button, Card, Page, T } from '@/components/ui';

const HELP: [string, string][] = [
  ['In an emergency', 'Tap SOS at the top of Chat. Call 911 opens your phone dialer.'],
  ['With no signal', 'Ask as usual. The icon by my name turns grey, and I answer from guides, your files and past chats on this phone.'],
  ['Make a plan', 'Open Plans and pick an area, or ask me in Chat. Save the checklist I suggest, then tick items off.'],
  ['Check on me', 'Tap + in Chat, then Schedule a check-in. You get a notification at that time.'],
  ['Add your own guides', 'Open Library, then Add a PDF or note.'],
  ['Copy an answer', 'Press and hold it.'],
];

export default function HelpScreen() {
  return (
    <Page title="Help and support">
      {HELP.map(([title, text]) => <Card key={title}><T variant="heading">{title}</T><T>{text}</T></Card>)}
      <Button kind="light" title="Report an issue" onPress={() => router.push('/settings/report')} />
    </Page>
  );
}
