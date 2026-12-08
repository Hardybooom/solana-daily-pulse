// Build the static dashboard: inject the latest fetched snapshot into template.html.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = readFileSync(join(ROOT, 'data', 'latest.json'), 'utf8');
const tpl = readFileSync(join(ROOT, 'site', 'template.html'), 'utf8');
writeFileSync(join(ROOT, 'site', 'index.html'), tpl.replace('__DATA__', data));
console.log('Wrote site/index.html');
