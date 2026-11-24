#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const hash = '348658c31db99dfff51604b5b10e061db601f0eaedb0dc43a8d4fe10d962bc81';
const zip = fileURLToPath(new URL('../distribution/molar-v10.zip', import.meta.url));
const roots = { codex: '.agents', claude: '.claude' };
const entry = `---
name: molar-library-design
description: 使用 Molar 组件库，根据截图、PRD 或自然语言生成或修正中文 B 端高保真页面。
---

以本项目 [.molar/v10/README.md](../../../.molar/v10/README.md) 为包入口，按其中的流程使用[页面生成 Skill](../../../.molar/v10/skill/tob-platform-ui/SKILL.md)。所有组件、图标、规则和验收脚本均相对于该包根目录。不要重新下载安装包。生成页面交付到用户项目，不要写入安装包目录。
`;

function directory(...parts) {
  let current = process.cwd();
  for (const part of parts) {
    current = join(current, part);
    const stat = lstatSync(current, { throwIfNoEntry: false });
    if (!stat) mkdirSync(current);
    else if (!stat.isDirectory()) throw new Error(`Not a project directory: ${current}`);
  }
  return current;
}

function installKit() {
  const base = directory('.molar');
  const dest = join(base, 'v10');
  const stamp = '.molar-installer-sha256';
  const existing = lstatSync(dest, { throwIfNoEntry: false });
  if (existing) {
    if (existing.isDirectory() && existsSync(join(dest, stamp)) && readFileSync(join(dest, stamp), 'utf8') === hash && existsSync(join(dest, 'skill/tob-platform-ui/SKILL.md'))) return;
    throw new Error(`Existing kit was not overwritten: ${dest}`);
  }
  if (createHash('sha256').update(readFileSync(zip)).digest('hex') !== hash) throw new Error('Bundled v10 ZIP checksum mismatch.');
  const stage = mkdtempSync(join(base, '.install-'));
  try {
    if (process.platform === 'win32') execFileSync('tar.exe', ['-xf', zip, '-C', stage]);
    else execFileSync('unzip', ['-q', zip, '-d', stage]);
    const kit = join(stage, 'molar-design-generation-test-kit-organized-v10');
    execFileSync(process.execPath, [join(kit, 'scripts/validate-kit.mjs')], { stdio: 'inherit' });
    writeFileSync(join(kit, stamp), hash, { flag: 'wx' });
    renameSync(kit, dest);
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

function main(args) {
  const usage = 'Usage: molar-library-design-skill [--target auto|codex|claude]';
  if (args.length === 1 && ['--help', '-h'].includes(args[0])) return console.log(usage);
  if (args.length && (args.length !== 2 || args[0] !== '--target')) throw new Error(usage);
  const target = args[1] ?? 'auto';
  if (!['auto', ...Object.keys(roots)].includes(target)) throw new Error(usage);
  const targets = target === 'auto' ? Object.values(roots) : [roots[target]];
  const pending = [];
  for (const root of targets) {
    const folder = directory(root, 'skills');
    const dest = join(folder, 'molar-library-design');
    const stat = lstatSync(dest, { throwIfNoEntry: false });
    if (!stat) pending.push(root);
    else {
      const file = join(dest, 'SKILL.md');
      if (!stat.isDirectory() || !lstatSync(file, { throwIfNoEntry: false })?.isFile() || readFileSync(file, 'utf8') !== entry) throw new Error(`Existing skill was not overwritten: ${dest}`);
    }
  }
  installKit();
  for (const root of pending) writeFileSync(join(directory(root, 'skills', 'molar-library-design'), 'SKILL.md'), entry, { flag: 'wx' });
  console.log(`Molar v10 ready: ${targets.map(root => `${root}/skills/molar-library-design`).join(', ')}\n在当前项目打开新的 AI 会话，发送截图或描述需求，说「生成这个页面」。`);
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(error.code === 'ENOENT' && /unzip|tar\.exe/.test(error.path ?? '') ? 'Missing unzip (macOS/Linux) or tar.exe (Windows). Install it or download the v10 ZIP.' : error.message);
  process.exitCode = 1;
}
