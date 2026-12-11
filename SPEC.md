# SPEC: zgody na cookies, GTM, GA4, Google Ads

Status: wdrożone na produkcji (commity eb4eb52, be34b50); zmiany A (GTM po zgodzie), wydajność i dostępność czekają na commit i wdrożenie. Aktualizacja: 2026-11-22.

## Cel

Baner zgody na cookies i bezpieczne wdrożenie narzędzi Google: Google Tag Manager, GA4, Google Ads. Żaden nieniezbędny skrypt nie rusza przed zgodą. Polityka prywatności mówi prawdę w PL/EN/DE.

## Decyzje

- CMP: **vanilla-cookieconsent 3.3.0** (MIT, własny kod w repo), nie CookieYes. Powód: pełna kontrola wyglądu, brak abonamentu i zewnętrznego skryptu CMP. Użytkownik reklamuje własną firmę (nie wyświetla reklam na stronie), więc certyfikat Google CMP nie jest wymagany.
- Tylko narzędzia **Google**. Meta Pixel poza zakresem (na razie).
- **Consent Mode v2, tryb basic**: domyślnie wszystko `denied`; **GTM ładuje się dopiero po zgodzie** na analitykę lub marketing (zdarzenia `cc:onConsent` i `cc:onChange`), w chwili bezczynności przeglądarki (`requestIdleCallback`), najwyżej raz. Przed zgodą i po odrzuceniu nie ma żadnych żądań do Google. Zmieniono z poprzedniej decyzji (ładowanie przed wyborem), bo pomiar pokazał ping do google-analytics.com przed zgodą i koszt ok. 500-1100 ms TBT.
- **CSP dopiero po launchu** (domeny do dopuszczenia: GTM, Google Analytics, Google Ads/doubleclick, Cloudflare Turnstile, youtube-nocookie).
- Cloudflare Web Analytics: opisany w polityce jako używany (bez cookies); włączenie w panelu Cloudflare należy do użytkownika.
- Kategorie zgód: `necessary`, `analytics`, `marketing`. Brak kategorii `functional` (`functionality_storage` i `personalization_storage` zostają `denied`).
- Turnstile nie używa cookies (informacja od użytkownika); w polityce opisany jako usługa zewnętrzna.

## Zmienne środowiskowe (publiczne, wczytywane przy BUILDZIE)

- `PUBLIC_GTM_ID` – `GTM-WMDSRPQ4`. Ustawić w `.env` / zmiennej CI przy buildzie produkcyjnym (NIE w `vars` Workera, jak `PUBLIC_TURNSTILE_SITE_KEY`).
- `PUBLIC_CONSENT_DEMO=1` – pokazuje baner bez GTM; tylko do demo, nie ustawiać w `.env` produkcyjnym.
- Bez żadnej z nich nic się nie renderuje. Przy `PUBLIC_NOINDEX=1` (preview) GTM się nie ładuje nigdy (nie zaśmiecamy analityki); baner pokazuje tylko tryb demo.
- Dokumentacja zmiennych: `.dev.vars.example`; notatka w `wrangler.jsonc`.

## Architektura (kod)

`src/components/ui/ConsentScripts.astro` w `<head>` (`BaseLayout.astro`), kolejność:

1. Inline: `dataLayer`, `gtag` (pushuje obiekt `arguments`), `consent default` (denied, `security_storage: granted`, `wait_for_update: 500`), `ads_data_redaction` (bez `url_passthrough`, żeby nie przekazywać identyfikatorów kliknięć bez zgody).
2. JSON z adresami polityki prywatności i ID GTM, CSS biblioteki inline.
3. Skrypt-moduł: `CookieConsent.run(buildConsentConfig(...))`, przy czym `watchConsentForGtm(gtmId)` (`src/lib/consent/gtm-gate.ts`) jest zarejestrowane PRZED `run()` i ładuje GTM po zgodzie.

`src/lib/consent/`: `config.ts` (kategorie, tryb opt-in, cookie `cc_cookie` 182 dni, `revision`, `autoClear` dla `_ga*`, `_gid`, `_gcl*`, język z `<html lang>`), `consent-mode.ts` (mapowanie: analytics → `analytics_storage`; marketing → `ad_storage`, `ad_user_data`, `ad_personalization`; `onConsent`/`onChange` wołają `consent update` i `cookie_consent_update`), `gtm.ts`, `enabled.ts`, `translations-{pl,en,de}.ts`, testy (w tym `adversarial_*`).

Zdarzenia konwersji: `src/lib/analytics/track.ts` → `dataLayer.push({event:'form_submit', form:'quote'|'quick_contact'})` po sukcesie wysyłki (`quote-submit.ts`, `use-contact-form.ts`); no-op bez `dataLayer`.

UI: przycisk „Ustawienia plików cookie” w stopce (`data-cc="show-preferencesModal"`, klucz `legal.cookieSettings`), widoczny tylko gdy baner aktywny. Styl: `src/styles/components/consent.css`.

## GTM (konfiguruje użytkownik; kontener GTM-WMDSRPQ4, GA4 `G-NXYFRJ8LBS`)

- Tag Google (GA4) na Initialization – All Pages.
- Reguła _Zdarzenie niestandardowe_ `form_submit` + tag zdarzenia GA4 `form_submit`.
- Google Ads: konwersja (import z GA4 lub tag w GTM), połączenie GA4 z kontem Ads.
- Zgody tagów: wbudowane dla tagów Google; Consent Overview włączyć w ustawieniach kontenera.

## Polityka prywatności

`src/content/strony/{pl,en,de}/polityka-prywatnosci.mdoc`: pkt 2.8 (analityka i reklama za zgodą), odbiorcy (Google), transfery poza EOG, okres zgody (6 mies.), wycofanie przez „Ustawienia plików cookie”, pkt 8 z listą cookies. EN/DE to tłumaczenia AI do przeglądu.

## Zadania

| ID  | Zadanie                                                | Status                                                            |
| --- | ------------------------------------------------------ | ----------------------------------------------------------------- |
| C1  | `ConsentScripts.astro`, env, wpięcie w layout          | zrobione, przeszło review                                         |
| C2  | `track.ts` + `form_submit` w formularzach              | zrobione                                                          |
| C3  | Przycisk w stopce + i18n                               | zrobione                                                          |
| C4  | Polityka prywatności PL/EN/DE                          | zrobione, do przeglądu EN/DE i prawnika                           |
| C5  | Konfiguracja GTM/GA4                                   | zrobione przez użytkownika, do weryfikacji                        |
| C6  | Test ręczny (GTM Preview / Tag Assistant, DebugView)   | do zrobienia: lokalnie `PUBLIC_GTM_ID=GTM-WMDSRPQ4 npx astro dev` |
| C7  | Pomiar wpływu na Core Web Vitals (Lighthouse przed/po) | do zrobienia, decyzja czy opóźniać GTM                            |
| C8  | CSP po launchu                                         | w backlogu                                                        |
| C9  | Włączenie na produkcji (`PUBLIC_GTM_ID` w `.env`)      | po C6, C7 i akceptacji polityki                                   |

## Do sprawdzenia przed produkcją

- C6: przed zgodą brak żądań do `google-analytics.com` i `googleads`/`doubleclick`; po zgodzie tagi odpalają; po wycofaniu cookies `_ga*`/`_gcl*` znikają; `form_submit` widać w DebugView.
- Okresy ważności `_gcl_*` (90 dni) i `_ga` (2 lata) opisane wg dokumentacji Google; potwierdzić przy zmianach.
- Kontrast i wygląd baneru na stronie (nie testowane wizualnie w przeglądarce).
- 32 KB CSS biblioteki wstawione inline do każdej strony (dług techniczny; rozważyć osobny plik).
- Czy Google Ads wymaga dodatkowych ustawień zgody (Consent Mode v2 jest wdrożony); sprawdzić przy uruchomieniu kampanii.
- Treści EN/DE do przeglądu; wzmianka o Cloudflare Web Analytics wymaga włączenia usługi w panelu.
