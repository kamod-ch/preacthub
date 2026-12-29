// Optional local QA. Run after build with Playwright and its Firefox binary installed.
import { firefox } from "playwright";
import assert from "node:assert/strict";
import { resolve, sep } from "node:path";
import { existsSync } from "node:fs";

const browser = await firefox.launch();
const base = "https://preacthub.test";
const dist = resolve("dist");
const errors = [],
  traffic = [],
  logs = [];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function open(path, width = 1280, colorScheme = "light", javaScriptEnabled = true) {
  const page = await browser.newPage({
    viewport: { width, height: 840 },
    colorScheme,
    javaScriptEnabled,
  });
  page.setDefaultTimeout(4500);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => logs.push(e.text()));
  page.on("request", (req) => traffic.push(req.url() + " " + (req.postData() ?? "")));
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== base) return route.abort();
    const file = resolve(
      dist,
      "." + url.pathname + (url.pathname.endsWith("/") ? "index.html" : ""),
    );
    if (!file.startsWith(dist + sep) || !existsSync(file))
      return route.fulfill({ status: 404, body: "Missing" });
    await route.fulfill({ path: file });
  });
  await page.goto(base + path);
  if (javaScriptEnabled) await page.waitForSelector("html[data-preactpress-app-ready]");
  await wait(400);
  const widthDelta = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  console.log(path, width, colorScheme, "overflow", widthDelta);
  assert.equal(widthDelta, 0);
  if (process.env.SHOTS)
    await page.screenshot({
      path: process.env.SHOTS + "/" + path.split("/")[1] + "-" + width + "-" + colorScheme + ".png",
    });
  return page;
}
const button = (page, name) => page.getByRole("button", { name, exact: true });
try {
  console.log("Firefox", browser.version());
  const p = await open("/guides/preact-dialog/");
  for (const name of ["native", "Kamod", "Radix"]) {
    const trigger = button(p, "Open " + name + " dialog");
    for (const key of ["Escape", "Cancel"]) {
      await trigger.focus();
      await p.keyboard.press("Enter");
      const dialog = p.getByRole("dialog");
      await dialog.waitFor();
      await wait(180);
      const focus = await dialog.evaluate((el) => [
        el.contains(document.activeElement),
        document.activeElement.tagName,
      ]);
      console.log(name, key, "opened, focus inside and tag", focus);
      assert(focus[0]);
      assert.equal(focus[1], name === "Kamod" ? "DIV" : "BUTTON");
      if (key === "Escape") await p.keyboard.press("Escape");
      else {
        for (
          let i = 0;
          i < 4 &&
          !(await button(dialog, "Cancel").evaluate((el) => el === document.activeElement));
          i++
        )
          await p.keyboard.press("Tab");
        assert(await button(dialog, "Cancel").evaluate((el) => el === document.activeElement));
        await p.keyboard.press("Enter");
      }
      await dialog.waitFor({ state: "hidden" });
      await wait(180);
      assert(await trigger.evaluate((el) => el === document.activeElement), name + " focus return");
    }
  }
  const ui = await open("/libraries/ui/");
  const cards = () =>
    ui.locator(".ph-directory-grid a").evaluateAll((nodes) => nodes.map((x) => x.href));
  const orig = await cards();
  await ui.locator(".ph-compat-pills button").nth(1).press("Enter");
  const filtered = await cards();
  await button(ui, "Next").click();
  assert(ui.url().includes("page=2") && ui.url().includes("native"));
  assert.notDeepEqual(await cards(), filtered);
  await ui.goBack();
  await wait(150);
  assert.deepEqual(await cards(), filtered);
  await button(ui, "Reset all filters").click();
  assert.deepEqual(await cards(), orig);
  for (const color of ["light", "dark"]) {
    const mobile = await open("/libraries/ui/", 375, color);
    assert(await mobile.locator(".ph-task-grid").isVisible());
    assert(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  const profile = await open("/libraries/kamod-ui/");
  await profile.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async () => {
          throw Error("denied");
        },
      },
    }),
  );
  await button(profile, "Copy README badge").click();
  await profile.getByText(/Clipboard unavailable/).waitFor();
  await profile.evaluate(() => {
    navigator.clipboard.writeText = async (text) => {
      window.copied = text;
    };
  });
  await button(profile, "Copy README badge").click();
  assert((await profile.evaluate(() => window.copied)).includes("/badges/kamod-ui.svg"));
  const carts = await open("/compare/nanostores-preact-vs-preact-signals/");
  for (const kind of ["nano", "signals"]) {
    const c = carts.locator('[data-cart="' + kind + '"]');
    for (const [action, count] of [
      ["Add Notebook", 1],
      ["Add Pencil", 2],
      ["Remove Notebook", 1],
      ["Reset", 0],
    ]) {
      await button(c, action).click();
      assert.equal(await c.locator("output").textContent(), "Items in cart: " + count);
      assert.equal(
        await carts.locator('[data-cart]:not([data-cart="' + kind + '"]) output').textContent(),
        "Items in cart: 0",
      );
    }
  }
  const path = "/tools/preact-compatibility-checker/";
  const tool = await open(path, 375, "dark");
  const input = tool.locator("#ph-json"),
    submit = button(tool, "Check packages");
  await input.fill("{");
  await submit.click();
  await tool.locator(".ph-checker [role=alert]").waitFor();
  const secret = "@synthetic/private-sentinel";
  const payload = JSON.stringify({
    dependencies: { [secret]: "workspace:*", "@preact/signals": "2.12.0" },
  });
  await wait(500);
  const before = traffic.length;
  await tool
    .locator("input[type=file]")
    .setInputFiles({
      name: "package.json",
      mimeType: "application/json",
      buffer: Buffer.from(payload),
    });
  await tool.waitForFunction(() => document.querySelector("textarea").value.length > 5);
  await submit.click();
  await tool.getByText(secret, { exact: true }).waitFor();
  await tool.waitForFunction(() => document.activeElement?.getAttribute("aria-live") === "polite");
  const stored = () =>
    tool.evaluate(() =>
      JSON.stringify([
        location.href,
        localStorage,
        sessionStorage,
        document.cookie,
        [...document.links].map((l) => l.href),
      ]),
    );
  assert(!(await stored()).includes(secret));
  await wait(600);
  assert(await tool.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await button(tool, "Reset").click();
  assert.equal(await input.inputValue(), "");
  assert.equal(await tool.locator("input[type=file]").inputValue(), "");
  assert(!(await tool.content()).includes(secret));
  assert(!(await stored()).includes(secret));
  assert(![...traffic, ...logs, ...errors].some((s) => s.includes(secret)));
  console.log("requests during check", traffic.length - before);

  assert.equal(traffic.length, before);
  await button(tool, "Load example").click();
  await submit.click();
  const match = tool.getByRole("link", { name: "preact-signals", exact: true }).first();
  await match.waitFor();
  await match.click();
  await tool.waitForURL(base + "/libraries/preact-signals/");
  const plain = await open(path, 375, "light", false);
  assert((await plain.locator("#demo").innerText()).includes("Enable JavaScript to use"));
  assert(await plain.locator("h1").isVisible());
  assert(!(await plain.locator(".ph-checker").isVisible()));
  assert.equal(errors.length, 0);
  console.log("Browser checks passed");
} finally {
  if (errors.length) console.error("Browser exceptions", errors.length);
  await Promise.all(browser.contexts().map((c) => c.close()));
  await browser.close();
}
