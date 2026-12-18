import { expect, test } from '@playwright/test';

test('内容行只改变底线颜色，整行操作和独立收藏互不干扰', async ({ page }, info) => {
  await page.goto('/#components/content-list');
  const list = page.getByRole('list', { name: '采集档案' });
  const row = list.getByRole('listitem').first();
  const primary = row.getByRole('button', { name: '入冬后的清晨港口', exact: true });
  const meta = row.getByText('录音', { exact: true });
  const bookmark = row.getByRole('button', { name: /^收藏/ });
  for (const colorScheme of ['dark', 'light'] as const) {
    const dark = colorScheme === 'dark';
    await page.emulateMedia({ colorScheme });
    await page.mouse.move(1, 1);
    await expect(row).toHaveCSS('border-bottom-color', dark ? 'rgb(39, 55, 70)' : 'rgb(175, 194, 188)');
    await expect(row).toHaveCSS('border-bottom-width', '1px');
    await row.scrollIntoViewIfNeeded();
    const bounds = (await row.boundingBox())!;
    await page.mouse.move(bounds.x + 3, bounds.y + 3);
    await expect(row).toHaveCSS('border-bottom-color', dark ? 'rgb(96, 125, 153)' : 'rgb(99, 119, 116)');
    await expect(row).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    expect(await row.boundingBox()).toEqual(bounds);
  }
  const category = (await meta.boundingBox())!;
  const title = (await primary.boundingBox())!;
  if (info.project.name === 'mobile') expect(title.y).toBeGreaterThan(category.y + category.height);
  else expect(title.x).toBeGreaterThan(category.x + category.width);
  await expect(list.getByRole('link')).toHaveAttribute('target', '_blank');
  await bookmark.click();
  await expect(bookmark).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await row.click({ position: { x: 8, y: 8 } });
  await expect(page.getByRole('dialog', { name: '资源详情' })).toContainText('入冬后的清晨港口');
  await page.keyboard.press('Escape');
  await expect(primary).toBeFocused();
  await expect(row).toHaveCSS('border-bottom-color', 'rgb(99, 119, 116)');
  await page.getByRole('button', { name: '卡片视图' }).click();
  await expect(page.locator('.content-demo .mi-card-action[href]')).toHaveAttribute('target', '_blank');
});

test('分类、筛选、排序和卡片视图共享内容与收藏状态', async ({ page }) => {
  await page.goto('/#components/content-list');
  const demo = page.locator('.content-demo');
  const button = (name: string) => demo.getByRole('button', { name, exact: true });
  await button('录音').click();
  await expect(demo.getByRole('listitem')).toHaveCount(2);
  await button('排序').click();
  await page.getByRole('menuitem', { name: '最早优先' }).click();
  await expect(demo.getByRole('listitem').first()).toContainText('松林');
  await button('筛选').click();
  await page.getByRole('checkbox', { name: '仅看收藏' }).check();
  await page.keyboard.press('Escape');
  await expect(demo.getByText('这一类还没有收藏。')).toBeVisible();
  await button('全部').click();
  await expect(demo.getByRole('listitem')).toHaveCount(2);
  await button('卡片视图').click();
  await expect(demo.locator('.mi-resource-card')).toHaveCount(2);
  await button('收藏雨落在不同材质上的声音').click();
  await button('列表视图').click();
  await expect(demo.getByRole('listitem')).toHaveCount(1);
  await expect(demo.getByRole('listitem')).toContainText('回声');
});

test('内容列表默认紧凑，可恢复原先的宽松字号和间距', async ({ page }, info) => {
  await page.goto('/#components/content-list');
  const row = page.getByRole('list', { name: '采集档案' }).getByRole('listitem').first();
  const title = row.locator('.mi-content-title');
  await expect(title).toHaveCSS('font-size', '16px');
  await expect(title).toHaveCSS('font-weight', '400');
  await expect(row).toHaveCSS('padding-top', '12px');
  const compact = (await row.boundingBox())!.height;
  await page.getByRole('button', { name: '宽松间距' }).click();
  const mobile = info.project.name === 'mobile';
  await expect(title).toHaveCSS('font-size', mobile ? '16px' : '18px');
  await expect(row).toHaveCSS('padding-top', mobile ? '20px' : '24px');
  expect((await row.boundingBox())!.height).toBeGreaterThan(compact);
});
