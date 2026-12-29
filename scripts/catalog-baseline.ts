import { loadLibraryDirectory } from "../src/lib/library-node";
import { loadLibraryEditorial } from "../src/lib/library-editorial";
const directory = loadLibraryDirectory(process.cwd());
const directed = new Set<string>();
const pairs = new Set<string>();
for (const section of ["preact", "ai"]) {
  const rows = directory.libraries.filter(
    (l) => (l.catalogDomain === "ai" ? "ai" : "preact") === section,
  );
  const groups: Record<string, string[]> = { candidate: [], placeholder: [], absent: [] };
  for (const l of rows) {
    const code = loadLibraryEditorial(process.cwd(), l).example?.code;
    groups[!code ? "absent" : /can be evaluated/i.test(code) ? "placeholder" : "candidate"].push(
      l.slug,
    );
    for (const b of l.alternatives ?? []) {
      directed.add(l.slug + "-vs-" + b);
      pairs.add([l.slug, b].sort().join("-vs-"));
    }
  }
  console.log(
    section,
    rows.length,
    directory.categories.filter((c) => c.section === section).length,
  );
  for (const [group, list] of Object.entries(groups))
    console.log(group, list.length, list.sort().join(", "));
}
const missing = [...pairs].filter((pair) => !directed.has(pair));
console.log(
  "Directed, unique, missing from legacy sitemap",
  directed.size,
  pairs.size,
  missing.length,
);
console.log(missing.sort().join("\n"));
