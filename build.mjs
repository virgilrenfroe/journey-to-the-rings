import { build } from 'esbuild';
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const read = path => readFile(join(root, path));
let html = (await read('shell.html')).toString('utf8');
for (const match of [...html.matchAll(/\{\{(assets\/[^}]+)\}\}/g)]) {
  const path = match[1];
  const mime = path.endsWith('.ttf') ? 'font/ttf' : 'image/webp';
  const data = (await read(path)).toString('base64');
  html = html.replace(match[0], () => 'data:' + mime + ';base64,' + data);
}
const licenses = await Promise.all([
  'licenses/three.js.txt',
  'assets/fonts/Andika-OFL.txt',
  'assets/fonts/IBMPlexMono-OFL.txt',
].map(async path => '<!-- ' + path + '\n' + await read(path) + '\n-->\n'));
const result = await build({
  absWorkingDir: root,
  entryPoints: ['main.js'],
  bundle: true,
  minify: true,
  write: false,
  legalComments: 'inline',
});
const js = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
await mkdir(join(root, 'dist'), { recursive: true });
await writeFile(join(root, 'dist/index.html'), html + licenses.join('') + '<script>\n' + js + '\n<\/script>\n');
await copyFile(join(root, 'assets/share-card.jpg'), join(root, 'dist/share-card.jpg'));
await writeFile(join(root, 'dist/.nojekyll'), '');
console.log('Built dist/index.html');
