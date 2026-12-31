import { Card, Page, T } from '@/components/ui';

const WORKS = ['SOS, calling 911 and texting your contacts by SMS, if you have cell service', 'Saved guides, with read aloud', 'Finding answers in your own files and past chats', 'Plans and checklists', 'Check-in notifications', 'The last briefing Remii saved'];
const NEEDS = ['Written answers from the AI model', 'Talking to Remii by voice', 'Reading a PDF the first time', 'New weather, earthquake and wildfire reports, and local events', 'Product suggestions'];

export default function OfflineScreen() {
  return (
    <Page title="What works offline">
      <Card><T variant="heading">Works with no connection</T>{WORKS.map((w) => <T key={w}>{`\u2022 ${w}`}</T>)}</Card>
      <Card><T variant="heading">Needs a connection</T>{NEEDS.map((w) => <T key={w}>{`\u2022 ${w}`}</T>)}</Card>
      <Card>
        <T variant="heading">AI on this phone</T>
        <T>Not in this version. Offline, Remii finds and shows saved text. It does not write new answers. An on-phone model comes with the installed app.</T>
      </Card>
    </Page>
  );
}
