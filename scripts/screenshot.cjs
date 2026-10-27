/**
 * Captures local routes at 1600x1100 and builds side-by-side comparisons
 * with the reference captures.  Usage:
 *   node scripts/screenshot.cjs [route=name ...]
 * Requires playwright-core + @sparticuz/chromium (installed in /tmp/pw for this environment)
 * or any Chromium via CHROME_PATH.
 */
const path = require("path");
const PW = process.env.PW_DIR || "/tmp/pw/node_modules";
const { chromium } = require(path.join(PW, "playwright-core"));
const sparticuz = require(path.join(PW, "@sparticuz/chromium"));
const BASE = process.env.BASE || "http://localhost:5173";
const OUT = process.env.OUT || path.resolve(__dirname, "../docs/screenshots/local");
require("fs").mkdirSync(OUT, { recursive: true });

(async () => {
  const exe = process.env.CHROME_PATH || (await sparticuz.executablePath());
  const browser = await chromium.launch({ executablePath: exe, args: sparticuz.args.filter((a) => !a.includes("single-process")), headless: true });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1100 } });
  const pairs = process.argv.slice(2).map((a) => a.split("="));
  for (const [route, name, actions] of pairs) {
    await page.goto(BASE + route, { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    if (actions) for (const a of actions.split(";")) {
      const [kind, arg] = a.split(":");
      if (kind === "click") await page.click(arg); if (kind === "scroll") await page.evaluate((y) => document.getElementById("main-scroll").scrollTo(0, +y), arg);
      await page.waitForTimeout(400);
    }
    await page.screenshot({ path: path.join(OUT, name + ".png") });
    console.log("shot", route, "->", name);
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
