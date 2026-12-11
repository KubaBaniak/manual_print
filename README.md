# Manual Print: strona www

Strona drukarni Manual Print (Jarocin). Astro 7 (statyczna), Keystatic CMS (treść w git), Tailwind 4, Cloudflare Workers. Języki: PL, EN, DE.

## Uruchomienie

```sh
npm install
cp .dev.vars.example .dev.vars   # lokalne sekrety (opcjonalnie)
npm run dev                      # podgląd i panel CMS pod /keystatic
npm run check                    # astro check, eslint, prettier, testy, knip
npm run build                    # wynik w dist/
```

## Struktura

```
src/
  components/  layouts/  views/  pages/   interfejs i routing
  content/                                  treść (edytowana w panelu Keystatic)
  cms/                                      pola panelu i schematy
  i18n/  lib/  styles/  assets/             tłumaczenia, logika, style, obrazy
public/                                     statyczne pliki, przekierowania
```

## Typografia

Po `npm run build` polskie strony dostają twarde spacje po jednoliterowych słowach (a, i, o, u, w, z). W `npm run dev` ich nie widać. Opis działania: `src/lib/typography/README.md`.
