import { expect, test, type Locator, type Page } from '@playwright/test';

const route = '/#components/large-dialog';
const top = (el: Locator) => el.evaluate(node => node.scrollTop);
const overflow = (el: Locator) => el.evaluate(node => node.scrollHeight - node.clientHeight);

async function open(page: Page, name: string) {
  await page.getByRole('button', { name, exact: true }).click();
  const dialog = page.getByRole('dialog', { name, exact: true });
  await expect(dialog).toBeVisible();
  await dialog.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
  return dialog;
}

test('双栏编辑按可用宽度切换滚动区，标题与操作区保持可见', async ({ page }, info) => {
  const mobile = info.project.name === 'mobile';
  await page.emulateMedia({ colorScheme: mobile ? 'dark' : 'light' });
  await page.goto(route);
  const host = page.locator('.showcase');
  const dialog = await open(page, '双栏参数编辑');
  const body = dialog.locator('.mi-dialog-body');
  const preview = dialog.getByRole('region', { name: '录音预览' });
  const settings = dialog.getByRole('region', { name: '参数设置' });
  const heading = dialog.locator('header');
  const footer = dialog.locator('footer');
  const start = await top(host);
  const chrome = [await heading.boundingBox(), await footer.boundingBox()];
  await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
  await expect(host).toHaveCSS('overflow', 'hidden');
  await expect(page.locator('.mi-modal-mask')).toHaveCSS('backdrop-filter', 'blur(8px)');
  await expect(dialog).toHaveCSS('border-radius', mobile ? '0px' : '12px');
  expect(await dialog.boundingBox()).toEqual(mobile
    ? { x: 0, y: 0, width: 390, height: 844 }
    : { x: 160, y: 70, width: 1120, height: 760 });
  expect(await overflow(dialog)).toBe(0);
  if (mobile) {
    expect(await overflow(preview)).toBe(0);
    expect(await overflow(settings)).toBe(0);
    expect((await preview.boundingBox())!.y).toBeLessThan((await settings.boundingBox())!.y);
    await page.mouse.move(150, 350);
    await page.mouse.wheel(0, 280);
    await expect.poll(() => top(body)).toBeGreaterThan(0);
  } else {
    const left = (await preview.boundingBox())!;
    const right = (await settings.boundingBox())!;
    expect(left.y).toEqual(right.y);
    expect(left.width / right.width).toBeCloseTo(1.5, 1);
    expect(await overflow(body)).toBe(0);
    await preview.hover();
    await page.mouse.wheel(0, 180);
    await expect.poll(() => top(preview)).toBeGreaterThan(0);
    expect(await top(settings)).toEqual(0);
    const saved = await top(preview);
    await settings.hover();
    await page.mouse.wheel(0, 220);
    await expect.poll(() => top(settings)).toBeGreaterThan(0);
    expect(await top(preview)).toBe(saved);
    expect(await top(body)).toEqual(0);
  }
  expect([await heading.boundingBox(), await footer.boundingBox()]).toEqual(chrome);
  expect(await top(host)).toEqual(start);
  await dialog.getByRole('button', { name: '取消' }).click();
  await expect(host).toHaveCSS('overflow', 'auto');
  await expect(page.getByRole('button', { name: '双栏参数编辑' })).toBeFocused();
  expect(await top(host)).toEqual(start);
});

test('编辑中改变窗口宽度和高度保留草稿、双栏布局和嵌套浮层焦点', async ({ page }) => {
  await page.goto(route);
  const dialog = await open(page, '双栏参数编辑');
  const input = dialog.getByRole('textbox', { name: '方案名称' });
  await input.fill('夜间录音');
  const node = await input.elementHandle();
  for (const [width, height, stacked] of [
    [875, 700, true], [930, 402, false], [768, 800, true], [767, 640, true], [390, 844, true],
  ] as const) {
    await page.setViewportSize({ width, height });
    await expect(input).toHaveValue('夜间录音');
    expect(await node!.evaluate(el => el.isConnected)).toBe(true);
    const preview = dialog.getByRole('region', { name: '录音预览' });
    await expect(preview).toHaveCSS('overflow', stacked ? 'visible' : 'auto');
    expect((await dialog.boundingBox())!.width).toBe(width <= 767 ? width : width - 32);
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await expect(dialog.locator('footer')).toBeInViewport({ ratio: 1 });
  }
  const select = dialog.getByRole('combobox', { name: '声道' });
  await select.click();
  await expect(page.getByRole('listbox')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(select).toBeFocused();
  const help = dialog.getByRole('button', { name: '如何计算' });
  await help.click();
  await expect(page.getByRole('dialog', { name: '估算方法' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(help).toBeFocused();
  await dialog.getByRole('button', { name: '应用' }).click();
  await expect(page.getByText('夜间录音', { exact: true })).toBeVisible();
});

test('截取范围变空再恢复时，校验提示不挤动滑块和后续参数', async ({ page }) => {
  await page.goto(route);
  const editor = await open(page, '双栏参数编辑');
  const low = editor.getByRole('slider', { name: '截取范围下限' });
  const grid = editor.getByRole('checkbox', { name: '显示秒刻度线' });
  const apply = editor.getByRole('button', { name: '应用' });
  const positions = () => Promise.all([low, grid].map(el => el.evaluate(node =>
    node.getBoundingClientRect().top - node.closest('[role="region"]')!.getBoundingClientRect().top)));
  await low.focus();
  const initial = await positions();
  await low.press('End');
  await expect(editor.getByRole('alert')).toContainText('请选取一段录音');
  await expect(apply).toBeDisabled();
  expect(await positions()).toEqual(initial);
  await low.press('ArrowLeft');
  await expect(editor.getByRole('alert')).toHaveCount(0);
  await expect(apply).toBeEnabled();
  expect(await positions()).toEqual(initial);
});

test('全屏工作区按视口铺满，取消后再次打开恢复已应用的参数', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
  await page.goto(route);
  const dialog = await open(page, '全屏工作区');
  expect(await dialog.boundingBox()).toEqual({ ...page.viewportSize(), x: 0, y: 0 });
  await expect(dialog).toHaveCSS('animation-name', 'none');
  await expect(dialog).toHaveCSS('border-radius', '0px');
  const gain = dialog.getByRole('slider', { name: /增益/ });
  await gain.press('ArrowRight');
  await expect(dialog.getByRole('img', { name: /增益 1 dB/ })).toHaveCount(1);
  await page.keyboard.press('Escape');
  const editor = await open(page, '双栏参数编辑');
  await expect(editor.getByRole('slider', { name: /增益/ })).toHaveValue('0');
});

test('搜索与资源详情自定义宽度，独立滚动结果并保留操作', async ({ page }) => {
  await page.goto(route);
  const width = page.viewportSize()!.width;
  const search = await open(page, '全局搜索');
  expect((await search.boundingBox())!.width).toBe(Math.min(864, width - 32));
  const list = search.getByRole('region', { name: '搜索结果' });
  expect(await overflow(list)).toBeGreaterThan(0);
  expect(await overflow(search.locator('.mi-dialog-body'))).toBe(0);
  const searchBox = await search.boundingBox();
  await search.getByRole('searchbox').fill('找不到的录音');
  await expect(list).toContainText('没有匹配的录音');
  expect(await search.boundingBox()).toEqual(searchBox);
  await search.getByRole('searchbox').fill('鸟鸣');
  await list.getByRole('button', { name: /林间鸟鸣/ }).click();
  const detail = await open(page, '资源详情');
  expect((await detail.boundingBox())!.width).toBe(width <= 767 ? width : Math.min(width - 32, 960));
  await expect(detail).toContainText('林间鸟鸣');
});

test('资源详情切换标签时高度稳定，长列表只在标签下方滚动', async ({ page }) => {
  await page.goto(route);
  const detail = await open(page, '资源详情');
  const panel = detail.getByRole('tabpanel');
  const fixed = [detail, detail.locator('header'), detail.getByRole('tablist'), detail.locator('footer')];
  const positions = () => Promise.all(fixed.map(el => el.boundingBox()));
  for (const viewport of [page.viewportSize()!, { width: 1024, height: 480 }]) {
    await page.setViewportSize(viewport);
    const before = await positions();
    const { width, height } = viewport;
    expect(before[0]).toEqual(width <= 767
      ? { x: 0, y: 0, width, height }
      : { x: (width - 960) / 2, y: Math.max(16, (height - 600) / 2), width: 960, height: Math.min(600, height - 32) });
    await detail.getByRole('tab', { name: '版本记录' }).click();
    expect(await positions()).toEqual(before);
    expect(await overflow(detail.locator('.mi-dialog-body'))).toBe(0);
    expect(await overflow(panel)).toBeGreaterThan(0);
    await detail.getByText('v1', { exact: true }).scrollIntoViewIfNeeded();
    expect(await top(panel)).toBeGreaterThan(0);
    expect(await positions()).toEqual(before);
    await detail.getByRole('tab', { name: '概览' }).click();
    expect(await top(panel)).toBe(0);
    expect(await positions()).toEqual(before);
  }
});

test('工作台完整资源详情从菜单打开并归还焦点', async ({ page }) => {
  await page.goto('/#workbench');
  await page.getByRole('button', { name: '语音片段集的更多操作' }).click();
  await page.getByRole('menuitem', { name: '完整资源详情' }).click();
  await expect(page.getByRole('dialog', { name: '资源详情' })).toContainText('waveform-archive');
  await page.keyboard.press('Escape');
  await expect(page.locator('#resource-waveform-archive')).toBeFocused();
});
