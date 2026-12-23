import { safeRedirectPath } from "./route_util";

// Before clean URLs the app lived under /#/ (e.g. /#/events/5). Old shared links are
// rewritten to the real path so they still land on the right page.
const RENAMED = [
  [/^\/events\/Editform\/(\d+)/, "/events/$1/edit"],
  [/^\/events\/form(?=$|\?)/, "/events/new"],
];

export function legacyHashPath(hash) {
  if (!hash || !hash.startsWith("#/") || hash === "#/") return null;
  let path = hash.slice(1);
  RENAMED.forEach(([pattern, replacement]) => { path = path.replace(pattern, replacement); });
  // "#//evil.com" would make replaceState throw (cross-origin) and stop the app loading.
  return safeRedirectPath(path) === path ? path : null;
}
