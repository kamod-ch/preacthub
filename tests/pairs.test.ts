import { expect,it } from "vitest";
import { comparisonPaths } from "../src/lib/library-node";
import { compareUrl, parseCompareSlug } from "../src/lib/libraries";
import { canonicalRoute, filterSitemapRoutes } from "../src/lib/seo";

it.each([[true,false],[false,true],[true,true]])("preserves directed links and emits one target %s %s",(ab,ba)=>{
  const a="a-one", b="z-two";
  const paths = comparisonPaths([{slug:a, alternatives:[a,"unknown",...(ab?[b]:[])]},
    {slug:b,alternatives:ba?[a]:[]}]).map(p=>"/compare/"+p.params.pair);
  expect(filterSitemapRoutes(paths)).toEqual(["/compare/a-one-vs-z-two"]);
  expect(paths).toHaveLength(ba?2:1);
  expect(paths.map(canonicalRoute).every(url=>url===compareUrl(b,a))).toBe(true);
  expect(parseCompareSlug("a-one-vs-z-two")).toEqual([a,b]);
});

it("canonicalizes historical trailing-slash paths without self-comparisons",()=>{
  expect(canonicalRoute("/compare/ufbr-vs-preact-router/")).toBe("/compare/preact-router-vs-ufbr");
  expect(parseCompareSlug("a-vs-a")).toBeUndefined();
  expect(parseCompareSlug("x-vs-y-vs-z")).toBeUndefined();
});
