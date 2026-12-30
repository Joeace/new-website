import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { createServer } from "vite";
// A fresh server per run: hot reload would hand the test a second copy of the store.
const server = await createServer({ root: new URL("../..", import.meta.url).pathname, server: { port: 0, hmr: false, watch: null }, logLevel: "error" });
await server.listen();
const url = server.resolvedUrls.local[0];
let browser, failures = 0;
export async function open(opts = {}) {
  browser = await chromium.launch({ args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
  const page = await (await browser.newContext({ viewport: { width: 1840, height: 1000 }, acceptDownloads: true, ...opts })).newPage();
  const fail = (m) => { failures++; console.log("FAIL", m); }, ok = (m) => console.log("ok  ", m);
  page.on("pageerror", (e) => fail("page error: " + e.message));
  page.on("console", (m) => { if (m.type() === "error") fail("console: " + m.text()); });
  await page.goto(url); await page.click(".transport .play"); await page.waitForSelector(".transport .play.on", { timeout: 30000 });
  await page.waitForFunction(() => !document.querySelector(".readout").textContent.includes("Tuning"));
  return { page, fail, ok };
}
export async function done() { await browser.close(); await server.close(); console.log(failures ? `${failures} failure(s)` : "all passed"); process.exit(failures ? 1 : 0); }
