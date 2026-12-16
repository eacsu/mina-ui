import { expect, test } from '@playwright/test';

test('上下限分别接受键盘操作，端点不可越过，重置恢复表单值', async ({ page }) => {
  await page.goto('/#components/controls');
  const range = page.getByRole('group', { name: '模型参数量' });
  const low = range.getByRole('slider', { name: '模型参数量下限' });
  const high = range.getByRole('slider', { name: '模型参数量上限' });
  await expect(low).toHaveAttribute('aria-valuetext', '235.1K');
  await expect(high).toHaveAttribute('aria-valuetext', '27.8B');
  await expect(range.locator('.mi-range-values > span')).toHaveText(['235.1K', '27.8B']);
  await low.press('ArrowRight');
  await expect(low).toHaveValue('1');
  await page.keyboard.press('Tab');
  await expect(high).toBeFocused();
  await high.press('Home');
  await expect(high).toHaveValue('1');
  await high.press('ArrowLeft');
  await low.press('End');
  await expect(low).toHaveValue('1');
  await expect(high).toHaveValue('1');
  await expect(range.locator('.mi-range-fill')).toHaveCSS('width', '0px');
  await high.press('ArrowRight');
  const values = () => range.evaluate((el) => new FormData(el.closest('form')!).getAll('parameters'));
  expect(await values()).toEqual(['1', '2']);
  await page.getByRole('button', { name: '重置范围' }).click();
  expect(await values()).toEqual(['0', '1000']);
});

test('拖动、轨道点击与重合后分离，选中区间随主题变化', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/#components/controls');
  const rail = page.locator('.mi-range-rail');
  const fill = page.locator('.mi-range-fill');
  const [low, high] = await rail.getByRole('slider').all();
  await expect(rail).toHaveCSS('height', '2px');
  await expect(low).toHaveCSS('width', '12px');
  const slider = page.getByRole('slider', { name: '模拟增益' });
  const checkTheme = async (selected: string, track: string, surface: string) => {
    for (const property of ['--mi-slider-fill', '--mi-slider-track-color', '--mi-slider-thumb-border']) {
      const value = await slider.evaluate((el, key) => getComputedStyle(el).getPropertyValue(key), property);
      await expect(rail).toHaveCSS(property, value);
    }
    await expect(fill).toHaveCSS('background-color', selected);
    const line = await rail.evaluate(el => {
      const style = getComputedStyle(el, '::before');
      return { color: style.backgroundColor, width: parseFloat(style.width) };
    });
    expect(line.color).toBe(track);
    expect(line.width).toBeCloseTo((await page.locator('.mi-range-hit').boundingBox())!.width, 1);
    for (const thumb of [low, high]) {
      await expect(thumb).toHaveCSS('border', '1px solid ' + selected);
      await expect(thumb).toHaveCSS('background-color', surface);
    }
  };
  await expect(slider).toHaveCSS('--mi-slider-track-size', '2px');
  await expect(slider).toHaveCSS('--mi-slider-thumb-size', '12px');
  await checkTheme('rgb(96, 125, 153)', 'rgb(39, 55, 70)', 'rgb(17, 24, 32)');
  const { x, y, width } = (await rail.boundingBox())!;
  async function drag(from: number, to: number) {
    await page.mouse.move(x + width * from, y + 1);
    await page.mouse.down();
    await page.mouse.move(x + width * to, y + 1, { steps: 5 });
    await page.mouse.up();
  }
  await drag(0, 0.25);
  await drag(1, 0.75);
  await expect(low).toHaveValue('250');
  await expect(high).toHaveValue('750');
  expect((await fill.boundingBox())!.width).toBeCloseTo(width / 2, 0);
  await drag(0.25, 0.95);
  await expect(low).toHaveValue('750');
  await drag(0.75, 0.5);
  await expect(low).toHaveValue('500');
  await drag(0.75, 0.2);
  await expect(high).toHaveValue('500');
  await drag(0.5, 1);
  await expect(high).toHaveValue('1000');
  await page.mouse.click(x, y + 1);
  await expect(low).toHaveValue('0');
  await page.emulateMedia({ colorScheme: 'light' });
  await checkTheme('rgb(99, 119, 116)', 'rgb(175, 194, 188)', 'rgb(252, 251, 248)');
});

test('触摸拖动时两个手柄可独立调节', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, hasTouch: true, viewport: { width: 390, height: 844 } });
  try {
    await page.goto('/#components/controls');
    const rail = page.locator('.mi-range-rail');
    const { x, y, width } = (await rail.boundingBox())!;
    const session = await page.context().newCDPSession(page);
    for (const [from, to] of [[0, 0.25], [1, 0.75]]) {
      const touch = (position: number) => [{ x: x + width * position, y: y + 1 }];
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: touch(from) });
      await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: touch(to) });
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
    await expect(rail.getByRole('slider').first()).toHaveValue('250');
    await expect(rail.getByRole('slider').last()).toHaveValue('750');
  } finally {
    await page.close();
  }
});
