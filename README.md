# Błysk

Oryginalna gra na telefon: dwie osoby na zmianę nazywają na głos to, co widzą na zdjęciach.

## Pierwsze uruchomienie

Wymagany Node.js 22.12 lub nowszy.

```powershell
npm.cmd install react react-dom
npm.cmd install -D vite @vitejs/plugin-react typescript @types/react @types/react-dom vitest jsdom @testing-library/react @testing-library/dom oxlint prettier
npm.cmd run dev
```

## Polecenia

| Polecenie        | Co robi                          |
| ---------------- | -------------------------------- |
| `npm run dev`    | uruchamia grę na komputerze      |
| `npm test`       | uruchamia testy                  |
| `npm run lint`   | szuka błędów w kodzie            |
| `npm run format` | formatuje pliki                  |
| `npm run build`  | sprawdza typy i buduje do `dist` |

## Zdjęcia

Wymagany Node.js 22.18 lub nowszy. Każdy krok uruchamia się osobno dla jednej kategorii, np. `zwierzeta`.

1. `npm run zdjecia:szukaj zwierzeta` zbiera propozycje z Wikimedia Commons, tylko na wolnych licencjach.
2. `npm run zdjecia:wybierz zwierzeta` otwiera stronę do wyboru zdjęć: http://localhost:4174
3. `npm run zdjecia:pobierz zwierzeta` pobiera wybrane zdjęcia i zapisuje kategorię dla gry.
4. `npm run zdjecia:sprawdz` szuka braków i sprzecznych haseł. Uruchamia się też przed każdym budowaniem.

Nowa kategoria to nowy plik w `scripts/kategorie`. Numer `wikidata` to identyfikator z https://www.wikidata.org.

## Plansza

Tryb dla 2–5 graczy wymaga 28 kategorii na planszę 5 × 5 i 19 na 4 × 4. Dopóki jest ich mniej, gra powiela kategorie.
Długie nazwy kategorii potrzebują w `scripts/kategorie` pola `shortName` do 10 znaków, żeby zmieściły się na kafelku.

## Publikacja

1. Utwórz repozytorium na GitHubie i wyślij do niego gałąź `main` razem z `package-lock.json`.
2. W ustawieniach repozytorium wybierz Pages > Source: GitHub Actions.
3. Każda zmiana w `main` publikuje nową wersję.
