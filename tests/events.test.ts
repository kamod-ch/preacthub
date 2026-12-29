import { expect,it,vi } from "vitest";
import { track, eventAdapter, copyText } from "../src/lib/events";
import { matomoEventsEnabled } from "../src/lib/site-config";
it("only sends one approved, fixed event without page data", () => {
  const send = vi.fn();
  track("install_copy","profile");
  eventAdapter(false,send)("docs_open","profile");
  eventAdapter(true)("docs_open","profile");
  const emit = eventAdapter(true,send);
  emit("docs_open","private" as never);
  emit("unknown" as never,"profile" as never);
  Reflect.apply(emit,undefined,["docs_open","profile","extra"]);
  expect(send).not.toHaveBeenCalled();
  emit("docs_open","profile");
  expect(send).toHaveBeenCalledExactlyOnceWith("https://matomo.kamod.ch/matomo.php?idsite=10&rec=1&e_c=PreactHub&e_a=docs_open&e_n=profile");
  expect(()=>eventAdapter(true,()=>{throw Error()})("docs_open","profile")).not.toThrow();
  const env = {PREACTPRESS_INCLUDE_MATOMO:"true",PREACTHUB_EVENTS:"matomo",PREACTHUB_EVENT_APPROVAL:"true"};
  expect(matomoEventsEnabled({})).toBe(false);
  expect(matomoEventsEnabled(env)).toBe(true);
  for (const mode of ["off","false","plausible"]) expect(matomoEventsEnabled({...env,PREACTHUB_ANALYTICS:mode})).toBe(false);
});
it("counts successful writes only", async () => {
  const success = vi.fn();
  const writeText = vi.fn().mockRejectedValueOnce(Error()).mockResolvedValue(undefined);
  vi.stubGlobal("navigator",{clipboard:{writeText}});
  try {
    expect(await copyText("a",success)).toBe(false);
    expect(await copyText("a",success)).toBe(true);
    expect(success).toHaveBeenCalledTimes(1);
    expect(await copyText("a",()=>{throw Error()})).toBe(true);
  } finally { vi.unstubAllGlobals(); }
});
