import { PREACTHUB_PRODUCTION_URL as base } from "./site-config";

export function badge(slug: string) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw Error("Invalid catalog slug");
  const path = "/badges/" + slug + ".svg";
  const label = "Listed on PreactHub";
  return { path, label, markdown: `[![${label}](${base}${path})](${base}/libraries/${slug}/)` };
}

// Only listing is asserted. No user-supplied label, quality score or tracking.
export const listedSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="148" height="24" role="img" aria-labelledby="title">
<title id="title">Listed on PreactHub</title>
<rect width="148" height="24" fill="#3d3849" rx="5"/>
<path fill="#673ab7" d="M65 0h78q5 0 5 5v14q0 5-5 5H65z"/>
<g font-family="Verdana,sans-serif" font-size="11" text-anchor="middle" fill="white">
<text x="32" y="16">Listed on</text><text x="106" y="16" font-weight="bold">PreactHub</text>
</g></svg>\n`;
