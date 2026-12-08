import { mkdir, writeFile, readFile, copyFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const run = promisify(execFile);
await mkdir('.cache/humen-json', { recursive: true });
await mkdir('.cache/generated', { recursive: true });
async function download(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${url}`);
  return response.text();
}
const [musicText, qman] = await Promise.all([
  download('https://chunithm.sega.com/assets/data/music.json'),
  download('https://qman11010101.github.io/constant-table/chunithm.html')
]);
const songs = JSON.parse(musicText);
if (!Array.isArray(songs) || songs.length < 1 || !songs.every(s => s.id && s.title && s.image)) throw new Error('Invalid song list');
await writeFile('.cache/generated/music.json', JSON.stringify(songs, null, 2) + '\n');
await writeFile('.cache/qman.html', qman);
const names = Array.from({ length: 20 }, (_, i) => `songs${String(i + 1).padStart(2, '0')}`).concat('songs_del');
let usable = 0;
for (let i = 0; i < names.length; i += 4) {
  await Promise.all(names.slice(i, i + 4).map(async name => {
    const response = await fetch(`https://www.sdvx.in/chunithm/_/json/${name}.json`, { signal: AbortSignal.timeout(30_000) });
    if (response.status === 404 && name !== 'songs01') {
      await writeFile(`.cache/humen-json/${name}.json`, '[]'); return;
    }
    if (!response.ok) throw new Error(`HTTP ${response.status}: ${name}`);
    const text = await response.text();
    // The source may return its HTML page for an unused future version number.
    if (!text.trimStart().startsWith('[')) {
      if (name === 'songs01') throw new Error('Missing required video index');
      await writeFile(`.cache/humen-json/${name}.json`, '[]'); return;
    }
    const data = JSON.parse(text);
    if (!Array.isArray(data)) throw new Error(`Invalid video index: ${name}`);
    usable += data.length;
    await writeFile(`.cache/humen-json/${name}.json`, text);
  }));
}
if (!usable) throw new Error('Video index empty; current snapshots were not changed');
const result = await run(process.execPath, ['scripts/build-details.cjs'], { env: { ...process.env, CHUNI_OUTPUT_DIR: '.cache/generated/' } });
process.stdout.write(result.stdout);
const metadata = JSON.parse(await readFile('.cache/details-stats.json', 'utf8'));
const snapshotDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Taipei' }).format(new Date());
await writeFile('.cache/generated/songs-data.js', 'window.CHUNI_SONGS = ' + JSON.stringify(songs) + ';\n');
await writeFile('.cache/generated/data-metadata.json', JSON.stringify({ snapshotDate, constantsVersion: 'Japanese reference', songs: songs.length, ...metadata }, null, 2) + '\n');
// All remote data has been parsed and matched successfully before replacing snapshots.
for (const name of ['music.json', 'songs-data.js', 'chart-details.js', 'data-metadata.json']) await copyFile('.cache/generated/' + name, name);
const html = await readFile('index.html', 'utf8');
await writeFile('index.html', html.replace(/資料快照：\d{4}\/\d{2}\/\d{2}/, '資料快照：' + snapshotDate.replaceAll('-', '/')));
console.log(`Updated ${songs.length} songs. Review the diff, then run npm test.`);
