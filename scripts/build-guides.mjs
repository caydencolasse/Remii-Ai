// Compiles content/guides/*.md into a file the app can import, so guides ship
// inside the app and work with no connection. Run: npm run guides
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'content/guides');
const files = Object.fromEntries(
  fs.readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'README.md').sort()
    .map((f) => [f.replace(/\.md$/, ''), fs.readFileSync(path.join(dir, f), 'utf8')]),
);
fs.writeFileSync(
  path.join(root, 'src/content/guides.generated.ts'),
  `// Generated from content/guides by \`npm run guides\`. Do not edit.\nexport const GUIDE_FILES: Record<string, string> = ${JSON.stringify(files, null, 2)};\n`,
);
console.log(`Compiled ${Object.keys(files).length} guides`);
