// Login sends people back to where they were, like a scanned check-in link.
export function loginPath(returnTo: string) {
  return `/login?next=${encodeURIComponent(returnTo)}`;
}

// Only a path on this site, so a link can't send people elsewhere.
export function afterLoginPath(next: string | null) {
  if (next?.startsWith("/") && !next.startsWith("//")) {
    return next;
  }
  return "/dashboard";
}
