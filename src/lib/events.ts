const pages = {
  install_copy: ["profile", "footer"],
  docs_open: ["profile", "footer"],
  demo_start: ["native", "kamod", "radix", "signals", "nano"],
  checker_complete: ["checker"],
  badge_copy: ["profile"],
  feed_open: ["footer", "archive", "comparison"],
} as const;
type Action = keyof typeof pages;
type Page<A extends Action> = (typeof pages)[A][number];
type Send = (url: string) => void | Promise<unknown>;

export function eventAdapter(enabled: boolean, send?: Send) {
  return function track<A extends Action>(action: A, page: Page<A>) {
    if (
      !enabled ||
      !send ||
      arguments.length !== 2 ||
      !Object.hasOwn(pages, action) ||
      !(pages[action] as readonly string[]).includes(page)
    )
      return;
    const query = new URLSearchParams({
      idsite: "10",
      rec: "1",
      e_c: "PreactHub",
      e_a: action,
      e_n: page,
    });
    try {
      void Promise.resolve(send("https://matomo.kamod.ch/matomo.php?" + query)).catch(() => {});
    } catch {
      /* Telemetry must never interrupt an action. */
    }
  };
}

export function track<A extends Action>(action: A, page: Page<A>) {
  if (arguments.length !== 2 || typeof window === "undefined") return;
  try {
    if (
      navigator.doNotTrack === "1" ||
      ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl)
    )
      return;
    const enabled = !!document.querySelector('meta[name="ph-events"][content="matomo"]');
    eventAdapter(enabled, (url) =>
      fetch(url, {
        credentials: "omit",
        referrerPolicy: "no-referrer",
        mode: "no-cors",
        cache: "no-store",
        keepalive: true,
        redirect: "error",
      }),
    )(action, page);
  } catch {
    /* Fail closed. */
  }
}

export async function copyText(value: string, success?: () => void) {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    return false;
  }
  try {
    success?.();
  } catch {
    /* Clipboard already succeeded. */
  }
  return true;
}
