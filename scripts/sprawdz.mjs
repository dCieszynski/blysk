// Zatrzymuje publikację, gdy dane kategorii są niepełne albo sprzeczne.
import { stat } from 'node:fs/promises';
import { matches, toKey } from '../src/game/matcher.ts';
import { FOLDER, readJson } from './wspolne.mjs';

const MAX_KB = 300;
const MAX_LABEL = 10;

const problems = [];
const index = await readJson(`${FOLDER.categories}/index.json`);

for (const { id, name, shortName, count } of index) {
  const { items } = await readJson(`${FOLDER.categories}/${id}.json`);
  if ((shortName ?? name).length > MAX_LABEL) {
    problems.push(
      `${id}: nazwa nie zmieści się na kafelku, dodaj "shortName" do ${MAX_LABEL} znaków`,
    );
  }
  const problem = (answer, text) => problems.push(`${id}, ${answer}: ${text}`);
  if (items.length !== count)
    problems.push(`${id}: w index.json jest ${count}, a w pliku ${items.length}`);

  const all = items.map(({ answer, synonyms }) => [answer, ...synonyms]);
  const owner = new Map();
  for (const [i, { answer, image, credit }] of items.entries()) {
    const others = new Set(all.flatMap((names, j) => (j === i ? [] : names)).map(toKey));
    for (const name of all[i]) {
      if (owner.has(toKey(name)))
        problem(answer, `"${name}" jest też przy "${owner.get(toKey(name))}"`);
      owner.set(toKey(name), answer);
    }
    for (const [j, names] of all.entries()) {
      // Porównujemy całe nazwy: na widok kuchenki nikt nie powie „nóż kuchenny”.
      const wrong = j !== i && names.find((name) => matches(toKey(name), all[i], others));
      if (wrong) problem(answer, `gra zaliczy też "${wrong}"`);
    }
    if (!image.endsWith('.webp')) continue; // emoji z prototypu
    if (!credit?.author || !credit.license || !credit.source)
      problem(answer, 'brak autora, licencji lub źródła');
    const size = await stat(`public/${image}`).then(
      (file) => file.size / 1024,
      () => null,
    );
    if (size === null) problem(answer, `brak pliku ${image}`);
    else if (size > MAX_KB)
      problem(answer, `zdjęcie ma ${Math.round(size)} KB, limit to ${MAX_KB}`);
  }
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Dane w porządku: ${index.length} kategorie`);
