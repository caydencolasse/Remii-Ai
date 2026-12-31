import fs from 'fs';
import path from 'path';

import { GUIDE_FILES } from '@/content/guides.generated';
import { GUIDES, parseGuide, shippable } from '@/lib/guides';

const dir = path.resolve(__dirname, '../../../content/guides');

it('compiled guides match content/guides (run `npm run guides` if this fails)', () => {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'README.md');
  expect(Object.keys(GUIDE_FILES).sort()).toEqual(files.map((f) => f.replace('.md', '')).sort());
  for (const f of files) expect(GUIDE_FILES[f.replace('.md', '')]).toBe(fs.readFileSync(path.join(dir, f), 'utf8'));
});

it('keeps life-safety steps word for word', () => {
  const g = GUIDES.find((x) => x.id === 'vehicle-escape')!;
  expect(g.lifeSafety).toBe(true);
  expect(g.steps).toHaveLength(3);
  expect(GUIDE_FILES['vehicle-escape']).toContain(`1. ${g.steps[0]}`);
});

it('never ships a draft, or a reviewed guide with no named reviewer', () => {
  const file = (status: string, by: string) => parseGuide(`---\nid: a\ntitle: A\nstatus: ${status}\nreviewed_by: ${by}\nlife_safety: false\n---\n\nS\n\n## Steps\n\n1. One.\n`);
  const guides = [file('draft', 'null'), file('reviewed', 'null'), file('reviewed', 'Dr. Lee, MD')];
  expect(shippable(guides, false).map((g) => g.reviewedBy)).toEqual(['Dr. Lee, MD']);
});
