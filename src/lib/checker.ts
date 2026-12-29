import { normalizePackageName } from "./package-name.mjs";

export type IndexEntry = {
  name: string;
  slug: string;
  status: string;
  tested: string[];
  evidence?: string;
  alternatives: string[];
};
export const byteLimit = 256 * 1024;
const fields = ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"];
const record = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
export const validName = (s: string) =>
  s.length <= 214 && /^(?:@[a-z0-9~][a-z0-9._~-]*\/)?[a-z0-9~][a-z0-9._~-]*$/i.test(s);

export function checkPackages(text: string, index: IndexEntry[]) {
  if (text.length > byteLimit || new TextEncoder().encode(text).length > byteLimit)
    throw Error("Use a package.json no larger than 256 KiB.");
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw Error("Enter valid JSON. Check commas and double quotes.");
  }
  if (!record(json)) throw Error("Expected a package.json object.");
  const entries = new Map<string, Set<string>>();
  for (const field of fields) {
    if (!Object.hasOwn(json, field)) continue;
    const group = json[field];
    if (!record(group)) throw Error("Each dependency section must be an object.");
    for (const [key, value] of Object.entries(group)) {
      if (!validName(key) || typeof value !== "string" || !value.trim())
        throw Error("Use package names and non-empty string versions.");
      const name = normalizePackageName(key);
      if (!entries.has(name)) entries.set(name, new Set());
      if (entries.size > 500) throw Error("Use at most 500 different packages.");
      entries.get(name)!.add(value.trim());
    }
  }
  return [...entries].map(([name, set]) => {
    const specs = [...set];
    const hits = index.filter((x) => x.name === name);
    const reasons: string[] = [];
    if (specs.length > 1) reasons.push("Conflicting specifications across sections.");
    if (hits.length > 1) reasons.push("Multiple catalog profiles share this name.");
    if (specs.some((s) => !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(s)))
      reasons.push(
        "Unresolved range, alias, path, tag or source. Check the actual installed package.",
      );
    if (!hits.length) reasons.push("No catalog entry. Compatibility is unknown.");
    return {
      name,
      specs,
      hits,
      reasons,
      group: !hits.length ? "Unknown" : reasons.length ? "Review" : "Name match",
    };
  });
}
