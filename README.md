# Manual Print: strona www

Strona drukarni Manual Print (Jarocin). Astro 7 (statyczna), Keystatic CMS (treść w git), Tailwind 4, Cloudflare Workers. Języki: PL, EN, DE.

## Uruchomienie

```sh
npm install
npx lefthook install             # hook pre-commit (prettier, eslint na plikach w commicie)
cp .dev.vars.example .dev.vars   # lokalne sekrety (opcjonalnie)
npm run dev                      # podgląd i panel CMS pod /keystatic
```

## Polecenia

### Praca lokalna

```sh
npm run dev                      # serwer dev na pierwszym planie (panel Keystatic tylko tutaj)
npx astro dev --background       # serwer dev w tle; zarządzanie: npx astro dev status | logs | stop
npm run build                    # build do dist/ (z twardymi spacjami, .env + .env.production.local)
npm run preview                  # podgląd zbudowanej strony z dist/
```

### Testy i jakość

```sh
npm run check                    # wszystko przed commitem: astro check, eslint, prettier, testy, knip
npm test                         # testy Vitest (jednorazowo)
npm run test:watch               # testy w trybie watch
npx vitest run src/lib/format    # tylko wybrane pliki testów (filtr po ścieżce)
npm run lint                     # eslint (zero ostrzeżeń)
npm run lint:fix                 # eslint z automatycznymi poprawkami (m.in. kolejność importów)
npm run format                   # prettier --write
npm run format:check             # prettier bez zapisu
npm run knip                     # nieużywane pliki, eksporty i zależności
npm run generate-types           # typy bindingów po zmianie wrangler.jsonc (wrangler types)
```

### Wdrożenie (Cloudflare Workers)

Produkcję wdrażamy tylko za wyraźną zgodą. Wartości `PUBLIC_*` są wpiekane przy buildzie z plików `.env*` (produkcja: `.env.production.local`).

```sh
# Produkcja (www.manualprint.pl, Worker manual-print)
npm run check && npm run build && npx wrangler deploy

# Podgląd: osobny Worker, noindex, testowy Turnstile, e-mail tylko w logu
PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA PUBLIC_NOINDEX=1 npm run build && \
  npx wrangler deploy --name mp-strona-podglad-q7k2 \
    --var ALLOW_DEV_SERVICES:1 --var MAIL_PROVIDER:dev \
    --var TURNSTILE_SECRET_KEY:1x0000000000000000000000000000000AA
```

Po buildzie podglądu przebuduj bez `PUBLIC_NOINDEX` przed wdrożeniem produkcji.

### Cloudflare: sekrety, logi, wycofanie

```sh
npx wrangler secret put TURNSTILE_SECRET_KEY   # sekrety produkcyjne (pyta o wartość)
npx wrangler secret put RESEND_API_KEY
npx wrangler tail                              # logi produkcyjnego Workera na żywo
npx wrangler deployments list                  # historia wdrożeń
npx wrangler rollback                          # powrót do poprzedniej wersji
npx wrangler r2 bucket lifecycle list mp-uploads   # reguła usuwania plików z wyceny (12 mies.)
```

Szczegóły (zmienne środowiskowe, formularze, R2, makiety): `docs/README-pelny.md`.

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
