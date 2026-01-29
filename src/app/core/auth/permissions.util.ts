export type RawPermissions = Array<string | { name: string }> | null | undefined;

export function normalizePermissions(perms?: RawPermissions): Set<string> {
  if (!perms || perms.length === 0) {
    return new Set<string>();
  }

  const normalized = new Set<string>();

  for (const item of perms) {
    if (typeof item === 'string') {
      normalized.add(item);
    } else if (item?.name) {
      normalized.add(item.name);
    }
  }

  return normalized;
}
