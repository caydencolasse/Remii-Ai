import { GUIDE_FILES } from '@/content/guides.generated';

export type Guide = {
  id: string;
  title: string;
  reviewed: boolean;
  reviewedBy: string | null;
  lifeSafety: boolean;
  summary: string;
  steps: string[];
  notes: string[];
};

export function parseGuide(file: string): Guide {
  const [, head = '', body = ''] = file.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
  const meta = Object.fromEntries(
    head.split('\n').map((line) => {
      const at = line.indexOf(':');
      return [line.slice(0, at).trim(), line.slice(at + 1).replace(/\s+#.*$/, '').trim()];
    }),
  );
  const section = (name: string) => body.split(new RegExp(`^## ${name}\\s*$`, 'm'))[1]?.split(/^## /m)[0] ?? '';
  const reviewedBy = meta.reviewed_by && meta.reviewed_by !== 'null' ? meta.reviewed_by : null;
  return {
    id: meta.id ?? '',
    title: meta.title ?? '',
    // CLAUDE.md rule 4: reviewed means a named reviewer, not just the status.
    reviewed: meta.status === 'reviewed' && reviewedBy !== null,
    reviewedBy,
    lifeSafety: meta.life_safety === 'true',
    summary: body.split(/^## /m)[0].trim(),
    steps: [...section('Steps').matchAll(/^\d+\.\s+(.+)$/gm)].map((m) => m[1].trim()),
    notes: [...section('Notes').matchAll(/^-\s+(.+)$/gm)].map((m) => m[1].trim()),
  };
}

/** Drafts are for development only and never reach a release build. */
export function shippable(guides: Guide[], isDev: boolean): Guide[] {
  return guides.filter((g) => g.reviewed || isDev);
}

export const GUIDES = shippable(Object.values(GUIDE_FILES).map(parseGuide), __DEV__);

export const findGuide = (id: string) => GUIDES.find((g) => g.id === id);
