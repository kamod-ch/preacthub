import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const dir = "docs/marketing/video/";
const { title, url, description, shots } = JSON.parse(readFileSync(dir + "episode.json", "utf8"));
assert.equal(new URL(url).origin, "https://preacthub.com");
const time = (s) => new Date(s * 1000).toISOString().slice(11, 23).replace(".", ",");
let last = 0;
const srt = shots.map(([start, end, , , line], i) => {
  assert(start === last && end > start);
  assert(line.split("\n").length <= 2 && line.split("\n").every((x) => x.length <= 40));
  assert(line.length / (end - start) <= 18);
  last = end;
  return [i + 1, time(start) + " --> " + time(end), line].join("\n");
});
assert(last >= 35 && last <= 45);
writeFileSync(dir + "captions.srt", srt.join("\n\n") + "\n");
writeFileSync(dir + "description.md", "# " + title + "\n\n" + description + "\n\n" + url + "\n");
const plan = shots.map(
  ([a, b, , shot, line]) => `| ${a}–${b} | ${shot} | ${line.replace("\n", " ")} |`,
);
writeFileSync(
  dir + "script.md",
  [
    "# " + title,
    "",
    "## Voice-over",
    "",
    shots.map((s) => s[4].replace("\n", " ")).join(" "),
    "",
    "## Shot list",
    "",
    "| Seconds | Picture | Voice |",
    "|---|---|---|",
    ...plan,
    "",
  ].join("\n"),
);
