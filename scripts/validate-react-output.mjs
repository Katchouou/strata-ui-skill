import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';

const projectRoot = resolve(process.argv[2] || '.');
const sourceRoot = join(projectRoot, 'src');
const errors = [];
const warnings = [];

function visit(directory, { skipBuildOutput = true } = {}) {
  if (!existsSync(directory)) return [];
  const files = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory() && entry.name !== 'node_modules' && (!skipBuildOutput || entry.name !== 'dist')) {
      files.push(...visit(path, { skipBuildOutput }));
    } else if (entry.isFile()) {
      files.push(path);
    }
  }
  return files;
}

function findEntries(directory, forbiddenNames) {
  if (!existsSync(directory)) return [];
  const matches = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (forbiddenNames.has(entry.name)) {
      matches.push(path);
      continue;
    }
    if (entry.isDirectory()) matches.push(...findEntries(path, forbiddenNames));
  }
  return matches;
}

const rootFile = (name) => join(projectRoot, name);
const displayPath = (path) => relative(projectRoot, path) || '.';
const fileName = (path) => path.split('/').pop();
const projectFiles = visit(projectRoot);
const allFiles = visit(sourceRoot);
const tsxFiles = allFiles.filter((path) => ['.tsx', '.ts'].includes(extname(path)));
const cssFiles = allFiles.filter((path) => extname(path) === '.css');
const mainFile = tsxFiles.find((path) => ['main.tsx', 'main.jsx'].includes(fileName(path)));
const appFile = tsxFiles.find((path) => ['App.tsx', 'app.tsx', 'App.jsx', 'app.jsx'].includes(fileName(path)));
const expectedMainFiles = [join(sourceRoot, 'main.tsx'), join(sourceRoot, 'main.jsx')];
const expectedAppFiles = [join(sourceRoot, 'App.tsx'), join(sourceRoot, 'app.tsx'), join(sourceRoot, 'App.jsx'), join(sourceRoot, 'app.jsx')];
const pageCssFiles = cssFiles.filter((path) => fileName(path) === 'page.css');
const configFiles = projectFiles.filter((path) => /^vite\.config\.(?:js|jsx|ts|tsx|mjs|cjs)$/.test(fileName(path)));
const htmlFiles = projectFiles.filter((path) => extname(path) === '.html');

let packageJson = null;
if (!existsSync(rootFile('package.json'))) {
  errors.push('Missing package.json at the application root.');
} else {
  try {
    packageJson = JSON.parse(readFileSync(rootFile('package.json'), 'utf8'));
  } catch (error) {
    errors.push(`package.json is not valid JSON: ${error.message}`);
  }
}

if (!existsSync(rootFile('index.html'))) errors.push('Missing application root index.html.');
if (!existsSync(sourceRoot)) errors.push('Missing src/ directory.');
if (tsxFiles.length > 0 && !existsSync(rootFile('tsconfig.json'))) {
  errors.push('TSX output requires tsconfig.json at the application root.');
}
if (configFiles.length === 0) errors.push('Missing vite.config.* for the expected Vite React application output.');

const lockfiles = ['package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'bun.lockb'];
if (!lockfiles.some((name) => existsSync(rootFile(name)))) {
  errors.push('Missing package manager lockfile (package-lock.json, pnpm-lock.yaml, yarn.lock, or bun.lockb).');
}

const sourceTexts = allFiles.map((path) => readFileSync(path, 'utf8'));
const sourceUsesMolar = sourceTexts.some((source) => /@molar\/design-system/.test(source));

function validateLocalDependency(name, value) {
  if (typeof value !== 'string' || !value.startsWith('file:')) return;
  const dependencyPath = value.slice('file:'.length);
  const resolvedDependency = resolve(projectRoot, dependencyPath);
  const relativeDependency = relative(projectRoot, resolvedDependency);
  if (relativeDependency.startsWith('..') || relativeDependency === '') {
    errors.push(`package.json dependency ${name} must stay inside the application root; found ${value}.`);
    return;
  }
  if (!existsSync(resolvedDependency)) {
    errors.push(`package.json dependency ${name} points to a missing local package: ${value}.`);
  }
  if (name === '@molar/design-system' && !relativeDependency.startsWith(`vendor${process.platform === 'win32' ? '\\' : '/'}`)) {
    errors.push(`package.json dependency ${name} must use an in-project vendor/ package when a local tarball is required; found ${value}.`);
  }
}

if (packageJson) {
  const declaredDependencies = new Set([
    ...Object.keys(packageJson.dependencies || {}),
    ...Object.keys(packageJson.devDependencies || {}),
    ...Object.keys(packageJson.optionalDependencies || {}),
  ]);
  for (const dependency of ['react', 'react-dom', 'vite', 'typescript']) {
    if (!declaredDependencies.has(dependency)) errors.push(`package.json must declare ${dependency}.`);
  }
  if (configFiles.some((path) => /@vitejs\/plugin-react/.test(readFileSync(path, 'utf8')))
      && !declaredDependencies.has('@vitejs/plugin-react')) {
    errors.push('package.json must declare @vitejs/plugin-react when vite.config imports it.');
  }
  for (const script of ['dev', 'build', 'typecheck']) {
    if (!packageJson.scripts?.[script]) errors.push(`package.json is missing the ${script} script.`);
  }
  if (sourceUsesMolar && !declaredDependencies.has('@molar/design-system')) {
    errors.push('package.json must declare @molar/design-system when the page imports it.');
  }
  for (const [name, value] of Object.entries({
    ...(packageJson.dependencies || {}),
    ...(packageJson.devDependencies || {}),
    ...(packageJson.optionalDependencies || {}),
  })) {
    validateLocalDependency(name, value);
  }
}

const forbiddenRootDirectories = ['kit', 'skill', 'playground', 'reference', 'references', 'evaluations'];
for (const name of forbiddenRootDirectories) {
  if (existsSync(join(projectRoot, name))) {
    errors.push(`Generated application must not contain the test-kit directory ${name}/.`);
  }
}
if (existsSync(join(projectRoot, 'components', 'molar-design'))) {
  errors.push('Generated application must not copy components/molar-design; use the published package boundary instead.');
}

const artifactMatches = findEntries(projectRoot, new Set(['.git', 'node_modules', '.DS_Store']));
for (const path of artifactMatches) {
  warnings.push(`${displayPath(path)} is a local or metadata artifact; exclude it from the formal handoff.`);
}

const nonEntryHtmlFiles = htmlFiles.filter((path) => displayPath(path) !== 'index.html');
for (const path of nonEntryHtmlFiles) {
  errors.push(`Only the application root index.html is allowed; remove ${displayPath(path)} from the generated app.`);
}

if (existsSync(rootFile('dist'))) {
  warnings.push('dist/ is build output; keep it out of the source handoff or repository commit.');
}
for (const path of projectFiles) {
  if (/^preview[-_].+\.(png|jpe?g|webp)$/i.test(fileName(path))) {
    warnings.push(`${displayPath(path)} is a preview artifact; keep it outside the formal app source.`);
  }
}

if (!mainFile) errors.push('Missing main.tsx or main.jsx.');
if (!appFile) errors.push('Missing App.tsx/app.tsx or equivalent application shell.');
if (mainFile && !expectedMainFiles.includes(mainFile)) {
  errors.push(`${displayPath(mainFile)}: move the application entry to src/main.tsx or src/main.jsx.`);
}
if (appFile && !expectedAppFiles.includes(appFile)) {
  errors.push(`${displayPath(appFile)}: move the application shell to src/App.tsx, src/app.tsx, src/App.jsx, or src/app.jsx.`);
}
if (pageCssFiles.length === 0) warnings.push('No page.css found; confirm that page-level layout has an explicit stylesheet.');

if (mainFile) {
  const source = readFileSync(mainFile, 'utf8');
  if (!/createRoot\s*\(/.test(source)) errors.push(`${displayPath(mainFile)}: does not call createRoot().`);
  if (!/import\s+.*App.*from\s+['"][^'"]+['"]/.test(source)) {
    warnings.push(`${displayPath(mainFile)}: App import was not detected; verify the bootstrap boundary.`);
  }
  if (/use(State|Reducer|Effect|Memo|Callback)\s*\(/.test(source)) errors.push(`${displayPath(mainFile)}: contains page or business hooks.`);
  if (/<(Button|Table|SidePanel|NodeCard|Header|Navigation|Tool)/.test(source)) {
    errors.push(`${displayPath(mainFile)}: contains page UI JSX.`);
  }
  if (sourceUsesMolar && !/@molar\/design-system\/style\.css/.test(source)) {
    errors.push(`${displayPath(mainFile)}: import @molar/design-system/style.css exactly once from the application entry.`);
  }
}

for (const path of tsxFiles) {
  const source = readFileSync(path, 'utf8');
  if (/<Table\b/.test(source) && /\bonFilterClick\s*=/.test(source) && /<Menu\b/.test(source)
      && /\.closest\(\s*['"]th['"]\s*\)/.test(source) && /\.getBoundingClientRect\s*\(/.test(source)) {
    warnings.push(`${displayPath(path)}: check column filter positioning: use TableColumn.filterMenu for standard options; custom panels must anchor to the filter button, not the table header.`);
  }
  if (/\(\s*\)\s*=>\s*(undefined|\{\s*\})/.test(source)) {
    errors.push(`${displayPath(path)}: contains an empty callback.`);
  }
  if (/location\.search/.test(source) && /\b(?:legacy|debug)\b/i.test(source)) {
    warnings.push(`${displayPath(path)}: contains a legacy/debug URL branch; remove it from the formal handoff unless it is a documented product behavior.`);
  }
}

for (const path of pageCssFiles) {
  const source = readFileSync(path, 'utf8');
  if (/(^|[\s,{])(?:html|body|#root)\s*[{,]/m.test(source)) {
    errors.push(`${displayPath(path)}: application-level selectors belong in src/styles/global.css, not page.css.`);
  }
  if (/(^|[^\w])\.m-[\w-]+/.test(source) || /\[class\s*\*?=/.test(source)) {
    errors.push(`${displayPath(path)}: appears to override Molar component internals.`);
  }
  if (/!important/.test(source)) warnings.push(`${displayPath(path)}: uses !important; verify that it is not masking a component or layout error.`);
}

const configTexts = configFiles.map((path) => readFileSync(path, 'utf8'));
const allSource = [...sourceTexts, ...configTexts].join('\n');
const forbiddenImportPatterns = [
  /@molar\/design-system\/(?:src|dist)(?:[/'"]|$)/,
  /@molar\/design-system\/styles\/index\.css/,
  /molar-design[\\/]src(?:[\\/'"]|$)/,
  /molar-design[\\/]dist(?:[\\/'"]|$)/,
];
for (const pattern of forbiddenImportPatterns) {
  if (pattern.test(allSource)) errors.push(`Detected a forbidden internal Molar import or source alias: ${pattern}.`);
}

const styleImports = tsxFiles.reduce(
  (count, path) => count + (readFileSync(path, 'utf8').match(/@molar\/design-system\/style\.css/g) || []).length,
  0,
);
if (styleImports > 1) errors.push('Molar global style.css must be imported exactly once.');

console.log(`React output check: ${errors.length === 0 ? 'OK' : 'FAILED'}`);
for (const message of errors) console.error(`ERROR: ${message}`);
for (const message of warnings) console.warn(`WARN: ${message}`);
process.exitCode = errors.length > 0 ? 1 : 0;
