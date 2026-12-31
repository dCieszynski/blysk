// Lokalna strona do wyboru zdjęć. Działa tylko na tym komputerze.
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { categoryFromArgs, FOLDER, readJson, writeJson } from './wspolne.mjs';

const PORT = 4174;
const id = categoryFromArgs();
const proposals = await readJson(`${FOLDER.work}/${id}.propozycje.json`, null);
if (!proposals) {
  console.error(`Najpierw uruchom: npm.cmd run zdjecia:szukaj ${id}`);
  process.exit(1);
}
const choiceFile = `${FOLDER.work}/${id}.wybor.json`;
const ORIGIN = `http://localhost:${PORT}`;

async function body(request) {
  let text = '';
  for await (const part of request) {
    text += part;
    if (text.length > 1_000_000) throw new Error('Za dużo danych');
  }
  return JSON.parse(text);
}

const server = createServer(async (request, response) => {
  const send = (status, type, data) => {
    response.writeHead(status, { 'Content-Type': `${type}; charset=utf-8` });
    response.end(data);
  };
  try {
    if (request.method === 'GET' && request.url === '/') {
      send(200, 'text/html', await readFile(new URL('./wybierz.html', import.meta.url)));
    } else if (request.method === 'GET' && request.url === '/dane') {
      const choices = await readJson(choiceFile, {});
      send(200, 'application/json', JSON.stringify({ ...proposals, choices }));
    } else if (request.method === 'POST' && request.url === '/wybor') {
      // Inne strony otwarte w przeglądarce nie mogą zmieniać wyboru.
      if (request.headers.origin !== ORIGIN) return send(403, 'text/plain', 'Odmowa');
      await writeJson(choiceFile, await body(request));
      send(200, 'application/json', '{}');
    } else {
      send(404, 'text/plain', 'Nie ma takiej strony');
    }
  } catch (error) {
    send(500, 'text/plain', String(error));
  }
});

server.listen(PORT, 'localhost', () => {
  console.log(`Otwórz ${ORIGIN}`);
  console.log('Wybór zapisuje się sam. Gdy skończysz, naciśnij Ctrl+C.');
});
