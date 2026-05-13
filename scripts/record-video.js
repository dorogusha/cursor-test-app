const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

async function run() {
  const projectRoot = path.resolve(__dirname, "..");
  const evidenceDir = path.join(projectRoot, "testing");
  fs.mkdirSync(evidenceDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: evidenceDir, size: { width: 1280, height: 720 } }
  });

  const page = await context.newPage();
  const appUrl = `file:///${path.join(projectRoot, "index.html").replace(/\\/g, "/")}`;
  await page.goto(appUrl, { waitUntil: "load" });
  await page.waitForTimeout(4500);

  await context.close();
  const sourceVideoPath = await page.video().path();
  const outputVideoPath = path.join(evidenceDir, "landing-screen-evidence.webm");

  if (fs.existsSync(outputVideoPath)) {
    fs.unlinkSync(outputVideoPath);
  }
  fs.renameSync(sourceVideoPath, outputVideoPath);

  await browser.close();
  console.log(`Video evidence saved to: ${outputVideoPath}`);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
