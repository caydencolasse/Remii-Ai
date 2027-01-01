import { Plus } from 'lucide-react-native';
import { useState } from 'react';
import { Alert } from 'react-native';

import { Button, T } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { importFile } from '@/lib/files';

/** Opens the phone's file picker, which reaches iCloud Drive, Google Drive and files on the phone. */
export function AddFileButton() {
  const [busy, setBusy] = useState(false);
  const add = async () => {
    setBusy(true);
    try {
      const result = await importFile();
      if (result && !result.ok) Alert.alert('Not added', result.message);
    } catch {
      Alert.alert('Not added', 'That file could not be saved. Please try again.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Button kind="light" icon={Plus} title={busy ? 'Reading the file' : 'Add a PDF or note'} busy={busy} onPress={() => void add()} />
      <T variant="caption" color={Colors.textSecondary}>
        Pick from iCloud Drive, Google Drive or this phone. Drive shows up if its app is installed and turned on in Files.
        The copy stays on this phone. A PDF goes through the Remii server once to read its text, and is not kept there.
      </T>
    </>
  );
}
