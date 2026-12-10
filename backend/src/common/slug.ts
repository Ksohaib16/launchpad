export function slugify(name: string) {
  const slug = name
    .normalize('NFKD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 60)
    .replace(/^-+|-+$/g, '');
  return slug || 'item';
}

// The name as a slug, with -2, -3 and so on while `isTaken` says it is used.
export async function uniqueSlug(
  name: string,
  isTaken: (slug: string) => Promise<boolean>,
) {
  const base = slugify(name);
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (!(await isTaken(slug))) {
      return slug;
    }
  }
}
