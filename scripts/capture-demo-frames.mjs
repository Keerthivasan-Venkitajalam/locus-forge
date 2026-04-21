import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const OUT_DIR = '/Users/keerthivasan/Downloads/LOCUS FORGE/DEMO/demo-video-build/generated_frames';
const BASE_URL = process.env.DEMO_BASE_URL || 'http://localhost:3000';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function shot(page, name) {
  const filePath = path.join(OUT_DIR, name);
  await page.screenshot({ path: filePath, fullPage: false });
  console.log(`saved ${filePath}`);
}

async function run() {
  await fs.mkdir(OUT_DIR, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

  await page.goto(`${BASE_URL}/console`, { waitUntil: 'networkidle' });
  await sleep(1500);
  await shot(page, 'shot_01_console_ready.png');

  const input = page.locator('input[placeholder*="Describe what you want to build"]');
  await input.fill('clone https://crewai.com and deploy with Build with Locus');
  await sleep(600);
  await shot(page, 'shot_02_prompt_entered.png');

  await page.getByRole('button', { name: /Deploy/i }).click();
  await sleep(2500);
  await shot(page, 'shot_03_after_deploy.png');

  await page.goto(`${BASE_URL}/payments`, { waitUntil: 'networkidle' });
  await sleep(1200);
  await shot(page, 'shot_04_payments.png');

  await page.goto(`${BASE_URL}/deployments`, { waitUntil: 'networkidle' });
  await sleep(1200);
  await shot(page, 'shot_05_deployments.png');

  await browser.close();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
