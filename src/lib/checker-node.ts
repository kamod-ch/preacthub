import { validName, type IndexEntry } from "./checker";
import { normalizePackageName } from "./package-name.mjs";
import type { PreactLibrary } from "./libraries";

export function catalogIndex(rows: PreactLibrary[]): IndexEntry[] {
  const known = new Set(rows.map((x) => x.slug));
  return rows
    .flatMap((l) => {
      if (!l.packageName || !validName(l.packageName)) return [];
      return [
        {
          name: normalizePackageName(l.packageName),
          slug: l.slug,
          status: l.compatibilityStatus,
          tested: [...l.testedPreactVersions].sort(),
          evidence: l.verificationSource?.startsWith("https://") ? l.verificationSource : undefined,
          alternatives: (l.alternatives ?? []).filter((a) => a !== l.slug && known.has(a)).sort(),
        },
      ];
    })
    .sort((a, b) => a.slug.localeCompare(b.slug, "en"));
}
