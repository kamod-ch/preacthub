/** @jsxImportSource preact */
import { useEffect, useRef, useState } from "preact/hooks";
import { Button } from "@kamod-ch/ui";
import { byteLimit, checkPackages, type IndexEntry } from "../../../src/lib/checker";
import { compareUrl, libraryUrl } from "../../../src/lib/libraries";
import { track } from "../../../src/lib/events";

// PreactPress prefetches every visible anchor. Resolve profile navigation only
// on activation so a list of matches cannot be inferred from automatic GETs.
function CatalogLink({ path, label }: { path: string; label: string }) {
  return (
    <button
      type="button"
      class="ph-catalog-link"
      role="link"
      onClick={() => window.location.assign(path + "/")}
    >
      {label}
    </button>
  );
}

const example = JSON.stringify(
  {
    dependencies: {
      "@preact/signals": "2.12.0",
      "@nanostores/preact": "^1.1.1",
      "demo-unknown": "workspace:*",
    },
  },
  null,
  2,
);
export default function Checker({ index }: { index: IndexEntry[] }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [results, setResults] = useState<ReturnType<typeof checkPackages>>();
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const output = useRef<HTMLDivElement>(null);
  const generation = useRef(0);
  function replace(value: string) {
    generation.current++;
    setBusy(false);
    setResults(undefined);
    setError("");
    setText(value);
    if (file.current) file.current.value = "";
  }
  useEffect(() => {
    const clear = () => {
      if (input.current) input.current.value = "";
      replace("");
    };
    window.addEventListener("pagehide", clear);
    return () => {
      generation.current++;
      window.removeEventListener("pagehide", clear);
    };
  }, []);
  useEffect(() => {
    if (error || results) output.current?.focus();
  }, [results, error]);
  async function open(local?: File) {
    if (!local) return;
    replace("");
    if (local.size > byteLimit) {
      setError("Use a file no larger than 256 KiB.");
      return;
    }
    const token = generation.current;
    setBusy(true);
    try {
      const value = await local.text();
      if (token === generation.current) replace(value);
    } catch {
      if (token === generation.current) {
        setError("Could not read this file.");
        setBusy(false);
      }
    }
  }
  function run() {
    try {
      const rows = checkPackages(text, index);
      setResults(rows);
      setError("");
      if (rows.length) track("checker_complete", "checker");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Check the JSON format.");
      output.current?.focus();
    }
  }
  return (
    <section class="ph-checker">
      <label htmlFor="ph-json">Your package.json</label>
      <textarea
        id="ph-json"
        ref={input}
        value={text}
        onInput={(e) => replace(e.currentTarget.value)}
        spellcheck={false}
        autoComplete="off"
        autoCapitalize="off"
        rows={9}
        placeholder='{"dependencies": {}}'
      />
      <label>
        Open local file{" "}
        <input
          type="file"
          ref={file}
          accept=".json,application/json"
          onChange={(e) => void open(e.currentTarget.files?.[0])}
        />
      </label>
      <div class="ph-actions">
        <Button disabled={busy} onClick={run}>
          {busy ? "Reading…" : "Check packages"}
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            replace(example);
            input.current?.focus();
          }}
        >
          Load example
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            replace("");
            input.current?.focus();
          }}
        >
          Reset
        </Button>
      </div>
      <div ref={output} tabIndex={-1} aria-live="polite">
        {error && <p role="alert">{error}</p>}
        {results && (
          <>
            <h2>{results.length ? "Catalog results" : "No dependencies found"}</h2>
            <p>
              Names only. Catalog status and tested Preact versions do not certify your installed
              version. Unknown does not mean incompatible.
            </p>
            {["Name match", "Review", "Unknown"].map((group) => {
              const rows = results.filter((r) => r.group === group);
              if (!rows.length) return null;
              return (
                <section key={group}>
                  <h3>
                    {group} ({rows.length})
                  </h3>
                  {rows.map((r) => (
                    <article key={r.name}>
                      <strong>{r.name}</strong> · <code>{r.specs.join(" / ")}</code>
                      {r.reasons.length > 0 && <p>{r.reasons.join(" ")}</p>}
                      {r.hits.map((hit) => (
                        <div key={hit.slug}>
                          <CatalogLink path={libraryUrl(hit.slug)} label={hit.slug} /> · Catalog:{" "}
                          {hit.status} · Tested Preact:{" "}
                          {hit.tested.join(", ") || "no versions recorded"} ·{" "}
                          {hit.evidence ? (
                            <a href={hit.evidence} rel="noreferrer">
                              Evidence
                            </a>
                          ) : (
                            "No source recorded"
                          )}
                          {hit.alternatives.map((alt) => (
                            <div key={alt}>
                              Alternative: <CatalogLink path={libraryUrl(alt)} label={alt} /> ·{" "}
                              <CatalogLink path={compareUrl(hit.slug, alt)} label="Compare" />
                            </div>
                          ))}
                        </div>
                      ))}
                    </article>
                  ))}
                </section>
              );
            })}
          </>
        )}
      </div>
      <p>
        <a href="/submit/">Suggest a missing library</a> ·{" "}
        <a href="/guides/preact-dialog/">Try a migration example</a>
      </p>
    </section>
  );
}
