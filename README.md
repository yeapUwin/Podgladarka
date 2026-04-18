# Podglądarka API

Rozszerzenie Chrome MV3 do przechwytywania ruchu API z aktywnej karty i analizowania go w osobnym, czytelnym widoku.

## Praca Lokalna

1. Zainstaluj Node.js 20 lub nowszy.
2. Zainstaluj zależności:

```bash
npm install
```

3. Uruchom tryb developerski WXT:

```bash
npm run dev
```

4. Załaduj rozszerzenie unpacked z katalogu `Produkcja/chrome-mv3` w Chrome.

## Build Produkcyjny

Zbuduj rozszerzenie:

```bash
npm run build
```

Załaduj wygenerowane rozszerzenie unpacked z katalogu `.output/chrome-mv3` w Chrome.
Po buildzie ta sama wersja jest też automatycznie kopiowana do `Produkcja/chrome-mv3`.

## Uprawnienie Debuggera Chrome

Rozszerzenie korzysta z Chrome Debugger API, żeby odczytywać payloady żądań i treści odpowiedzi z wybranej karty. Przy pierwszym uruchomieniu nasłuchu Chrome pokaże ostrzeżenie o debuggerze. Trzeba je zaakceptować, żeby rozszerzenie działało poprawnie.

## Checklista Ręcznego QA

1. Otwórz popup i sprawdź, czy domyślny stan to `gotowe`.
2. Uruchom nasłuch na aktywnej karcie i sprawdź, czy popup pokazuje stan `nasłuchiwanie`.
3. Wywołaj kilka requestów API i otwórz podgląd.
4. Sprawdź, czy w podglądzie widać wiersze requestów, domyślny filtr `Tylko ważne` i czytelne szczegóły wywołania.
5. Zatrzymaj nasłuch i sprawdź, czy popup pokazuje stan `zatrzymano`.
6. Przeładuj Chrome albo otwórz podgląd ponownie po przerwanej sesji i sprawdź, czy widzisz stan `Przechwytywanie przerwane`.
7. Sprawdź, czy przy rekordach z odpowiednimi flagami pojawiają się badge'e `Obcięte`, `Binarne` i `Błąd`.

## Rozwój

Uruchom testy jednostkowe:

```bash
npm run test:unit
```

Uruchom build produkcyjny:

```bash
npm run build
```

Aktualna wersja do przekazania dalej zawsze powinna być brana z katalogu `Produkcja/chrome-mv3`.
