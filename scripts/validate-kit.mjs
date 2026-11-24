import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const requiredFiles = [
  'README.md',
  'manifest.json',
  'skill/tob-platform-ui/SKILL.md',
  'skill/tob-platform-ui/references/react-output-contract.md',
  'components/molar-design/package.json',
  'components/molar-design/COMPONENT_USAGE.md',
  'components/molar-design/src/index.ts',
  'scripts/validate-react-output.mjs',
  'test-cases/workflow-from-screenshot/prompt.md',
  'test-cases/workflow-from-screenshot/reference.png',
  'icons/hero-icons/manifest.json',
];

const missing = requiredFiles.filter((path) => !existsSync(join(root, path)));
if (missing.length > 0) {
  console.error(`Missing required files:\n${missing.join('\n')}`);
  process.exit(1);
}

const packageManifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'));
const iconManifest = JSON.parse(readFileSync(join(root, 'icons/hero-icons/manifest.json'), 'utf8'));
const iconRoot = join(root, 'icons/hero-icons');
const iconFiles = [];

function visit(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) visit(path);
    else if (entry.name.endsWith('.svg')) iconFiles.push(relative(iconRoot, path));
  }
}

visit(join(iconRoot, 'assets'));
const manifestFiles = iconManifest.icons.map((icon) => icon.file.replaceAll('\\', '/'));
const missingIcons = manifestFiles.filter((path) => !existsSync(join(iconRoot, path)));
const expectedCount = packageManifest.iconSources?.heroIcons?.count;

if (missingIcons.length > 0 || iconFiles.length !== manifestFiles.length || expectedCount !== manifestFiles.length) {
  console.error('Hero icon manifest does not match the checked-in SVG assets.');
  if (missingIcons.length > 0) console.error(`Missing manifest assets: ${missingIcons.length}`);
  console.error(`SVG files: ${iconFiles.length}; manifest entries: ${manifestFiles.length}; package count: ${expectedCount}`);
  process.exit(1);
}

console.log(`Kit OK: ${manifestFiles.length} Hero SVG assets and ${requiredFiles.length} required files verified.`);
