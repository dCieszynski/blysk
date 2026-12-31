// Pobiera wybrane zdjęcia, zmniejsza je i zapisuje gotową kategorię dla gry.
import { createHash } from 'node:crypto';
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { categoryFromArgs, FOLDER, get, readJson, writeJson } from './wspolne.mjs';

const MIN_ITEMS = 10;
const MAX_BYTES = 290 * 1024; // sprawdz.mjs przepuszcza do 300 KB

// Zdjęcia pełne drobnych szczegółów wychodzą za ciężkie, więc obniżamy im jakość,
// a gdy to nie wystarcza, także rozmiar.
async function compress(original) {
  let image;
  for (const size of [960, 800, 640]) {
    const resized = sharp(original)
      .rotate()
      .resize({ width: size, height: size, fit: 'inside', withoutEnlargement: true });
    for (let quality = 75; quality >= 35; quality -= 10) {
      image = await resized.clone().webp({ quality }).toBuffer();
      if (image.length <= MAX_BYTES) return image;
    }
  }
  return image;
}

const id = categoryFromArgs();
const proposals = await readJson(`${FOLDER.work}/${id}.propozycje.json`);
const choices = await readJson(`${FOLDER.work}/${id}.wybor.json`, {});
// Synonimy zawsze z listy, więc po ich zmianie wystarczy uruchomić ten skrypt ponownie.
const list = await readJson(`${FOLDER.lists}/${id}.json`);
const synonymsOf = new Map(list.items.map(({ answer, synonyms }) => [answer, synonyms]));
const chosen = proposals.items.flatMap(({ answer, photos }) => {
  const photo = photos.find(({ url }) => url === choices[answer]);
  return photo ? [{ answer, synonyms: synonymsOf.get(answer) ?? [], photo }] : [];
});
if (chosen.length < MIN_ITEMS) {
  console.error(`Wybrane tylko ${chosen.length} zdjęć, potrzeba co najmniej ${MIN_ITEMS}.`);
  process.exit(1);
}

const folder = `${FOLDER.images}/${id}`;
const cacheFile = `${FOLDER.work}/${id}.pobrane.json`;
const cache = await readJson(cacheFile, {}); // adres -> nazwa pliku, żeby nie pobierać drugi raz
await mkdir(folder, { recursive: true });
const existing = new Set(await readdir(folder));

const items = [];
for (const [index, { answer, synonyms, photo }] of chosen.entries()) {
  let name = cache[photo.url];
  if (!name || !existing.has(name)) {
    console.log(`${index + 1}/${chosen.length} ${answer}`);
    const original = Buffer.from(await (await get(photo.url)).arrayBuffer());
    const image = await compress(original);
    // Skrót zawartości: nie zdradza hasła i zmienia się razem ze zdjęciem.
    name = `${createHash('sha256').update(image).digest('hex').slice(0, 12)}.webp`;
    await writeFile(path.join(folder, name), image);
    cache[photo.url] = name;
    await writeJson(cacheFile, cache);
  }
  items.push({ answer, synonyms, image: `zdjecia/${id}/${name}`, credit: photo.credit });
}

await writeJson(`${FOLDER.categories}/${id}.json`, { id, name: proposals.name, items });
const index = await readJson(`${FOLDER.categories}/index.json`, []);
const entry = { id, name: proposals.name, shortName: list.shortName, count: items.length };
const position = index.findIndex((category) => category.id === id);
if (position === -1) index.push(entry);
else index[position] = entry;
await writeJson(`${FOLDER.categories}/index.json`, index);

// Zdjęcia, których kategoria już nie używa.
const used = new Set(items.map(({ image }) => path.basename(image)));
for (const file of await readdir(folder)) {
  if (file.endsWith('.webp') && !used.has(file)) await rm(path.join(folder, file));
}
console.log(`Gotowe: ${items.length} zdjęć w kategorii ${proposals.name}`);
console.log('Sprawdź dane: npm.cmd run zdjecia:sprawdz');
