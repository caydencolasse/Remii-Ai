import { searchPassages, splitText, type Passage } from '@/lib/search';

const p = (title: string, text: string): Passage => ({ title, text, route: '/', kind: 'file' });
const saved = [
  p('Cabin notes', 'The water shutoff valve is behind the shed. Turn it clockwise.'),
  p('Generator manual', 'Change the generator oil every 50 hours. Use 10W-30.'),
  p('Trail map', 'Parking is at the north gate. The creek crossing floods in spring.'),
];

it('finds the saved text that answers the question', () => {
  expect(searchPassages('Where is the water shutoff at the cabin?', saved)[0].passage.title).toBe('Cabin notes');
  expect(searchPassages('changing generator oil', saved)[0].passage.title).toBe('Generator manual');
});

it('returns nothing rather than a coincidence', () => {
  expect(searchPassages('Who won the baseball game last night in Boston?', saved)).toEqual([]);
  expect(searchPassages('what do I do', saved)).toEqual([]);
});

it('splits long text without losing words', () => {
  const text = Array.from({ length: 80 }, (_, i) => `Sentence number ${i} is here.`).join(' ');
  const parts = splitText(text, 200);
  expect(Math.max(...parts.map((x) => x.length))).toBeLessThanOrEqual(201);
  expect(parts.join(' ').split(/\s+/)).toEqual(text.split(/\s+/));
});
