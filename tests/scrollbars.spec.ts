import { expect, test, type Page } from '@playwright/test';

test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

// Computed pseudo-element styles also match a hovered viewport in Chromium.
// Sample the actual paint to distinguish hovering the thumb from hovering text.
async function pixel(page: Page, x: number, y: number) {
  const image = await page.screenshot({ clip: { x, y, width: 1, height: 1 } });
  return page.evaluate(async data => {
    const img = new Image();
    img.src = 'data:image/png;base64,' + data;
    await img.decode();
    const ctx = document.createElement('canvas').getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
  }, image.toString('base64'));
}

test('页面、目录和双向滚动区使用透明轨道，只有滑块悬停时换色', async ({ page }, info) => {
  const mobile = info.project.name === 'mobile';
  await page.setViewportSize({ width: mobile ? 390 : 1260, height: 550 });
  await page.goto('/#components/scroll');
  const regions = ['.showcase', ...(mobile ? [] : ['.catalog-side']), '.scroll-demo'];
  for (const selector of regions) {
    const area = page.locator(selector);
    if (selector === '.scroll-demo') await area.scrollIntoViewIfNeeded();
    const scroll = await area.evaluate(el => {
      el.scrollTop = (el.scrollHeight - el.clientHeight) / 2;
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
      const box = el.getBoundingClientRect();
      const part = (name: string) => getComputedStyle(el, '::-webkit-scrollbar' + name);
      return {
        x: Math.floor(box.right - 3), y: Math.floor(box.top + el.clientHeight / 2),
        bottom: Math.floor(box.bottom - 3), center: Math.floor(box.left + el.clientWidth / 2),
        width: el.offsetWidth - el.clientWidth, height: el.offsetHeight - el.clientHeight,
        track: part('-track').backgroundColor, corner: part('-corner').backgroundColor,
        radius: part('-thumb').borderRadius, arrows: part('-button').display, top: el.scrollTop,
      };
    });
    expect(scroll.top).toBeGreaterThan(0);
    expect(scroll).toMatchObject({
      width: 6, track: 'rgba(0, 0, 0, 0)', corner: 'rgba(0, 0, 0, 0)', arrows: 'none',
      radius: selector === '.catalog-side' ? '2px' : '6px',
    });
    const points = [[scroll.x, scroll.y]];
    if (selector === '.scroll-demo') {
      expect(scroll.height).toBe(6);
      points.push([scroll.center, scroll.bottom]);
    }
    for (const [x, y] of points) {
      for (const colorScheme of ['dark', 'light'] as const) {
        await page.emulateMedia({ colorScheme });
        await page.mouse.move(5, 5);
        await expect.poll(() => pixel(page, x, y)).toEqual(colorScheme === 'dark' ? [58, 82, 104] : [199, 205, 200]);
        await page.mouse.move(x, y);
        await expect.poll(() => pixel(page, x, y)).toEqual(colorScheme === 'dark' ? [96, 125, 153] : [99, 119, 116]);
      }
    }
    expect(await area.evaluate(el => el.scrollTop)).toBe(scroll.top);
  }
  await page.emulateMedia({ forcedColors: 'active' });
  for (const selector of regions) {
    await expect(page.locator(selector)).toHaveCSS('scrollbar-color', 'auto');
    await expect(page.locator(selector)).toHaveCSS('scrollbar-width', 'auto');
  }
});
