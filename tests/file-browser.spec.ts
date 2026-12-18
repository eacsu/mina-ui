import { stat } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/#components/file-browser');
});

test('逐层浏览、搜索当前目录、返回上级并切换仓库和分支', async ({ page }) => {
  const browser = page.getByRole('region', { name: '文件浏览器' });
  const path = browser.getByRole('navigation', { name: '目录路径' });
  const table = browser.getByRole('table', { name: '文件列表' });
  const search = browser.getByRole('searchbox');
  await table.getByRole('button', { name: 'data', exact: true }).press('Enter');
  await expect(path.locator('[aria-current]')).toHaveText('data');
  await expect(browser.getByText('正在加载目录…')).toBeVisible();
  await search.fill('TRAIN');
  await expect(table.getByRole('rowheader')).toHaveCount(1);
  await table.getByRole('button', { name: 'train' }).click();
  await expect(search).toHaveValue('');
  await expect(table.getByText('001.flac')).toBeVisible();
  await path.getByRole('button', { name: 'data' }).click();
  await table.getByRole('button', { name: 'validation' }).click();
  await expect(browser.getByText('此目录为空')).toBeVisible();
  await path.getByRole('button', { name: '电力电子语音' }).click();
  await search.fill('NO-MATCH');
  await expect(browser.getByText('没有匹配的文件')).toBeVisible();
  await search.fill('metadata');
  await expect(table.getByText('metadata.json')).toBeVisible();
  await browser.getByRole('button', { name: 'main' }).click();
  await page.getByRole('menuitem', { name: 'dev' }).click();
  await expect(table.getByText('CHANGELOG.md')).toBeVisible();
  await page.getByRole('button', { name: '模型', exact: true }).click();
  await expect(table.getByText('LFS')).toBeVisible();
  await expect(table.getByText('1.15 GiB')).toBeVisible();
  await expect(browser.getByRole('button', { name: 'main' })).toBeVisible();
});

test('追加分页、空文件下载、提交记录与文件详情操作互相独立', async ({ page }) => {
  const table = page.getByRole('table');
  const names = table.getByRole('rowheader');
  await expect(names).toHaveCount(5);
  await expect(table.getByRole('row').filter({ hasText: 'reports' }).getByRole('link')).toHaveCount(0);
  await page.getByRole('button', { name: '加载更多' }).click();
  await expect(page.getByText('正在加载更多…')).toBeVisible();
  await expect(table.getByText('README.md')).toBeVisible();
  await expect(names).toHaveCount(7);
  await expect(table.getByText('0 B', { exact: true })).toBeVisible();
  const pending = page.waitForEvent('download');
  await table.getByRole('link', { name: '下载 errors.txt' }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe('errors.txt');
  expect((await stat(await download.path())).size).toBe(0);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const commit = table.getByRole('button', { name: '记录语音采样规范' });
  await commit.click();
  await expect(page.getByRole('dialog', { name: '提交记录' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(commit).toBeFocused();
  const file = table.getByRole('button', { name: 'README.md' });
  await file.click();
  await expect(page.getByRole('dialog', { name: '文件信息' })).toContainText('README.md');
  await page.keyboard.press('Escape');
  await expect(file).toBeFocused();
  await page.getByRole('checkbox', { name: '模拟加载失败' }).check();
  await expect(page.getByRole('alert')).toHaveText('目录加载失败');
  await page.getByRole('button', { name: '重试' }).click();
  await expect(table.getByText('README.md')).toBeVisible();
});

test('双主题文件行等高，容器窄时提交换行，长文件名不撑开表格', async ({ page }, info) => {
  const table = page.getByRole('table');
  const row = table.locator('tbody tr').nth(2);
  const mobile = info.project.name === 'mobile';
  for (const colorScheme of ['dark', 'light'] as const) {
    await page.emulateMedia({ colorScheme });
    await expect(row).toHaveCSS('height', mobile ? '64px' : '44px');
    await row.hover();
    const border = mobile ? row : row.getByRole('rowheader');
    await expect(border).toHaveCSS('border-bottom-color',
      colorScheme === 'dark' ? 'rgb(96, 125, 153)' : 'rgb(99, 119, 116)');
  }
  if (!mobile) await expect(table.locator('thead tr')).toHaveCSS('height', '36px');
  await page.locator('.file-demo').evaluate(el => { el.style.maxWidth = '284px'; });
  await expect(row).toHaveCSS('height', '64px');
  const commit = row.getByRole('button', { name: '记录语音采样规范' });
  await expect(commit).toBeVisible();
  expect((await commit.boundingBox())!.y).toBeGreaterThan((await row.getByRole('rowheader').boundingBox())!.y);
  await table.getByRole('button', { name: 'reports' }).click();
  const name = table.getByRole('button', { name: /quality-checklist/ });
  await expect(name).toHaveAttribute('title', /^reports\/.+quality-checklist.csv$/);
  expect(await name.locator('.mi-file-text').evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
  await expect(table.locator('.mi-file-size').getByText('—', { exact: true })).toBeVisible();
  expect(await table.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  expect(await page.locator('.showcase').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
});
