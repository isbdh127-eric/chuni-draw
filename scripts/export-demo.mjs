// Export the preserved JavaScript demo for static-only hosting. Never used by Flask.
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const out = path.resolve(root, process.argv[2] || 'build/static-demo');
if (out === root) throw new Error('Export destination must not replace the source project');
await mkdir(out, { recursive: true });
let html = await readFile(path.join(root, 'index.html'), 'utf8');
html = html.replace('<script src="video-links.js?v=1" defer></script>', '<script src="songs-data.js" defer></script><script src="chart-details.js?v=4" defer></script><script src="engine.js?v=4" defer></script>');
html = html.replace('app.js?v=python-1', 'app.js?v=static-1');
html = html.replace('<main>', '<main><p class="hint">純前端展示版 · Python＋Flask 版請依 <a href="https://github.com/isbdh127-eric/chuni-draw#本機啟動python-版" target="_blank" rel="noopener">GitHub 說明</a>在本機啟動。</p>');
await writeFile(path.join(out, 'index.html'), html);
await cp(path.join(root, 'demo/app.js'), path.join(out, 'app.js'));
for (const name of ['engine.js', 'style.css', 'songs-data.js', 'chart-details.js', 'assets', '.nojekyll']) {
  await cp(path.join(root, name), path.join(out, name), { recursive: true });
}
console.log(`Static demonstration exported to ${out}`);
