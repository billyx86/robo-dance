// Reduced-motion helper (#8). Pure: takes a MediaQueryList-like value so it
// can be tested without a browser, and tolerates matchMedia being missing.
export function prefersReducedMotion(mql) {
  return Boolean(mql && mql.matches === true);
}
