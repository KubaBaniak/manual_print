import { describe, expect, it } from 'vitest';

import {
  createLatestTracker,
  isPlainClick,
  resolveAnchorId,
  scrollDuration,
  type ClickInfo,
  type LinkInfo,
} from '@/lib/motion/anchor-logic';

const here = { origin: 'https://x.pl', pathname: '/uslugi/', search: '' };
function link(href: string, extra: Partial<LinkInfo> = {}): LinkInfo {
  return { href, hasSkipAttribute: false, target: null, download: false, ...extra };
}
function click(extra: Partial<ClickInfo> = {}): ClickInfo {
  return {
    button: 0,
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    altKey: false,
    defaultPrevented: false,
    ...extra,
  };
}

describe('resolveAnchorId', () => {
  it('resolves same-page hashes', () => {
    expect(resolveAnchorId(link('#cennik'), here)).toBe('cennik');
    expect(resolveAnchorId(link('https://x.pl/uslugi/#cennik'), here)).toBe('cennik');
    expect(resolveAnchorId(link('/uslugi/#a%20b'), here)).toBe('a b');
  });

  it('ignores bare hash, other pages, other origins and skipped links', () => {
    expect(resolveAnchorId(link('#'), here)).toBeNull();
    expect(resolveAnchorId(link('/kontakt/#form'), here)).toBeNull();
    expect(resolveAnchorId(link('https://y.pl/uslugi/#a'), here)).toBeNull();
    expect(resolveAnchorId(link('/uslugi/'), here)).toBeNull();
    expect(resolveAnchorId(link('#a', { hasSkipAttribute: true }), here)).toBeNull();
    expect(resolveAnchorId(link('#a', { target: '_blank' }), here)).toBeNull();
    expect(resolveAnchorId(link('#a', { download: true }), here)).toBeNull();
  });
});

describe('isPlainClick', () => {
  it('accepts a primary click and rejects modified ones', () => {
    expect(isPlainClick(click())).toBe(true);
    expect(isPlainClick(click({ ctrlKey: true }))).toBe(false);
    expect(isPlainClick(click({ metaKey: true }))).toBe(false);
    expect(isPlainClick(click({ shiftKey: true }))).toBe(false);
    expect(isPlainClick(click({ button: 1 }))).toBe(false);
    expect(isPlainClick(click({ defaultPrevented: true }))).toBe(false);
  });
});

describe('scrollDuration', () => {
  it('grows with distance and is capped', () => {
    expect(scrollDuration(0)).toBe(1);
    expect(scrollDuration(-1500)).toBeCloseTo(1.3);
    expect(scrollDuration(100000)).toBe(1.6);
  });
});

describe('createLatestTracker', () => {
  it('treats only the most recently begun scroll as latest', () => {
    const tracker = createLatestTracker();
    const first = tracker.begin();
    expect(tracker.isLatest(first)).toBe(true);
    const second = tracker.begin();
    expect(tracker.isLatest(first)).toBe(false);
    expect(tracker.isLatest(second)).toBe(true);
  });
});
