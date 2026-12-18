import { test, expect } from '@playwright/test';

test.describe('Portfolio smoke & quality checks', () => {
  test('preloader skip button dismisses intro immediately', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-18T00:00:00Z') });
    await page.clock.pauseAt(new Date('2026-12-18T00:00:01Z'));
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) =>
      route.fulfill({ status: 200, contentType: 'text/css', body: '' })
    );
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const skipBtn = page.locator('#loader-skip');
    await skipBtn.click();
    await expect(skipBtn).toBeDisabled();
    await page.clock.resume();
    await expect(page.locator('#page-loader')).toBeHidden({ timeout: 2000 });
    await expect(page.locator('h1')).toContainText('THANH');
  });

  test('preloader auto-dismisses normally and includes noscript/CSS failsafe', async ({ page }) => {
    await page.goto('/');
    const html = await page.content();
    expect(html).toContain('<noscript>');
    expect(html).toContain('loader-failsafe');
    await expect(page.locator('#page-loader')).toBeHidden({ timeout: 4000 });
    await expect(page.locator('#home')).toBeVisible();
  });

  test('loads only two Google Font families (Be Vietnam Pro & JetBrains Mono)', async ({ page }) => {
    await page.goto('/');
    const fontHref = await page.locator('link[href*="fonts.googleapis.com/css2"]').getAttribute('href');
    expect(fontHref).toContain('Be+Vietnam+Pro');
    expect(fontHref).toContain('JetBrains+Mono');
    expect(fontHref).not.toContain('Sora');
    expect(fontHref).not.toContain('Space+Grotesk');
  });

  test('zero runtime errors, WebGL canvas present, and zero horizontal overflow across viewports', async ({
    page
  }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');
    await expect(page.locator('#page-loader')).toBeHidden({ timeout: 4000 });
    await expect(page.locator('#scene canvas')).toBeVisible();

    for (const width of [320, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow, `horizontal overflow at ${width}px`).toBe(false);
    }

    expect(errors).toEqual([]);
  });

  test('gracefully falls back when WebGL context creation fails', async ({ page }) => {
    await page.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') {
          return null;
        }
        return orig.call(this, type, ...args);
      };
    });

    await page.goto('/');
    await expect(page.locator('#page-loader')).toBeHidden({ timeout: 4000 });
    await expect(page.locator('html')).toHaveClass(/no-webgl/);
    await expect(page.locator('.badge-fallback')).toBeVisible();
    await expect(page.locator('#scene-status')).toHaveText('CHẾ ĐỘ ẢNH TĨNH');

    await page.locator('.filters button', { hasText: 'Web' }).click();
    await expect(page.locator('.project')).toHaveCount(2);
    await expect(page.locator('#contact')).toBeVisible();
  });

  test('interactive skills network, project filter & modal, music player, and reduced motion', async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 960 });
    await page.goto('/');
    await expect(page.locator('#page-loader')).toBeHidden({ timeout: 4000 });

    await expect(page.locator('.tech-node')).toHaveCount(14);
    await expect(page.locator('#connections path')).toHaveCount(28);

    await page.locator('.filters button', { hasText: 'Web' }).click();
    await expect(page.locator('.project')).toHaveCount(2);
    await expect(page.locator('.results')).toHaveText('02 DỰ ÁN / WEB');

    await page.locator('.detail-btn').first().click();
    await expect(page.locator('#project-modal')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#project-modal')).toBeHidden();

    await page.locator('#music-fab').click();
    await expect(page.locator('#music-panel')).toBeVisible();
    await page.locator('#music-play').click();
    await expect(page.locator('.music-widget')).toHaveClass(/is-playing/);
    await page.locator('#music-play').click();
    await page.locator('#music-close').click();

    await page.locator('#motion').click();
    await expect(page.locator('#motion')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('html')).toHaveClass(/reduced/);
  });

  test('project dialog contains keyboard focus and restores the trigger on close', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#page-loader')).toBeHidden();
    const trigger = page.locator('.detail-btn').first();
    await trigger.click();
    await expect(page.locator('#modal-close')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('#modal-repo')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#modal-close')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('#project-modal')).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('main content works while the 3D module is unavailable', async ({ page }) => {
    let release;
    const held = new Promise((resolve) => {
      release = resolve;
    });
    await page.route(/\/badge-[^/]+\.js/, async (route) => {
      await held;
      await route.abort();
    });
    try {
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('#page-loader')).toBeHidden();
      await page.locator('.filters button', { hasText: 'Web' }).click();
      await expect(page.locator('.project')).toHaveCount(2);
      await page.locator('.detail-btn').first().click();
      await expect(page.locator('#project-modal')).toBeVisible();
      await expect(page.locator('#scene canvas')).toHaveCount(0);
    } finally {
      release();
    }
  });
});
