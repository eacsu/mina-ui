import { expect, test } from '@playwright/test';

test('扁平卡片只提亮边框，静态卡片与原有样式保持不变', async ({ page }) => {
  await page.goto('/#components/cards');
  const link = page.getByRole('link', { name: '语音档案' });
  const card = page.locator('.mi-card').filter({ has: link });
  const note = page.locator('.mi-card').filter({ hasText: '归档说明' });
  const legacy = page.locator('.mi-card').filter({ hasText: '基线样本' });
  await expect(legacy).toHaveCSS('border-radius', '8px');
  await expect(legacy).toHaveCSS('padding', '20px');
  await expect(card).toHaveCSS('border-radius', '3px');
  await expect(card.locator('.mi-card-title')).toHaveCSS('height', '48px');
  await expect(note.locator('.mi-card-title')).toHaveCSS('height', '24px');
  await expect(link).toHaveAttribute('href', '#workbench');
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await note.hover();
    const border = await note.evaluate((el) => getComputedStyle(el).borderColor);
    await expect(card).toHaveCSS('border-color', border);
    const color = await link.evaluate((el) => getComputedStyle(el).color);
    await card.hover({ position: { x: 6, y: 6 } });
    await expect(card).not.toHaveCSS('border-color', border);
    await expect(card).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(link).toHaveCSS('color', color);
    await expect(link).toHaveCSS('text-decoration-line', 'none');
  }
  await link.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(link).toBeFocused();
  expect(await link.evaluate((el) => getComputedStyle(el, '::after').outlineWidth)).toBe('2px');
  await card.click({ position: { x: 6, y: 6 } });
  await expect(page).toHaveURL(/#workbench$/);
});

test('头像失败时显示首字符，换源后恢复，元数据过滤空字段并保留零', async ({ page }) => {
  await page.goto('/#components/cards');
  const avatar = page.getByRole('img', { name: 'Mina 的头像' });
  await expect(avatar).toHaveCSS('width', '24px');
  await expect(avatar.locator('img')).toBeVisible();
  const toggle = page.getByRole('checkbox', { name: '模拟头像加载失败' });
  await toggle.check();
  await expect(avatar).toHaveText('M');
  await expect(avatar.locator('img')).toBeHidden();
  await toggle.uncheck();
  await expect(avatar.locator('img')).toBeVisible();
  await expect(avatar).toHaveText('');
  await expect(page.getByRole('link', { name: 'mina / 语音档案' })).toBeVisible();
  await expect(page.getByRole('img', { name: '版本 0' })).toHaveText('0');
  await expect(page.locator('.mi-meta-list')).toHaveText('只读·待复核·0');
});

test('网格跟随容器切换列数，少量结果保留列宽', async ({ page }) => {
  await page.goto('/#workbench');
  await page.getByRole('button', { name: '卡片视图' }).click();
  const grid = page.locator('.mi-card-grid');
  const cards = grid.locator('.mi-resource-card');
  await expect(cards).toHaveCount(6);
  for (const [width, columns] of [[280, 1], [623, 1], [624, 2], [943, 2], [944, 3], [1500, 3]]) {
    await grid.evaluate((node, value) => { node.style.width = value + 'px'; }, width);
    await expect.poll(() => grid.evaluate(
      (el) => getComputedStyle(el).gridTemplateColumns.split(' ').length,
    )).toBe(columns);
    await expect(grid).toHaveCSS('gap', columns === 1 ? '12px' : '16px');
    expect(await grid.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBeTruthy();
    expect(await cards.first().evaluate((el) => el.getBoundingClientRect().width))
      .toBeCloseTo((width - (columns - 1) * 16) / columns, 1);
  }
  const before = await cards.first().boundingBox();
  await page.getByRole('searchbox', { name: '搜索资源' }).fill('waveform');
  await expect(cards).toHaveCount(1);
  expect((await cards.first().boundingBox())!.width).toBe(before!.width);
});

test('资源卡片的右键、菜单和键盘操作独立，检查器关闭后归还焦点', async ({ page }) => {
  await page.goto('/#workbench');
  await page.getByRole('button', { name: '卡片视图' }).click();
  const card = page.locator('.mi-resource-card').first();
  const opener = card.getByRole('button', { name: '语音片段集 waveform-archive' });
  const more = card.getByRole('button', { name: '语音片段集的更多操作' });
  const dialog = page.getByRole('dialog');
  await expect(card.locator('button button, a button, button a')).toHaveCount(0);
  await card.click({ button: 'right', position: { x: 8, y: 8 } });
  await page.getByRole('menuitem', { name: '收藏', exact: true }).click();
  await expect(card.getByLabel('已收藏')).toBeVisible();
  await expect(dialog).toHaveCount(0);
  await more.press('Enter');
  await expect(page.getByRole('menuitem', { name: '取消收藏' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(more).toBeFocused();
  for (const key of ['Space', 'Enter']) {
    await opener.press(key);
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(opener).toBeFocused();
  }
});

test('长短标题都占两行，元数据和统计对齐，合集与个人目录按需展示', async ({ page }) => {
  await page.goto('/#components/resources');
  const grid = page.getByRole('group', { name: '模型与数据集' });
  const titles = grid.locator('.mi-card-title');
  await expect(titles).toHaveCount(3);
  await expect(grid.getByRole('img', { name: '喜欢 0' })).toBeVisible();
  await expect(grid.locator('.mi-meta-list').last()).toHaveText('音频分类·32M 参数');
  const long = titles.nth(1);
  await expect(long).toHaveAttribute('title', /WithHumanVerifiedTranscripts$/);
  expect(await long.evaluate((el) => el.scrollHeight > el.clientHeight)).toBeTruthy();
  const rows = await grid.locator('.mi-card').evaluateAll((cards) => cards.map((card) => {
    const rect = card.getBoundingClientRect();
    const top = (selector: string) => card.querySelector(selector)!.getBoundingClientRect().top - rect.top;
    return [rect.height, top('.mi-card-meta'), top('.mi-card-footer')];
  }));
  for (const title of await titles.all()) await expect(title).toHaveCSS('height', '48px');
  expect(rows[1]).toEqual(rows[0]);
  expect(rows[2]).toEqual(rows[0]);
  await grid.getByRole('button', { name: /WithHumanVerifiedTranscripts$/ }).click();
  await expect(page.getByRole('dialog')).toContainText('WithHumanVerifiedTranscripts');
  await page.keyboard.press('Escape');

  const collections = page.getByRole('group', { name: '合集' });
  await expect(collections.locator('.mi-resource-owner .mi-avatar').first()).toHaveCSS('width', '22px');
  await expect(collections.locator('.mi-card-title').first()).toHaveText('普通话语音评测');
  await expect(collections.locator('.mi-card-description').first()).toHaveCSS('height', '40px');
  await expect(collections.locator('.mi-card-footer').first()).toHaveText('12 个资源·公开');
  const personal = page.getByRole('group', { name: '个人目录' });
  await expect(personal.locator('.mi-avatar, .mi-object-owner')).toHaveCount(0);
  const workspace = personal.locator('.mi-card').last();
  await expect(workspace.locator('.mi-card-meta')).toBeHidden();
  await expect(workspace.locator('.mi-card-footer')).toHaveCount(0);
  expect(await page.locator('.showcase').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBeTruthy();
});

test('自定义网格列数和间距，空间不足时仍然降列', async ({ page }) => {
  await page.goto('/#components/resources');
  const grid = page.getByRole('group', { name: '模型与数据集' });
  const columns = () => grid.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  await page.getByRole('button', { name: '列数 · 自动' }).click();
  await page.getByRole('menuitem', { name: '2 列' }).click();
  await page.getByRole('button', { name: '间距 · 默认' }).click();
  await page.getByRole('menuitem', { name: '24px' }).click();
  await expect(grid).toHaveCSS('gap', '24px');
  await page.getByRole('slider', { name: '目录宽度' }).press('Home');
  await expect.poll(columns).toBe(1);
  await grid.evaluate((node) => { node.style.width = '1100px'; });
  await expect.poll(columns).toBe(2);
  await expect(grid.locator('.mi-card').last()).toHaveCSS('width', '538px');
});

test('辅助按钮与菜单不触发详情，原生链接支持在新标签页中打开', async ({ page }) => {
  await page.goto('/#components/resources');
  const personal = page.getByRole('group', { name: '个人目录' });
  await personal.getByRole('button', { name: '收藏' }).click();
  await expect(personal.getByRole('button', { name: '取消收藏' })).toHaveAttribute('aria-pressed', 'true');
  await personal.getByRole('button', { name: '更多录音操作' }).click();
  await page.getByRole('menuitem', { name: '取消收藏' }).click();
  await expect(personal.getByRole('button', { name: '收藏' })).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const link = personal.getByRole('link', { name: '我的工作台' });
  await expect(link).toHaveAttribute('href', '#workbench');
  const newTab = page.context().waitForEvent('page');
  await personal.locator('.mi-card').last().click({ position: { x: 6, y: 6 }, modifiers: ['ControlOrMeta'] });
  const other = await newTab;
  await expect(other).toHaveURL(/#workbench$/);
  await other.close();
  await expect(page).toHaveURL(/#components\/resources$/);
});
