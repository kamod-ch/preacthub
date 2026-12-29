import Checker from "../../.preactpress/theme/lab/Checker";
import { catalogIndex } from "./checker-node";
import { loadLibraryDirectory } from "./library-node";
import { readFileSync } from "node:fs";
import { h } from "preact";
import { renderToString } from "preact-render-to-string";
import Dialogs from "../../.preactpress/theme/lab/Dialogs";
import Carts from "../../.preactpress/theme/lab/Carts";
import type { LabData } from "../../.preactpress/theme/lab/Island";
import { canonicalRoute } from "./seo";

export function labData(route: string): LabData | undefined {
  const key = canonicalRoute(route);
  if (key === "/tools/preact-compatibility-checker") {
    const index = catalogIndex(loadLibraryDirectory(process.cwd()).libraries);
    return { kind: "checker", index, html: renderToString(h(Checker, { index })), examples: [] };
  }
  const dialogs = key === "/guides/preact-dialog";
  if (!dialogs && key !== "/compare/nanostores-preact-vs-preact-signals") return;
  return {
    kind: dialogs ? "dialogs" : "carts",
    html: renderToString(h(dialogs ? Dialogs : Carts, {})),
    examples: (dialogs ? ["Native", "Kamod", "Radix"] : ["Carts"]).map((name) => ({
      name: name + ".tsx",
      source: readFileSync(".preactpress/theme/lab/" + name + ".tsx", "utf8").trim(),
    })),
  };
}
