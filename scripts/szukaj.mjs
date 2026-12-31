// Zbiera propozycje zdjęć: z Wikidata i z głównych zdjęć artykułów Wikipedii.
import { api, categoryFromArgs, chunks, FOLDER, readJson, writeJson } from './wspolne.mjs';

const WIKIS = ['pl', 'en', 'de', 'fr', 'es', 'it', 'cs', 'nl'];
const MAX_PER_ITEM = 8;
const WIDTH = 960;
// Tylko licencje, które pozwalają użyć zdjęcia w grze po podaniu autora.
const FREE = /^(cc0|cc[ -]by([ -]sa)?[ -]\d|public domain|pd\b)/i;

const id = categoryFromArgs();
const list = await readJson(`${FOLDER.lists}/${id}.json`);

// Hasło może wskazywać artykuł angielskiej Wikipedii zamiast numeru Wikidata.
for (const part of chunks(
  list.items.filter(({ wikidata }) => !wikidata),
  50,
)) {
  const { query } = await api('en.wikipedia.org', {
    action: 'query',
    prop: 'pageprops',
    ppprop: 'wikibase_item',
    redirects: '1',
    titles: part.map(({ wikipedia }) => wikipedia).join('|'),
  });
  const target = new Map(query.redirects?.map(({ from, to }) => [from, to]));
  const numbers = new Map(query.pages.map((page) => [page.title, page.pageprops?.wikibase_item]));
  for (const item of part) {
    item.wikidata = numbers.get(target.get(item.wikipedia) ?? item.wikipedia);
    if (!item.wikidata)
      console.log(`Nie znam artykułu "${item.wikipedia}", pomijam: ${item.answer}`);
  }
}
list.items = list.items.filter(({ wikidata }) => wikidata);

const files = new Map(list.items.map(({ wikidata }) => [wikidata, new Set()]));
const normal = (file) => file.replaceAll('_', ' ');

console.log(`${list.name}: ${list.items.length} haseł`);
const titles = new Map(WIKIS.map((wiki) => [wiki, new Map()]));

for (const part of chunks([...files.keys()], 25)) {
  const { entities } = await api('www.wikidata.org', {
    action: 'wbgetentities',
    ids: part.join('|'),
    props: 'claims|sitelinks',
    sitefilter: WIKIS.map((wiki) => `${wiki}wiki`).join('|'),
  });
  for (const key of part) {
    const entity = entities[key];
    for (const claim of entity?.claims?.P18 ?? []) {
      const file = claim.mainsnak.datavalue?.value;
      if (file) files.get(key).add(normal(file));
    }
    for (const wiki of WIKIS) {
      const title = entity?.sitelinks?.[`${wiki}wiki`]?.title;
      if (title) titles.get(wiki).set(title, key);
    }
  }
}

for (const [wiki, byTitle] of titles) {
  console.log(`Sprawdzam ${wiki}.wikipedia.org`);
  for (const part of chunks([...byTitle.keys()], 50)) {
    const { query } = await api(`${wiki}.wikipedia.org`, {
      action: 'query',
      prop: 'pageimages',
      piprop: 'name',
      pilimit: '50',
      titles: part.join('|'),
    });
    for (const page of query?.pages ?? []) {
      const key = byTitle.get(page.title);
      if (key && page.pageimage) files.get(key).add(normal(page.pageimage));
    }
  }
}

const plain = (html = '') =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(
      /&(amp|lt|gt|quot|#0?39|nbsp);/g,
      (_, name) => ({ amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ' })[name] ?? "'",
    )
    .replace(/\s+/g, ' ')
    .trim();

console.log('Sprawdzam licencje i autorów');
const photos = new Map();
for (const part of chunks([...new Set([...files.values()].flatMap((set) => [...set]))], 50)) {
  const { query } = await api('commons.wikimedia.org', {
    action: 'query',
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata',
    iiurlwidth: String(WIDTH),
    iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl',
    titles: part.map((file) => `File:${file}`).join('|'),
  });
  for (const page of query?.pages ?? []) {
    const info = page.imageinfo?.[0];
    const license = plain(info?.extmetadata?.LicenseShortName?.value);
    if (!info || info.mime !== 'image/jpeg' || info.width < WIDTH || !FREE.test(license)) continue;
    photos.set(page.title.replace(/^File:/, ''), {
      url: info.thumburl,
      credit: {
        author: plain(info.extmetadata.Artist?.value) || 'autor nieznany',
        license,
        licenseUrl: info.extmetadata.LicenseUrl?.value ?? '',
        source: info.descriptionurl,
      },
    });
  }
}

const items = list.items.map(({ answer, synonyms, wikidata }) => ({
  answer,
  synonyms,
  photos: [...files.get(wikidata)]
    .map((file) => photos.get(file))
    .filter(Boolean)
    .slice(0, MAX_PER_ITEM),
}));
await writeJson(`${FOLDER.work}/${id}.propozycje.json`, { id, name: list.name, items });

const empty = items.filter(({ photos: found }) => found.length === 0).map(({ answer }) => answer);
console.log(`Gotowe: ${items.reduce((sum, item) => sum + item.photos.length, 0)} propozycji`);
if (empty.length > 0) console.log(`Bez zdjęć: ${empty.join(', ')}`);
console.log(`Teraz wybierz zdjęcia: npm.cmd run zdjecia:wybierz ${id}`);
