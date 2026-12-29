import { expect,it } from "vitest";
import { checkPackages,byteLimit } from "../src/lib/checker";
import { catalogIndex } from "../src/lib/checker-node";
import { loadLibraryDirectory } from "../src/lib/library-node";
const rows=loadLibraryDirectory(".").libraries;
const index=catalogIndex(rows);
const name="@preact/signals";
const run=(spec:unknown)=>checkPackages(JSON.stringify({dependencies:{[name]:spec}}),index);
it("builds a minimal deterministic public index",()=>{
  expect(catalogIndex([...rows].reverse())).toEqual(index);
  expect(index.find(x=>x.name===name)?.slug).toBe("preact-signals");
  expect(index.every(x=>!Object.hasOwn(x,"notes") && !Object.hasOwn(x,"file"))).toBe(true);
});
it("limits bytes, names, shapes and values",()=>{
  expect(checkPackages("{}",index)).toEqual([]);
  for(const s of ["","{","null","1","[]",'{"dependencies":[]}','{"peerDependencies":null}',
    JSON.stringify({x:"ä".repeat(byteLimit/2)})]) expect(()=>checkPackages(s,index)).toThrow();
  for(const value of [null,1,true,[],{}," "]) expect(()=>run(value)).toThrow();
  const names=Object.fromEntries(Array.from({length:500},(_,i)=>["pkg"+i,"1"]));
  expect(checkPackages(JSON.stringify({dependencies:names,peerDependencies:names}),index)).toHaveLength(500);
  expect(()=>checkPackages(JSON.stringify({dependencies:names,optionalDependencies:{extra:"1"}}),index)).toThrow();
});
it("separates name matches, conflicting specs and unknowns",()=>{
  const out=checkPackages(JSON.stringify({dependencies:{[name]:"2.12.0"},devDependencies:{"@PREACT/signals":"^2"},
    optionalDependencies:{[name]:"^2"},peerDependencies:{"@test/unknown":"1.0.0"},scripts:{postinstall:"ignored"}}),index);
  expect(out.map(x=>x.group)).toEqual(["Review","Unknown"]);
  expect(out[0].specs).toEqual(["2.12.0","^2"]);
  expect(run("2.12.0")[0].group).toBe("Name match");
  expect(checkPackages(JSON.stringify({dependencies:{[name]:"2.12.0"}}),[...index,...index])[0].group).toBe("Review");
  for(const value of ["^1","1.x","workspace:*","npm:other@1","file:./lib","git+ssh://example","latest","*"])
    expect(run(value)[0].group).toBe("Review");
});
