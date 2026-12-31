import Constants from 'expo-constants';

import { Card, Page, Row, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { GUIDES } from '@/lib/guides';

export default function AboutScreen() {
  return (
    <Page title="About and legal">
      <Card>
        <T variant="heading">Remii is a guide</T>
        <T>It is not a replacement for emergency services, a doctor or training. In an emergency, call 911.</T>
        <T>Online answers are written by an AI model and can be wrong. First-aid and escape steps are never written by the model. They come from saved guides, word for word.</T>
      </Card>
      <Card>
        <T variant="heading">Guides</T>
        {GUIDES.map((g, i) => (
          <Row key={g.id} title={g.title} detail={g.reviewed ? `Reviewed by ${g.reviewedBy}` : 'Draft. Not reviewed yet, for testing only.'} last={i === GUIDES.length - 1} />
        ))}
      </Card>
      <T color={Colors.textSecondary}>Weather alerts come from the US National Weather Service. Remii is made by resqme and may suggest resqme products, always labeled.</T>
      <T color={Colors.textSecondary}>{`Version ${Constants.expoConfig?.version ?? ''}`}</T>
    </Page>
  );
}
