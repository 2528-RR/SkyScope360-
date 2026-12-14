import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';
import { getMoonPosition } from '../../src/astro/moon';
import { horizontalToVector } from '../../src/astro/coords';
import { localDateTimeToUtc } from '../../src/ui/timeZone';
import { CITY_PRESETS } from '../../src/ui/locationPresets';

const rendersDirectory = path.resolve('docs/render-comparisons');

async function stubWeather(page: Page): Promise<void> {
  await page.route('https://api.open-meteo.com/**', async (route) => {
    const now = Date.now();
    const times = Array.from({ length: 96 }, (_, index) => Math.floor(now / 3_600_000) * 3600 + (index - 24) * 3600);
    await route.fulfill({ json: {
      timezone: 'Asia/Kolkata', hourly: {
        time: times, cloud_cover: times.map(() => 15), cloud_cover_low: times.map(() => 5), cloud_cover_mid: times.map(() => 8), cloud_cover_high: times.map(() => 9),
        visibility: times.map(() => 20_000), relative_humidity_2m: times.map(() => 45), temperature_2m: times.map(() => 20),
      },
    } });
  });
}

test('built sky renders, the Moon can be selected, and browser console stays clean', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await stubWeather(page);
  await page.addInitScript(() => performance.mark('sky-page-start'));

  const observer = CITY_PRESETS.find((city) => city.id === 'hyderabad')!;
  let instant: Date | null = null;
  let target: { x: number; y: number } | null = null;
  for (let day = 14; day <= 28 && !instant; day += 1) {
    for (let hour = 19; hour <= 23; hour += 1) {
      const date = localDateTimeToUtc(`2026-12-${day}T${String(hour).padStart(2, '0')}:00`, observer.timeZone);
      const moon = getMoonPosition(date, observer.observer);
      const direction = horizontalToVector({ altitudeDeg: moon.apparentAltitudeDeg, azimuthDeg: moon.azimuthDeg });
      const forward = direction.y * 0.5 + direction.z * Math.sqrt(3) / 2;
      if (moon.apparentAltitudeDeg <= 8 || forward <= 0.3) continue;
      const right = -direction.x;
      const up = direction.y * Math.sqrt(3) / 2 - direction.z * 0.5;
      const ndcX = right / (forward * Math.tan(70 * Math.PI / 360) * (1365 / 768));
      const ndcY = up / (forward * Math.tan(70 * Math.PI / 360));
      if (Math.abs(ndcX) < 0.8 && Math.abs(ndcY) < 0.8) {
        instant = date;
        target = { x: (ndcX + 1) * 1365 / 2, y: (1 - ndcY) * 768 / 2 };
        break;
      }
    }
  }
  expect(instant, 'a Moon sample should fit into the facing-south viewport').not.toBeNull();
  await page.goto(`/?city=hyderabad&utc=${encodeURIComponent(instant!.toISOString())}&facing=180`);
  await expect(page).toHaveTitle('SkyScope 360');
  await expect(page.locator('[data-testid="sky-canvas"]')).toBeVisible();
  await expect(page.locator('.sky-status')).toContainText('catalogue stars', { timeout: 15_000 });
  const firstSkyMs = await page.evaluate(() => performance.now());
  console.log(`First star field: ${firstSkyMs.toFixed(0)} ms on local preview (not a 4G measurement)`);
  const canvas = page.locator('[data-testid="sky-canvas"]');
  const screenshot = await canvas.screenshot();
  const { data, info } = await sharp(screenshot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const colours = new Set<string>();
  for (let index = 0; index < data.length; index += info.channels * 12) {
    colours.add(`${data[index]},${data[index + 1]},${data[index + 2]}`);
    if (colours.size > 20) break;
  }
  expect(colours.size, 'sky canvas screenshot should contain visible rendered detail').toBeGreaterThan(5);
  await canvas.click({ position: target! });
  await expect(page.getByRole('region', { name: 'Selected sky object details' })).toContainText('Moon', { timeout: 5_000 });
  expect(errors).toEqual([]);
  await page.close();
});

test('captures five requested facing-south city sky renders at 21:00 local', async ({ page }) => {
  await mkdir(rendersDirectory, { recursive: true });
  await stubWeather(page);
  for (const city of CITY_PRESETS) {
    const instant = localDateTimeToUtc('2026-12-14T21:00', city.timeZone);
    await page.goto(`/?city=${encodeURIComponent(city.id)}&utc=${encodeURIComponent(instant.toISOString())}&facing=180`);
    const canvas = page.locator('[data-testid="sky-canvas"]');
    await expect(canvas).toBeVisible();
    await expect(page.locator('.sky-status')).toContainText('catalogue stars', { timeout: 15_000 });
    await page.waitForTimeout(250);
    await canvas.screenshot({ path: path.join(rendersDirectory, `${city.id}-2026-12-14-2100-local.png`) });
  }
  await page.close();
});

test('mobile layout keeps controls reachable and gives interactive controls names', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await stubWeather(page);
  await page.route('https://tile.openstreetmap.org/**', (route) => route.fulfill({ status: 200, contentType: 'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=', 'base64') }));
  const city = CITY_PRESETS.find((preset) => preset.id === 'hyderabad')!;
  const instant = localDateTimeToUtc('2026-12-14T21:00', city.timeZone);
  await page.goto(`http://127.0.0.1:4174/?city=hyderabad&utc=${encodeURIComponent(instant.toISOString())}`);
  await expect(page.locator('.sky-status')).toContainText('catalogue stars', { timeout: 15_000 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await expect(page.getByRole('button', { name: 'Conditions', exact: true })).toBeVisible();
  const unnamedButtons = await page.locator('button').evaluateAll((buttons) => buttons.filter((button) => !button.getAttribute('aria-label') && !button.textContent?.trim()).length);
  expect(unnamedButtons).toBe(0);
  const shortTargets = await page.locator('button:visible').evaluateAll((buttons) => buttons.filter((button) => button.getBoundingClientRect().height < 44).map((button) => button.textContent?.trim() || button.getAttribute('aria-label')));
  expect(shortTargets, 'visible mobile buttons should meet the 44-pixel touch target').toEqual([]);

  await page.getByRole('button', { name: 'Conditions' }).tap();
  await expect(page.getByRole('region', { name: 'Observing conditions' })).toBeVisible();
  await page.getByRole('button', { name: 'About' }).click();
  await expect(page.getByRole('dialog', { name: 'About SkyScope 360' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Data and licences' })).toBeVisible();
  await page.getByRole('button', { name: 'Close About' }).tap();
  await page.setViewportSize({ width: 780, height: 360 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(780);
  await expect(page.getByRole('button', { name: 'Conditions', exact: true })).toBeVisible();
  await context.close();
});
