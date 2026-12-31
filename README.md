# Błysk

Oryginalna gra na telefon: na zmianę nazywacie na głos to, co widać na zdjęciach, zanim skończy się czas. Dla 2 osób w szybkim pojedynku albo 2–5 na planszy, na jednym wspólnym telefonie.

**Zagraj:** https://dcieszynski.github.io/blysk/

## Jak grać

Te same zasady są w grze pod „Jak grać?” na ekranie startowym.

### Pojedynek

1. Zaczyna wyzywający. Nazywa na głos to, co widzi na zdjęciu.
2. Po dobrej odpowiedzi jego zegar staje i rusza zegar rywala.
3. Kto nie wie, mówi „dalej”. Gra pokazuje odpowiedź, a po 3 sekundach nowe zdjęcie. Zegar cały czas biegnie.
4. Przegrywa ten, komu pierwszemu skończy się czas.

W szybkim pojedynku każdy ma 45 sekund, a w rewanżu gracze zamieniają się rolami.

### Plansza

1. Wybierzcie liczbę graczy (2–5), rozmiar planszy (4 × 4 lub 5 × 5) i czas w pojedynku (30 lub 45 sekund).
2. Każdy po kolei wybiera kategorie na swoje kafelki. Kolejność wyzywania jest losowa.
3. Gracz w swojej turze wyzywa sąsiada, którego pole styka się bokiem z jego polem. Grają w kategorię wyzwanego.
4. Zwycięzca bierze oba pola. Zostaje na nich kategoria wyzywającego, a kategoria wyzwanego odpada z gry.
5. Kto straci wszystkie kafelki, odpada. Wygrywa ten, kto zajmie całą planszę.

Gra zapisuje się sama, więc przerwaną planszę można dokończyć później na tym samym telefonie.

### Mikrofon

- Rozpoznawanie mowy działa w Chrome i wymaga internetu. Przy pierwszej grze zezwól na mikrofon.
- Firefox nie rozpoznaje mowy. Można w nim grać przyciskami „Zalicz” i „Dalej”.
- Można mówić całym zdaniem i podać kilka odpowiedzi.
- Gdy gra nie rozpozna dobrej odpowiedzi, dotknijcie „Zalicz”. O tym, co uznać, decydują gracze.
- Gra nie rozróżnia głosów, więc rywal nie powinien podpowiadać.
- Gra niczego nie nagrywa. Mowę rozpoznaje przeglądarka i może ją przetwarzać poza telefonem.

## Uruchomienie na komputerze

Wymagany Node.js 22.18 lub nowszy.

```powershell
npm.cmd install
```

```powershell
npm.cmd run dev
```

Poza Windowsem zamiast `npm.cmd` wpisz `npm`.

## Polecenia

| Polecenie        | Co robi                                    |
| ---------------- | ------------------------------------------ |
| `npm run dev`    | uruchamia grę na komputerze                |
| `npm test`       | uruchamia testy                            |
| `npm run lint`   | szuka błędów w kodzie                      |
| `npm run format` | formatuje pliki                            |
| `npm run build`  | sprawdza dane i typy oraz buduje do `dist` |

## Nowa kategoria

1. Utwórz plik w `scripts/kategorie`, np. `zwierzeta.json`. Numer `wikidata` to identyfikator z https://www.wikidata.org.
2. Nazwa dłuższa niż 10 znaków potrzebuje pola `shortName` do 10 znaków, żeby zmieściła się na kafelku planszy.
3. Uruchom kolejne kroki, osobno dla każdej kategorii:

| Polecenie                           | Co robi                                                             |
| ----------------------------------- | ------------------------------------------------------------------- |
| `npm run zdjecia:szukaj zwierzeta`  | zbiera propozycje z Wikimedia Commons, tylko na wolnych licencjach  |
| `npm run zdjecia:wybierz zwierzeta` | otwiera stronę do wyboru zdjęć: http://localhost:4174               |
| `npm run zdjecia:pobierz zwierzeta` | pobiera wybrane zdjęcia i zapisuje kategorię dla gry                |
| `npm run zdjecia:sprawdz`           | szuka braków i sprzecznych haseł, także przed każdym budowaniem     |

`npm run zdjecia:podglad` zapisuje w `import/podglad` arkusze z propozycjami dla kategorii bez wybranych zdjęć.

Żadna odpowiedź nie może zawierać słowa „dalej” ani się od niego zaczynać, bo oznacza ono pas.

Plansza 5 × 5 wymaga 28 kategorii, a 4 × 4 wymaga 19. Gdy jest ich mniej niż 28, gra je powiela.

## Publikacja

Każda zmiana w gałęzi `main` publikuje nową wersję przez GitHub Actions. We własnej kopii repozytorium najpierw wybierz Settings > Pages > Source: GitHub Actions.

## Zdjęcia i autorzy

Zdjęcia pochodzą z Wikimedia Commons i mają różne wolne licencje. Autorzy, licencje i źródła są w grze pod „Autorzy zdjęć”. Zdjęcia zostały zmniejszone i zapisane w formacie WebP.
