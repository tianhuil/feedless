import { describe, expect, it } from 'vitest';
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import { hideFeeds, RULES } from '../extension/src/content.js';

const doc = () => new JSDOM('<html><head></head><body></body></html>').window.document;

describe('hideFeeds', () => {
  it('injects a style tag hiding the x.com timeline', () => {
    const d = doc();
    const n = hideFeeds(d, 'x.com');
    expect(n).toBeGreaterThan(0);
    const style = d.getElementById('undistracted');
    expect(style).not.toBeNull();
    expect(style.textContent).toContain('display: none !important');
  });

  it('no-ops on unknown hosts', () => {
    const d = doc();
    expect(hideFeeds(d, 'example.com')).toBe(0);
    expect(d.getElementById('undistracted')).toBeNull();
  });

  it('does not double-inject when called twice', () => {
    const d = doc();
    hideFeeds(d, 'x.com');
    hideFeeds(d, 'x.com');
    expect(d.querySelectorAll('style#undistracted').length).toBe(1);
  });
});

describe('manifest and rules stay in sync', () => {
  const manifest = JSON.parse(readFileSync('extension/manifest.json', 'utf8'));
  const manifestHosts = manifest.content_scripts[0].matches
    .map((m) => m.replace('*://*.', '').replace('/*', ''))
    .map((h) => (h.startsWith('www.') ? h.slice(4) : h));

  it('every manifest host has rules', () => {
    const missing = manifestHosts.filter((h) => !RULES[h]);
    expect(missing).toEqual([]);
  });

  it('every rule key is in the manifest', () => {
    const extra = Object.keys(RULES).filter((h) => !manifestHosts.includes(h));
    expect(extra).toEqual([]);
  });
});
