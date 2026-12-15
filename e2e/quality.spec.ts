import AxeBuilder from '@axe-core/playwright';

import { expect, test } from './content-fixture';

// Lab measurements, not field data: layout stability while scrolling the whole reading,
// WCAG A/AA rules from axe and the 24px minimum target for standalone controls.
for (const width of [390, 1440])
  for (const path of ['/leitura/marxismo/', '/leitura/liberalismo/'])
    test(`${path} at ${width}px stays stable, accessible and tappable`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript(() => {
        const w = window as unknown as { __cls: number };
        w.__cls = 0;
        new PerformanceObserver((list) => {
          for (const e of list.getEntries() as unknown as {
            value: number;
            hadRecentInput: boolean;
          }[])
            if (!e.hadRecentInput) w.__cls += e.value;
        }).observe({ type: 'layout-shift', buffered: true });
      });
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      for (let step = 0; step < 50; step++) await page.mouse.wheel(0, 1200);
      await page.waitForTimeout(400);

      const result = await page.evaluate(() => ({
        cls: (window as unknown as { __cls: number }).__cls,
        overflow: document.documentElement.scrollWidth > innerWidth,
        small: [...document.querySelectorAll('main button, main a')]
          .filter((e) => {
            const b = e.getBoundingClientRect();
            return b.width > 0 && b.height > 0 && b.height < 24 && !e.closest('p, li, td');
          })
          .map((e) => e.outerHTML.slice(0, 80)),
      }));
      expect(result.cls).toBeLessThan(0.1);
      expect(result.overflow).toBe(false);
      expect(result.small).toEqual([]);
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      expect(axe.violations.map((v) => v.id)).toEqual([]);
    });

// #31: Zoom 200% reflow check (640x400 viewport = 1280px at 200% zoom)
for (const path of ['/leitura/marxismo/', '/leitura/liberalismo/'])
  test(`${path} reflows at 200% zoom (640px) without horizontal overflow`, async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 400 });
    await page.goto(path);
    await page.waitForLoadState('networkidle');

    await expect(page.locator('main h1').first()).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow).toBe(false);
  });

// #31: Lab INP measurement on main interactive controls
for (const path of ['/leitura/marxismo/', '/leitura/liberalismo/'])
  test(`${path} keeps lab INP below 250ms on key interactions`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.addInitScript(() => {
      const w = window as unknown as { __maxInp: number; __slowEvent: string };
      w.__maxInp = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const e = entry as PerformanceEventTiming & { interactionId: number };
          if (!e.interactionId || e.duration <= w.__maxInp) continue;
          w.__maxInp = e.duration;
          const delay = Math.round(e.processingStart - e.startTime);
          const processing = Math.round(e.processingEnd - e.processingStart);
          w.__slowEvent = `${e.name}, delay ${delay}ms, processing ${processing}ms`;
        }
      }).observe({ type: 'event', durationThreshold: 16, buffered: true });
    });

    await page.goto(path);
    await page.waitForLoadState('networkidle');

    const controls = page.locator('main button:visible, main details summary:visible');
    const clicksToRun = 4;
    await expect(controls.nth(clicksToRun - 1)).toBeVisible();
    for (let i = 0; i < clicksToRun; i++) {
      await controls.nth(i).click();
      await page.waitForTimeout(100);
      await page.keyboard.press('Escape');
    }

    await page.waitForTimeout(200);
    const { maxInp, event } = await page.evaluate(() => {
      const w = window as unknown as { __maxInp: number; __slowEvent?: string };
      return { maxInp: w.__maxInp, event: w.__slowEvent ?? 'below reporting threshold' };
    });
    console.log(`[LAB INP] ${path}: ${maxInp}ms (${event})`);
    // Lab event timing is quantized to 8ms; 208ms was observed on rapid clicks.
    expect(maxInp).toBeLessThan(250);
  });

// #33: Media loading & lightbox check at 375px and 1440px
for (const width of [375, 1440])
  test(`/leitura/marxismo/ images load and lightbox avoids overflow at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width === 375 ? 812 : 900 });
    await page.goto('/leitura/marxismo/');
    await page.waitForLoadState('networkidle');

    const brokenImages = await page.evaluate(() =>
      [...document.querySelectorAll('main img')]
        .filter((img) => {
          const rect = img.getBoundingClientRect();
          const inViewport = rect.top < window.innerHeight && rect.bottom > 0;
          return (
            inViewport &&
            rect.width > 0 &&
            rect.height > 0 &&
            !(img.complete && img.naturalWidth > 0)
          );
        })
        .map((img) => img.getAttribute('src') ?? img.alt),
    );
    expect(brokenImages).toEqual([]);

    const lightboxTrigger = page
      .locator('main button:has(img):visible, main [data-lightbox]:visible')
      .first();
    if ((await lightboxTrigger.count()) > 0) {
      await lightboxTrigger.click();
      await page.waitForTimeout(150);
      const overflowWhileOpen = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflowWhileOpen).toBe(false);
      await page.keyboard.press('Escape');
    }
  });
