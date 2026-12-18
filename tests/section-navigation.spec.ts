import { expect, test, type Locator } from '@playwright/test';

async function settle(panel: Locator) {
  await panel.evaluate(async el => {
    el.getBoundingClientRect();
    await Promise.all(el.getAnimations().map(animation => animation.finished));
  });
}

test('多栏目共用窗口，只有下沿连续升降，遮罩与正文保持原位', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 760 });
  await page.goto('/#components/content-list');
  const strip = page.getByRole('navigation', { name: '主导航' });
  const basics = strip.getByRole('button', { name: '基础与导航' });
  const overlays = strip.getByRole('button', { name: '浮层与反馈' });
  const content = strip.getByRole('button', { name: '内容与表单' });
  const panel = strip.locator('.mi-nav-panel');
  const veil = strip.locator('.mi-nav-veil');
  const title = page.getByRole('heading', { name: '内容列表' });
  const before = await title.boundingBox();
  await basics.hover();
  await expect(basics).toHaveAttribute('aria-expanded', 'true');
  await settle(panel);
  const short = (await panel.boundingBox())!;
  expect(short.y).toBe(70);
  await expect(veil).toHaveCSS('backdrop-filter', 'blur(16px)');
  await expect(veil).toHaveCSS('opacity', '1');
  const node = await panel.elementHandle();
  const resize = async (button: Locator) => {
    await button.hover();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    return panel.evaluate(async el => {
      const frames: number[][] = [];
      const sample = () => {
        const rect = el.getBoundingClientRect();
        frames.push([rect.top, rect.height, Number(getComputedStyle(el.previousElementSibling!).opacity)]);
      };
      do {
        sample();
        await new Promise(requestAnimationFrame);
      } while (el.getAnimations().some(a => a.playState === 'running'));
      sample();
      return frames;
    });
  };
  const opening = await resize(overlays);
  const tall = (await panel.boundingBox())!;
  expect(tall.height).toBeGreaterThan(short.height);
  const closing = await resize(basics);
  for (const frames of [opening, closing]) {
    expect(frames.every(([y, , opacity]) => y === short.y && opacity === 1)).toBe(true);
    expect(frames.some(([, h]) => h > short.height && h < tall.height)).toBe(true);
  }
  await overlays.hover();
  await content.hover();
  await overlays.hover();
  await expect(overlays).toHaveAttribute('aria-expanded', 'true');
  await settle(panel);
  expect(await panel.boundingBox()).toEqual(tall);
  expect(await node!.evaluate(el => el.isConnected)).toBe(true);
  expect(await title.boundingBox()).toEqual(before);
  const drawer = strip.getByRole('link', { name: '抽屉' });
  await drawer.hover();
  await drawer.click();
  await expect(page).toHaveURL(/components\/drawer$/);
  await expect(panel).toHaveCSS('height', '0px');
  await expect(veil).toBeHidden();
});

test('分组导航支持方向键与 Esc，减少动态效果时直接切换，短屏面板独立滚动', async ({ page }) => {
  await page.setViewportSize({ width: 1040, height: 290 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: '主导航' });
  const first = nav.getByRole('button', { name: '基础与导航' });
  const second = nav.getByRole('button', { name: '浮层与反馈' });
  await first.press('Enter');
  await first.press('ArrowRight');
  await expect(second).toBeFocused();
  await expect(second).toHaveAttribute('aria-expanded', 'true');
  await expect(nav.getByRole('region')).toHaveCSS('transition-duration', '0s');
  await second.press('ArrowDown');
  await expect(nav.getByRole('link', { name: '对话框', exact: true })).toBeFocused();
  await nav.getByRole('link', { name: '检查器' }).scrollIntoViewIfNeeded();
  expect(await nav.locator('.mi-nav-page').evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  await page.keyboard.press('Escape');
  await expect(second).toBeFocused();
  await expect(nav.getByRole('region')).toHaveCount(0);
});

test('窄屏导航铺满顶栏以下，逐层返回，选择链接或切回桌面后解除滚动锁', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const trigger = page.getByRole('button', { name: '打开导航' });
  const dialog = page.getByRole('dialog', { name: '页面导航' });
  const category = dialog.getByRole('button', { name: '内容与表单' });
  const root = page.locator('.showcase');
  await trigger.click();
  await expect(root).toHaveCSS('overflow', 'hidden');
  await expect(dialog).toHaveCSS('top', '56px');
  expect((await dialog.boundingBox())!.height).toBe(788);
  await category.click();
  await expect(dialog.getByRole('button', { name: '返回主导航' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(category).toBeFocused();
  await category.click();
  await dialog.getByRole('button', { name: '返回主导航' }).click();
  await category.click();
  await dialog.getByRole('link', { name: '内容列表' }).click();
  await expect(page).toHaveURL(/components\/content-list$/);
  await expect(root).toHaveCSS('overflow', 'auto');
  await trigger.click();
  await page.setViewportSize({ width: 960, height: 620 });
  await expect(dialog).toHaveCount(0);
  await expect(root).toHaveCSS('overflow', 'auto');
  await expect(page.getByRole('button', { name: '基础与导航' })).toBeVisible();
});

test('各列链接默认等大，仅示例中显式强调的分组放大', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#components/topbar');
  const nav = page.getByRole('navigation', { name: '主导航' });
  for (const name of ['基础与导航', '浮层与反馈', '内容与表单']) {
    await nav.getByRole('button', { name }).hover();
    const links = nav.getByRole('region').getByRole('link');
    await expect(links.first()).toBeVisible();
    for (const link of await links.all()) await expect(link).toHaveCSS('font-size', '14px');
    await page.keyboard.press('Escape');
  }
  const emphasis = page.getByRole('checkbox', { name: /强调顶栏/ });
  await emphasis.click();
  await expect(emphasis).toBeChecked();
  await nav.getByRole('button', { name: '基础与导航' }).hover();
  await expect(nav.getByRole('link', { name: '横向标签' })).toHaveCSS('font-size', '24px');
  await expect(nav.getByRole('link', { name: '表面与主题' })).toHaveCSS('font-size', '14px');
});

test('悬停满 250ms 才打开和切换，掠过栏目或斜向进入面板不会误切换', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.clock.install();
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: '主导航' });
  const first = nav.getByRole('button', { name: '基础与导航' });
  const second = nav.getByRole('button', { name: '浮层与反馈' });
  const third = nav.getByRole('button', { name: '内容与表单' });
  await first.waitFor();
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
  const active = () => nav.locator('[aria-expanded="true"]').allTextContents();
  for (const item of [first, second, third]) {
    await item.hover();
    await page.clock.runFor(120);
    expect(await active()).toEqual([]);
  }
  await page.mouse.move(10, 600);
  await page.clock.runFor(300);
  expect(await active()).toEqual([]);
  await first.hover();
  await page.clock.runFor(249);
  expect(await active()).toEqual([]);
  await page.clock.runFor(1);
  await expect(first).toHaveAttribute('aria-expanded', 'true');
  await settle(nav.locator('.mi-nav-panel'));
  await second.hover();
  await page.clock.runFor(120);
  await nav.getByRole('link', { name: '表面与主题' }).hover();
  await page.clock.runFor(300);
  expect(await active()).toEqual(['基础与导航']);
  await second.hover();
  await page.clock.runFor(100);
  await third.hover();
  await page.clock.runFor(249);
  expect(await active()).toEqual(['基础与导航']);
  await page.clock.runFor(1);
  await expect(third).toHaveAttribute('aria-expanded', 'true');
  await page.mouse.move(10, 700);
  await page.clock.runFor(179);
  expect(await active()).toEqual(['内容与表单']);
  await page.clock.runFor(1);
  await expect(third).toHaveAttribute('aria-expanded', 'false');
  await first.click();
  await expect(first).toHaveAttribute('aria-expanded', 'true');
  await second.click();
  await expect(second).toHaveAttribute('aria-expanded', 'true');
});
