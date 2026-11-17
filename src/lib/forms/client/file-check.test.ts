import { describe, expect, it } from 'vitest';

import {
  checkQuoteFile,
  QUOTE_FILE_ACCEPT,
  QUOTE_FILE_EXTENSIONS,
  QUOTE_FILE_MAX_BYTES,
} from '@/lib/forms/client/file-check';
import { isAllowedFileName, MAX_UPLOAD_BYTES } from '@/lib/server/uploads';

describe('checkQuoteFile', () => {
  it('accepts allowed extensions regardless of case', () => {
    expect(checkQuoteFile({ name: 'ulotka.PDF', size: 1000 })).toBeNull();
    expect(checkQuoteFile({ name: 'projekt.indd', size: 1000 })).toBeNull();
  });

  it('rejects other extensions and names without one', () => {
    expect(checkQuoteFile({ name: 'skrypt.exe', size: 10 })).toBe('file.type');
    expect(checkQuoteFile({ name: 'bez-rozszerzenia', size: 10 })).toBe('file.type');
  });

  it('rejects files over the limit', () => {
    expect(checkQuoteFile({ name: 'a.pdf', size: QUOTE_FILE_MAX_BYTES })).toBeNull();
    expect(checkQuoteFile({ name: 'a.pdf', size: QUOTE_FILE_MAX_BYTES + 1 })).toBe('file.too_large');
  });

  it('builds the accept attribute', () => {
    expect(QUOTE_FILE_ACCEPT).toBe('.pdf,.zip,.ai,.indd,.jpg,.png');
  });
});

describe('client file rules match the server', () => {
  it('uses the same size limit', () => {
    expect(QUOTE_FILE_MAX_BYTES).toBe(MAX_UPLOAD_BYTES);
  });

  it('allows the same extensions', () => {
    for (const extension of QUOTE_FILE_EXTENSIONS) {
      expect(isAllowedFileName(`plik${extension}`)).toBe(true);
    }
    for (const name of ['a.jpeg', 'a.tif', 'a.docx', 'a.eps']) {
      expect(isAllowedFileName(name)).toBe(checkQuoteFile({ name, size: 1 }) === null);
    }
  });
});
