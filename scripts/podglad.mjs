// Składa miniatury propozycji w jeden arkusz na kategorię, żeby dało się je szybko przejrzeć.
// Bez podanych kategorii bierze wszystkie, które nie mają jeszcze wyboru.
import { mkdir, readdir } from 'node:fs/promises';
import sharp from 'sharp';
import { FOLDER, get, readJson, writeJson } from './wspolne.mjs';

const PER_ITEM = 3;
const COLUMNS = 9;
const CELL = { width: 200, height: 180 };
const WORKERS = 2; // tyle pobrań naraz Wikimedia znosi bez próśb o zwolnienie
const output = `${FOLDER.work}/podglad`;

async function missingChoices() {
  const files = await readdir(FOLDER.work);
  return files
    .filter((file) => file.endsWith('.propozycje.json'))
    .map((file) => file.replace('.propozycje.json', ''))
    .filter((id) => !files.includes(`${id}.wybor.json`));
}

async function thumbnail(url) {
  try {
    const response = await get(url.replace('/960px-', '/250px-'));
    return await sharp(Buffer.from(await response.arrayBuffer()))
      .rotate()
      .resize({ ...CELL, fit: 'contain', background: '#000' })
      .toBuffer();
  } catch (error) {
    console.log(`  Pomijam: ${error.message}`);
    return null;
  }
}

async function sheet(id) {
  const { items } = await readJson(`${FOLDER.work}/${id}.propozycje.json`);
  const cells = items.flatMap(({ answer, photos }) =>
    photos.slice(0, PER_ITEM).map(({ url }) => ({ answer, url })),
  );
  const images = [];
  let next = 0;
  const work = async () => {
    while (next < cells.length) {
      const index = next++;
      const input = await thumbnail(cells[index].url);
      if (!input) continue;
      images.push({
        input,
        left: (index % COLUMNS) * CELL.width,
        top: Math.floor(index / COLUMNS) * CELL.height,
      });
      if (images.length % 25 === 0) console.log(`  ${images.length}/${cells.length}`);
    }
  };
  await Promise.all(Array.from({ length: WORKERS }, work));

  await sharp({
    create: {
      width: COLUMNS * CELL.width,
      height: Math.ceil(cells.length / COLUMNS) * CELL.height,
      channels: 3,
      background: '#000',
    },
  })
    .composite(images)
    .jpeg({ quality: 80 })
    .toFile(`${output}/${id}.jpg`);
  await writeJson(`${output}/${id}.json`, cells);
}

await mkdir(output, { recursive: true });
const given = process.argv.slice(2);
const ids = given.length > 0 ? given : await missingChoices();
const done = new Set(await readdir(output));
for (const [index, id] of ids.entries()) {
  // Przerwany podgląd można uruchomić ponownie: gotowe arkusze zostają.
  if (given.length === 0 && done.has(`${id}.json`)) continue;
  console.log(`${index + 1}/${ids.length} ${id}`);
  await sheet(id);
}
console.log(`Gotowe. Arkusze są w ${output}`);
