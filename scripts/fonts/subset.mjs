// Generuje podzbiory fontow w src/assets/fonts ze zrodel Fontsource (opis: src/styles/fonts.css).
// Zachowane cechy OpenType: kerning, akcenty, liczby tabelaryczne; bez calt (ligatury kodu JetBrains Mono, ok. 18 KB).
// Uzycie: PYTHONPATH=<katalog z fonttools i brotli> node scripts/fonts/subset.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

function readSections() {
  const sections = {};
  let current = '';
  for (const raw of readFileSync('scripts/fonts/subset-chars.txt', 'utf8').split('\n')) {
    const line = raw.trim();
    if (line.startsWith('[')) current = line.slice(1, -1);
    else if (line && !line.startsWith('#')) (sections[current] ??= []).push(line);
  }
  return sections;
}

const sections = readSections();
// [nazwa zrodla Fontsource, sekcja znakow, sufiks pliku wynikowego]
const parts = [
  ['latin', 'latin', 'latin'],
  ['latin-ext', 'ext', 'ext'],
];

for (const name of ['unbounded', 'figtree', 'jetbrains-mono']) {
  for (const [source, section, suffix] of parts) {
    execFileSync(
      'python3',
      [
        '-m',
        'fontTools.subset',
        `node_modules/@fontsource-variable/${name}/files/${name}-${source}-wght-normal.woff2`,
        `--unicodes=${sections[section].join(',')}`,
        '--flavor=woff2',
        '--layout-features=kern,ccmp,locl,mark,mkmk,liga,tnum,case,zero',
        '--no-hinting',
        '--notdef-outline',
        `--output-file=src/assets/fonts/${name}-${suffix}.woff2`,
      ],
      { stdio: 'inherit' },
    );
  }
}
