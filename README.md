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

## Publikacja

1. Utwórz repozytorium na GitHubie i wyślij do niego gałąź `main` razem z `package-lock.json`.
2. W ustawieniach repozytorium wybierz Pages > Source: GitHub Actions.
3. Każda zmiana w `main` publikuje nową wersję.
