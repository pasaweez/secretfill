// Makes the pictures and the clip of the README again. Needs ffmpeg.
// python3 build.py && npm install --no-save playwright && node docs/showcase/record.mjs
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";

const HERE = import.meta.dirname, PAGE = "file://" + join(HERE, "../../dist/index.html"), FRAME = 40; // ms
const ENV = "# App\nPORT=3000\nJWT_SECRET=\n\n# Database\nMONGO_USER=app\nMONGO_PASSWORD=change-me\n";
const frames = mkdtempSync(join(tmpdir(), "secretfill-clip-"));
const browser = await chromium.launch();

async function stills(colorScheme) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 760 }, deviceScaleFactor: 2, colorScheme });
  await page.goto(PAGE);
  await page.click("#sample"); await page.waitForTimeout(4500);
  await page.screenshot({ path: join(HERE, `env-${colorScheme}.png`) });
  await page.click("#go-one"); await page.waitForTimeout(4500);
  await page.screenshot({ path: join(HERE, `values-${colorScheme}.png`) });
  await page.close();
}

// The page's clock stands still between pictures, so a slow computer makes the same clip.
async function clip() {
  const page = await browser.newPage({ viewport: { width: 390, height: 700 }, deviceScaleFactor: 2, colorScheme: "light" });
  await page.clock.install({ time: new Date("2026-12-25T09:00:00") });
  await page.goto(PAGE);
  await page.evaluate(() => document.fonts.ready);
  await page.clock.pauseAt(new Date("2026-12-25T09:01:00"));
  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => {};
    const dot = document.createElement("div"); // a recording has no finger
    dot.id = "finger";
    dot.style.cssText = "position:fixed;width:36px;height:36px;margin:-18px;border-radius:50%;background:rgba(40,40,40,.35);box-shadow:0 0 0 2px rgba(255,255,255,.8);display:none;pointer-events:none;z-index:9";
    document.body.append(dot);
  });
  let n = 0;
  const run = async (ms) => {
    for (let t = 0; t < ms; t += FRAME) {
      await page.clock.runFor(FRAME);
      // The fake clock does not move element.animate(), so move it by hand.
      await page.evaluate((step) => {
        for (const a of document.getAnimations()) { a.pause(); const at = a.currentTime + step; if (at >= a.effect.getComputedTiming().endTime) a.finish(); else a.currentTime = at; }
      }, FRAME);
      await page.screenshot({ path: join(frames, String(n++).padStart(4, "0") + ".png") });
    }
  };
  const tap = async (selector, act = (e) => e.click()) => {
    const target = page.locator(selector).first(), box = await target.boundingBox();
    const finger = (display) => page.evaluate(([x, y, d]) => { Object.assign(document.getElementById("finger").style, { left: x + "px", top: y + "px", display: d }); }, [box.x + box.width / 2, box.y + Math.min(box.height / 2, 150), display]);
    await finger("block"); await run(240);
    await target.evaluate(act, ENV); await run(120); await finger("none");
  };
  await run(1000);
  await tap("#src", (e, text) => { const d = new DataTransfer(); d.setData("text", text); e.dispatchEvent(new ClipboardEvent("paste", { clipboardData: d, bubbles: true, cancelable: true })); });
  await run(3400);
  await tap("#copy"); await run(1700);
  await tap("#go-one"); await run(1000);
  await tap("#roll"); await run(2900);
  await tap("[aria-label='Copy Password'] >> nth=1"); await run(2000);
  await page.close();
}

try {
  await Promise.all([stills("light"), stills("dark"), clip()]);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", String(1000 / FRAME), "-i", join(frames, "%04d.png"), "-vf",
    "scale=390:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle", join(HERE, "phone.gif")], { stdio: "inherit" });
} finally {
  await browser.close();
  rmSync(frames, { recursive: true });
}
for (const f of readdirSync(HERE)) console.log(f, statSync(join(HERE, f)).size);
