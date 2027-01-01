import { Card, Page, SwitchRow, T } from '@/components/ui';
import { saveSettings, useSettings } from '@/lib/store/kv';

const STAYS = 'Chats, plans, photos, files, contacts, check-ins, memories and household details. They are not backed up by Remii.';
const SENT = [
  'Each online question goes to the Remii server and on to OpenAI, with recent messages in that chat, your plans, matching parts of your files, and any photo you attach.',
  'Remii asks OpenAI not to store it. OpenAI may still keep it for a short time to check for abuse.',
  'Voice recordings and PDFs go through the server once to be turned into text. The server does not keep them.',
  'Weather checks send a rounded location to the US National Weather Service.',
  'Earthquake, wildfire and disaster lists are downloaded whole and matched to your location on this phone. Your location is not sent for them.',
  'If you turn on local events, the town you typed goes to the Remii server and OpenAI when Briefing opens, at most once a day, or when you pull it down to refresh. Your exact location does not.',
  'The server keeps your email and how many questions you asked each day, not what you asked.',
];

export default function PrivacyScreen() {
  const { memory, shareHousehold } = useSettings();
  return (
    <Page title="Privacy and data">
      <Card><T variant="heading">Stays on this phone</T><T>{STAYS}</T></Card>
      <Card><T variant="heading">Sent when you are signed in and online</T>{SENT.map((s) => <T key={s}>{`\u2022 ${s}`}</T>)}</Card>
      <Card>
        <SwitchRow
          title="Memory and past chats" value={memory} onChange={(v) => saveSettings({ memory: v })}
          detail="Uses remembered facts and matching parts of past chats in answers. Online, they are sent to OpenAI."
        />
        <SwitchRow
          title="Household details" value={shareHousehold} onChange={(v) => saveSettings({ shareHousehold: v })} last
          detail="Sends people, pets, vehicle and region to OpenAI with your questions. Medical notes are never sent."
        />
      </Card>
      <T>To keep everything on this phone, sign out. Remii then answers only from saved guides and files.</T>
    </Page>
  );
}
