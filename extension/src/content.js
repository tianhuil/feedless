// Rules: hostname (no www) -> CSS selectors for the distraction to hide.
// Pure data + functions so unit tests run in jsdom without a browser.
export const RULES = {
  'x.com': ['div[data-testid="primaryColumn"] [aria-label="Timeline"]'],
  'twitter.com': ['div[data-testid="primaryColumn"] [aria-label="Timeline"]'],
  'instagram.com': ['main article'],
  'youtube.com': ['ytd-rich-grid-renderer #contents'],
  'facebook.com': ['div[role="feed"]'],
  'linkedin.com': ['.scaffold-finite-scroll__content .feed-identity-module'],
};

// Inject a <style> hiding the rules for `hostname`. Returns number of rules applied.
export function hideFeeds(doc, hostname, rules = RULES) {
  const selectors = rules[hostname];
  if (!selectors || selectors.length === 0) return 0;
  if (doc.getElementById('undistracted')) return 0;
  const style = doc.createElement('style');
  style.id = 'undistracted';
  style.textContent = selectors
    .map((s) => `${s} { display: none !important; }`)
    .join('\n');
  doc.head.appendChild(style);
  return selectors.length;
}

// Browser glue. In the esbuild bundle `process.env.VITEST` is defined to false;
// under vitest it is the string "true", so tests import the pure parts only.
if (!process.env.VITEST) {
  const host = window.location.hostname.replace(/^www\./, '');
  hideFeeds(document, host);
}
