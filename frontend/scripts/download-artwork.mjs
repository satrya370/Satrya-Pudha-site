import { writeFile } from 'node:fs/promises';

const items = [
  { file: 'cover-goddess.jpg', url: 'https://images.metmuseum.org/CRDImages/gr/original/gr10.124.1.R.jpg' },
  { file: 'constantine.jpg', url: 'https://images.metmuseum.org/CRDImages/gr/original/DP138715.jpg' },
  { file: 'celestial-globe.jpg', url: 'https://images.metmuseum.org/CRDImages/es/original/DP231286.jpg' },
  { file: 'study-head.jpg', url: 'https://images.metmuseum.org/CRDImages/ep/original/DP-12955-001.jpg' },
];

for (const it of items) {
  try {
    const r = await fetch(it.url);
    if (!r.ok) {
      console.log(`FAIL ${it.file}: HTTP ${r.status}`);
      continue;
    }
    const buf = Buffer.from(await r.arrayBuffer());
    await writeFile(`src/assets/artwork/${it.file}`, buf);
    console.log(`OK ${it.file}  ${(buf.length / 1024 / 1024).toFixed(2)} MB`);
  } catch (e) {
    console.log(`ERR ${it.file}: ${e.message}`);
  }
}
