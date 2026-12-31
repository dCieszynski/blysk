import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

// Wikimedia wymaga, żeby program przedstawiał się i podawał kontakt.
const USER_AGENT = 'BlyskImporter/1.0 (https://github.com/dCieszynski/blysk)';

export const FOLDER = {
  lists: 'scripts/kategorie',
  work: 'import',
  categories: 'public/kategorie',
  images: 'public/zdjecia',
};

export const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const readJson = async (file, fallback) => {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT' && fallback !== undefined) return fallback;
    throw error;
  }
};

export const writeJson = async (file, data) => {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(data, null, 2)}\n`);
};

/** Pobiera adres powoli i cierpliwie: 429 i 5xx oznaczają prośbę o zwolnienie. */
export async function get(url, attempt = 0) {
  await pause(300);
  let response;
  try {
    response = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  } catch (error) {
    if (attempt >= 5) throw error;
    console.log('  Zerwane połączenie, próbuję ponownie');
    await pause(2000 * 2 ** attempt);
    return get(url, attempt + 1);
  }
  if ((response.status === 429 || response.status >= 500) && attempt < 5) {
    const seconds = Number(response.headers.get('retry-after')) || 5 * 2 ** attempt;
    console.log(`  Serwer prosi o przerwę, czekam ${seconds} s`);
    await pause(seconds * 1000);
    return get(url, attempt + 1);
  }
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response;
}

export async function api(host, params) {
  const query = new URLSearchParams({ format: 'json', formatversion: '2', ...params });
  const data = await (await get(`https://${host}/w/api.php?${query}`)).json();
  if (data.error) throw new Error(`${host}: ${data.error.info}`);
  return data;
}

export const chunks = (list, size) =>
  Array.from({ length: Math.ceil(list.length / size) }, (_, i) =>
    list.slice(i * size, (i + 1) * size),
  );

/** Id kategorii z wiersza poleceń; bez niego skrypt nie wie, co zrobić. */
export function categoryFromArgs() {
  const id = process.argv[2];
  if (!id || !/^[a-z0-9-]+$/.test(id)) {
    console.error('Podaj kategorię, np. zwierzeta');
    process.exit(1);
  }
  return id;
}
