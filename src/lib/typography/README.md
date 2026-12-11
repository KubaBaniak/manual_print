# Twarde spacje w polskim tekście

## Po co

W polskim składzie jednoliterowe słowa (a, i, o, u, w, z) nie powinny zostawać na końcu wiersza:

```
Drukarnia offsetowa i
cyfrowa w Jarocinie
```

Twarda spacja (U+00A0, w HTML `&nbsp;`) wygląda jak zwykła, ale przeglądarka nie łamie na niej wiersza, więc spójnik przechodzi do następnej linii razem ze słowem. CSS tego nie załatwia: `text-wrap: pretty` (używany w `src/styles/global.css`) poprawia tylko końcówkę akapitu i nie zna reguł języka.

## Kiedy działa

Tylko po `npm run build`. W `npm run dev` poprawki nie ma. Podgląd zbudowanej strony: `npm run build && npm run preview`.

Treść w repo i w Keystatic zostaje ze zwykłymi spacjami; nie wpisujemy twardych spacji ręcznie.

## Pliki

- `nbsp.ts`: logika (funkcje `nbspText`, `nbspHtml`).
- `nbsp.test.ts`: testy.
- `src/integrations/polish-nbsp.ts`: integracja Astro, hook `astro:build:done`.
- `astro.config.mjs`: rejestracja integracji `polishNbsp()`.

## Jak działa

1. **Uruchomienie** (`polish-nbsp.ts`). Po buildzie Astro wywołuje `astro:build:done` z katalogiem wyjściowym (`dist/client`). Skrypt zbiera rekurencyjnie wszystkie `*.html`, przepuszcza każdy przez `nbspHtml()` i zapisuje tylko zmienione. W logu builda: „Twarde spacje: zmieniono N plików HTML”.
2. **Filtr języka** (`isPolishHtml`). Pierwsze 1000 znaków musi zawierać `<html … lang="pl">`. Strony EN i DE zostają bez zmian.
3. **Pominięcie `<head>`** (`nbspHtml`). Przetwarzane jest tylko to, co jest od `<body` dalej. Title, meta description i JSON-LD w `<head>` są nietknięte.
4. **Podział na tagi i tekst** (`nbspBody`). Regex `SKIP_OR_TAG` szuka wszystkiego, co **nie** jest tekstem:
   - całych bloków `<script>`, `<style>`, `<svg>`, `<textarea>`, `<pre>`, `<code>`, `<astro-island>` (od otwarcia do zamknięcia tego samego znacznika, `\1`);
   - komentarzy `<!-- … -->`;
   - pojedynczych tagów z atrybutami; wartości w cudzysłowach są czytane w całości, więc `>` w atrybucie nie kończy tagu.

   Tekst to to, co zostaje **pomiędzy** dopasowaniami. Pętla działa jak nożyczki:

   ```ts
   for (const match of body.matchAll(SKIP_OR_TAG)) {
     result += nbspText(body.slice(last, match.index)); // tekst przed tagiem: poprawiamy
     result += match[0]; // tag lub blok: bez zmian
     last = match.index + match[0].length; // wskaźnik za tag
   }
   return result + nbspText(body.slice(last)); // ogon po ostatnim tagu
   ```

   Przykład: `<p>Druk w domu <b>i</b> w biurze</p>`

   | Dopasowanie | Tekst przed nim → `nbspText` |
   | ----------- | ---------------------------- |
   | `<p>`       | `''`                         |
   | `<b>`       | `'Druk w domu '` → `w⍽domu`  |
   | `</b>`      | `'i'` (bez zmian)            |
   | `</p>`      | `' w biurze'` → `w⍽biurze`   |

5. **Zamiana** (`nbspText`). Regex `(?<![\p{L}\p{N}])([aiouwzAIOUWZ]) `: jedna z tych liter i spacja, a przed literą nie stoi inna litera ani cyfra (lookbehind). Dlatego „w” w „nowa” nie jest łapane, a samodzielne „w” jest. Zamiana: ta sama litera i U+00A0.

## Ograniczenia (świadome)

- **Wyspy React** (`<astro-island>`, formularze wyceny i szybkiego kontaktu) są pomijane. React przy hydracji porównuje HTML z serwera z własnym renderem; zmieniony tekst dawał błąd hydracji.
- **Litera i spacja w różnych węzłach** (`<b>z</b> domu`) nie są łączone.
- **To tokenizer na regexie, nie pełny parser HTML.** Nie obsługuje zagnieżdżonych identycznych bloków (np. `<svg>` w `<svg>`). Na tej stronie nie występują. Gdyby to było potrzebne, zamienić na parser (np. `parse5`).
