import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

import { ServerError } from '@/lib/answer';
import { isOnline } from '@/lib/network';
import { server } from '@/lib/supabase';
import { addDocument, logActivity, removeDocumentRow, type Document } from '@/lib/store/records';

const FOLDER = 'files';

/** iOS can move the app's folder between updates, so only file names are saved. */
export const fileUri = (name: string) => new File(Paths.document, FOLDER, name).uri;

/** Copies a picked file into the app's own storage, so it is still there offline. Returns its name. */
async function keep(uri: string, name: string): Promise<string> {
  const folder = new Directory(Paths.document, FOLDER);
  folder.create({ intermediates: true, idempotent: true });
  const ending = name.match(/\.\w{1,5}$/)?.[0].toLowerCase() ?? '';
  const target = new File(folder, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ending}`);
  await new File(uri).copy(target);
  return target.name;
}

export type Imported = { ok: true; id: string } | { ok: false; message: string } | null;
const MAX = 10 * 1024 * 1024;

/** Lets the person pick a note or PDF. Null when they cancel. */
export async function importFile(): Promise<Imported> {
  const picked = await DocumentPicker.getDocumentAsync({
    type: ['text/*', 'application/pdf', 'application/json'], copyToCacheDirectory: true,
  });
  if (picked.canceled) return null;
  const { uri, name, size, mimeType } = picked.assets[0];
  if ((size ?? 0) > MAX) return { ok: false, message: 'That file is over 10 MB. Try a smaller one.' };
  const title = name.replace(/\.\w{1,5}$/, '');
  const pdf = mimeType === 'application/pdf' || /\.pdf$/i.test(name);
  let text: string;
  if (pdf) {
    if (!(await isOnline())) return { ok: false, message: 'Reading a PDF needs a connection the first time. Text files work offline.' };
    try {
      text = (await server.extractPdf(new File(uri), name)).text.join('\n\n').trim();
    } catch (e) {
      const code = e instanceof ServerError ? e.message : '';
      return {
        ok: false,
        message: code === 'sign_in' ? 'Sign in to add a PDF. Text files work without an account.'
          : code === 'limit' ? "Today's limit for reading PDFs has been reached." : 'That PDF could not be read. Check your connection and try again.',
      };
    }
    if (!text) return { ok: false, message: 'That PDF has no text in it. It may be a scan, which Remii cannot read yet.' };
  } else {
    text = (await new File(uri).text()).trim();
    if (!text || text.includes('\u0000')) return { ok: false, message: 'Remii could not find any text in that file.' };
  }
  const id = addDocument({ kind: pdf ? 'pdf' : 'text', title, file: await keep(uri, name), text });
  logActivity('file', `Saved ${title}`, 'You can search it with no signal');
  return { ok: true, id };
}

/** Takes or picks a photo and keeps a copy on the phone. Returns its name. Null when cancelled or refused. */
export async function getPhoto(from: 'camera' | 'library'): Promise<string | null> {
  if (from === 'camera' && !(await ImagePicker.requestCameraPermissionsAsync()).granted) return null;
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.5 };
  const result = from === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  if (result.canceled) return null;
  return keep(result.assets[0].uri, 'photo.jpg');
}

export function savePhoto(file: string, title: string): string {
  const id = addDocument({ kind: 'photo', title, file, text: '' });
  logActivity('file', 'Saved a photo', title);
  return id;
}

export function deleteDocument(d: Document): void {
  removeDocumentRow(d.id);
  if (d.file) deleteStored(d.file);
}

function deleteStored(name: string) {
  const file = new File(Paths.document, FOLDER, name);
  if (file.exists) file.delete();
}

export function deleteAllFiles(): void {
  const folder = new Directory(Paths.document, FOLDER);
  if (folder.exists) folder.delete();
}
