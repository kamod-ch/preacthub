import { expect,it } from "vitest";
import { loadLibraryDirectory } from "../src/lib/library-node";
import { loadLibraryEditorial } from "../src/lib/library-editorial";
import { labData } from "../src/lib/lab-node";
import { change,empty } from "../.preactpress/theme/lab/Carts";
import { badge,listedSvg } from "../src/lib/badges";
import { publishedIssues, rss, type Issue } from "../src/lib/notes-node";
import { categorySeoTitle, getCategory } from "../src/lib/categories";

it("renders independent cart requests only on the intended pair",()=>{
  const path="/compare/nanostores-preact-vs-preact-signals";
  const html=labData(path)!.html;
  expect(html.match(/Items in cart: 0/g)).toHaveLength(2);
  expect(change(change(empty(),1,1),1,-1)).toEqual([0,0]);
  expect(change(empty(),0,-1)).toEqual([0,0]);
  expect(labData(path)!.html).toEqual(html);
  expect(labData("/compare/preact-router-vs-ufbr")).toBeUndefined();
  expect(labData("/")).toBeUndefined();
});
it("uses the compiled dialog source for the profile and the guide",()=>{
  const data=labData("/guides/preact-dialog")!;
  const kamod=loadLibraryDirectory(".").bySlug.get("kamod-ui")!;
  expect(kamod.packageName).toBe("@kamod-ch/ui");
  expect(loadLibraryEditorial(".",kamod).example?.code).toEqual(data.examples[1].source);
  expect(data.html).toContain("Open Kamod dialog");
  expect(data.html).toContain("Open native dialog");
  expect(categorySeoTitle(getCategory("ui")!)).toContain("Preact UI component libraries");
});
it("uses fixed listing artwork and canonical profiles only",()=>{
  expect(listedSvg).toContain("<title id=\"title\">Listed on PreactHub</title>");
  expect(listedSvg).not.toMatch(/tested|verified|script/i);
  for(const s of ["","..","foo/bar","a&b","<svg>","a%2fb"]) expect(()=>badge(s)).toThrow();
  expect(badge("kamod-ui").markdown).toBe("[![Listed on PreactHub](https://preacthub.com/badges/kamod-ui.svg)](https://preacthub.com/libraries/kamod-ui/)");
});
it("escapes RSS, preserves dates and excludes drafts",()=>{
  const base="https://preacthub.com";
  const issue:Issue={id:"99",title:"A & B",published:"2026-12-01",preview:"<test>",items:[{text:"demo",path:"/notes/"}],limit:"test"};
  const draft={...issue,title:"unreleased",id:"98",published:null};
  const xml=rss(base,[issue,draft]);
  expect(xml).toBe(rss(base,[issue]));
  expect(xml).toContain("A &amp; B");
  expect(xml).toContain("&lt;test&gt;");
  expect(xml).toContain("preacthub-notes-99");
  expect(xml).toContain("Tue, 01 Dec 2026 00:00:00 GMT");
  expect(xml).toContain("https://preacthub.com/notes/#issue-99");
  expect(rss(base,[draft])).not.toContain("<item>");
  expect(()=>publishedIssues([issue,issue])).toThrow();
});
