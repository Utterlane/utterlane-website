import { expect, test } from './fixtures';
import AxeBuilder from '@axe-core/playwright';

const WINDOWS_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const ANDROID_UA =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const MAC_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const LINUX_UA =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const IPHONE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

test('routes every generic download entry to the download page', async ({ page }) => {
  await page.goto('./');
  const getLinks = page.getByRole('link', { name: 'Get Utterlane', exact: true });
  await expect(getLinks).toHaveCount(3);
  for (const link of await getLinks.all()) {
    await expect(link).toHaveAttribute('href', './download/');
  }
  await expect(
    page.getByRole('navigation', { name: 'Footer navigation' }).getByRole('link', { name: 'Download', exact: true }),
  ).toHaveAttribute('href', './download/');
});

test('lists every platform with its status and real destination', async ({ page }) => {
  await page.goto('./download/');
  const cards = page.locator('.platform-card');
  await expect(cards).toHaveCount(4);
  await expect(page.locator('#android')).toContainText('Stable');
  await expect(page.locator('#windows')).toContainText('Public preview');
  await expect(page.locator('#macos')).toContainText('Experimental');
  await expect(page.locator('#linux')).toContainText('Experimental');
  await expect(page.locator('#android').getByRole('link', { name: 'Download APK' }))
    .toHaveAttribute('href', 'https://github.com/Utterlane/Utterlane/releases/latest');
  await expect(page.locator('#windows').getByRole('link', { name: 'Download for Windows' }))
    .toHaveAttribute('href', 'https://github.com/Utterlane/Utterlane-Desktop/releases');
  await expect(page.locator('#macos').getByRole('link', { name: 'Build instructions' }))
    .toHaveAttribute('href', 'https://github.com/Utterlane/Utterlane-Desktop#run-the-native-graphical-workspace');
  await expect(page.locator('#linux').getByRole('link', { name: 'Build instructions' }))
    .toHaveAttribute('href', 'https://github.com/Utterlane/Utterlane-Desktop#run-the-native-graphical-workspace');
  await expect(page.getByText('No iOS build exists', { exact: false })).toBeVisible();
});

for (const [name, userAgent, platform, label] of [
  ['Windows', WINDOWS_UA, 'windows', 'Windows'],
  ['Android', ANDROID_UA, 'android', 'Android'],
  ['macOS', MAC_UA, 'macos', 'macOS'],
  ['Linux', LINUX_UA, 'linux', 'Linux'],
] as const) {
  test.describe(`${name} visitor`, () => {
    test.use({ userAgent });

    test(`recommends ${label} first and keeps every other platform`, async ({ page }) => {
      await page.goto('./download/');
      const first = page.locator('.platform-card').first();
      await expect(first).toHaveAttribute('data-platform', platform);
      await expect(first).toHaveClass(/is-detected/);
      await expect(first.getByText('Suggested for this device')).toBeVisible();
      await expect(page.locator('[data-detection-note]')).toContainText(`This device looks like ${label}`);
      await expect(page.locator('.platform-card')).toHaveCount(4);
      await expect(page.locator('.platform-card.is-detected')).toHaveCount(1);
    });
  });
}

test.describe('iPhone visitor', () => {
  test.use({ userAgent: IPHONE_UA });

  test('explains that no iOS build exists without recommending a wrong package', async ({ page }) => {
    await page.goto('./download/');
    await expect(page.locator('[data-detection-note]')).toContainText('no iOS build');
    await expect(page.locator('.platform-card.is-detected')).toHaveCount(0);
    await expect(page.locator('.platform-card')).toHaveCount(4);
  });
});

test.describe('unidentified device', () => {
  test.use({ userAgent: 'Mozilla/5.0 (compatible; UtterlaneTest/1.0)' });

  test('asks it to choose without guessing', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'platform', { get: () => 'Unidentified' });
      Object.defineProperty(navigator, 'userAgentData', { get: () => ({ platform: 'Unidentified' }) });
    });
    await page.goto('./download/');
    await expect(page.locator('[data-detection-note]')).toContainText('could not identify this device');
    await expect(page.locator('.platform-card.is-detected')).toHaveCount(0);
  });
});

test('keeps all platforms usable without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4175/utterlane-website/download/');
  await expect(page.locator('.platform-card')).toHaveCount(4);
  await expect(page.locator('[data-detection-note]')).toContainText('Detection is only a suggestion');
  await expect(page.locator('#android').getByRole('link', { name: 'Download APK' })).toBeVisible();
  await expect(page.locator('#windows').getByRole('link', { name: 'Download for Windows' })).toBeVisible();
  await context.close();
});

test('has no detected WCAG AA violations', async ({ page }) => {
  await page.goto('./download/');
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(results.violations).toEqual([]);
});
