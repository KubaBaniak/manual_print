// ESLint (flat config). Zasady projektu opisane w README.md → „Zasady kodu”.
import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import astro from 'eslint-plugin-astro';
import { importX } from 'eslint-plugin-import-x';
import reactHooks from 'eslint-plugin-react-hooks';
import sonarjs from 'eslint-plugin-sonarjs';
import unicorn from 'eslint-plugin-unicorn';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const SIZE_AND_COMPLEXITY = {
  'max-lines': ['error', { max: 200, skipBlankLines: true, skipComments: true }],
  'max-lines-per-function': ['error', { max: 50, skipBlankLines: true, skipComments: true, IIFEs: true }],
  complexity: ['error', 10],
  'max-depth': ['error', 3],
  'max-params': ['error', 3],
  'max-nested-callbacks': ['error', 3],
  'sonarjs/cognitive-complexity': ['error', 15],
};

const STYLE = {
  'func-style': ['error', 'declaration'],
  eqeqeq: ['error', 'always'],
  curly: ['error', 'multi-line'],
  'prefer-const': 'error',
  'no-var': 'error',
  'no-console': ['warn', { allow: ['warn', 'error'] }],
  'no-nested-ternary': 'error',
  'object-shorthand': 'error',
  'prefer-template': 'error',
  'no-restricted-imports': [
    'error',
    { patterns: [{ group: ['../*'], message: 'Użyj aliasu @/… zamiast ../' }] },
  ],
};

const TYPESCRIPT = {
  '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
  '@typescript-eslint/no-explicit-any': 'error',
  '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
  '@typescript-eslint/no-non-null-assertion': 'error',
  '@typescript-eslint/naming-convention': [
    'error',
    { selector: 'typeLike', format: ['PascalCase'] },
    { selector: 'function', format: ['camelCase', 'PascalCase'] },
    { selector: 'variable', format: ['camelCase', 'UPPER_CASE', 'PascalCase'], leadingUnderscore: 'allow' },
  ],
};

const IMPORTS = {
  'import-x/no-cycle': 'error',
  'import-x/no-duplicates': 'error',
  'import-x/no-self-import': 'error',
  'import-x/no-useless-path-segments': 'error',
  'import-x/first': 'error',
  'import-x/newline-after-import': 'error',
  'import-x/order': [
    'error',
    {
      groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
      pathGroups: [{ pattern: '@/**', group: 'internal' }],
      'newlines-between': 'always',
      alphabetize: { order: 'asc', caseInsensitive: true },
    },
  ],
};

const UNICORN = {
  'unicorn/filename-case': ['error', { cases: { kebabCase: true, pascalCase: true } }],
  'unicorn/prefer-node-protocol': 'error',
  'unicorn/no-for-each': 'error',
  'unicorn/prefer-at': 'error',
  'unicorn/prefer-string-replace-all': 'error',
  'unicorn/prefer-number-properties': 'error',
  'unicorn/throw-new-error': 'error',
  'unicorn/no-useless-spread': 'error',
  'unicorn/prefer-array-flat-map': 'error',
  'unicorn/no-lonely-if': 'error',
};

export default tseslint.config(
  {
    ignores: [
      'dist/',
      '.astro/',
      'node_modules/',
      'design/',
      '.claude/',
      'docs/',
      'worker-configuration.d.ts',
      '.wrangler/',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  ...astro.configs['jsx-a11y-recommended'],
  {
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
    plugins: { 'import-x': importX, unicorn, sonarjs },
    settings: {
      'import-x/resolver-next': [createTypeScriptImportResolver()],
      'import-x/core-modules': [
        'astro:content',
        'astro:assets',
        'astro/zod',
        'astro/loaders',
        'astro/config',
      ],
    },
    rules: { ...SIZE_AND_COMPLEXITY, ...STYLE, ...TYPESCRIPT, ...IMPORTS, ...UNICORN },
  },
  {
    // TS/TSX: eksportowane funkcje z jawnym typem zwracanym.
    files: ['**/*.ts', '**/*.tsx'],
    rules: { '@typescript-eslint/explicit-module-boundary-types': 'error' },
  },
  {
    files: ['**/*.tsx'],
    plugins: { 'react-hooks': reactHooks },
    rules: reactHooks.configs.recommended.rules,
  },
  {
    // Pliki konfiguracyjne narzędzi wymagają eksportu domyślnego i importów z katalogu głównego.
    files: ['*.config.{ts,mjs}'],
    rules: { 'max-lines': 'off' },
  },
  {
    // Słowniki i schematy to długie literały danych, nie logika. Typy schematów są inferowane
    // (Keystatic/zod) — wpisywanie ich ręcznie nic nie daje.
    files: ['src/i18n/ui/*.ts', 'src/cms/**/*.ts'],
    rules: { 'max-lines-per-function': 'off', '@typescript-eslint/explicit-module-boundary-types': 'off' },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: { 'import-x/no-default-export': 'error' },
  },
  prettier,
);
