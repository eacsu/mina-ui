import { expect, test } from '@playwright/test';

test('标签、页面链接和视图开关共用与文字等宽的直线', async ({ page }) => {
  await page.goto('/#components/tabs');
  for (const colorScheme of ['dark', 'light'] as const) {
    await page.emulateMedia({ colorScheme });
    const active = page.locator('main .mi-tab-item:is([aria-current=page],[aria-pressed=true],[aria-selected=true])');
    await expect(active).toHaveCount(3);
    for (const item of await active.all()) {
      await expect(item).toHaveCSS('font-weight', '400');
      await expect(item).toHaveCSS('border-bottom-width', '0px');
      await expect(item.locator('.mi-tab-label')).toHaveCount(1);
      const line = await item.locator('.mi-tab-label').evaluate(el => {
        const rule = getComputedStyle(el, '::after');
        return [rule.height, rule.borderRadius, Math.round(parseFloat(rule.width) - el.getBoundingClientRect().width)];
      });
      expect(line).toEqual(['1px', '0px', 0]);
      await item.hover();
      await expect(item).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    }
  }
  const nav = page.getByRole('navigation', { name: '档案页面' });
  await expect(nav.getByRole('link', { name: /文件/ })).toHaveAttribute('href', '#components/tabs/files');
  await nav.getByRole('link', { name: '设置' }).click();
  await expect(page).toHaveURL(/tabs\/settings$/);
  await expect(nav.getByRole('link', { name: '设置' })).toHaveAttribute('aria-current', 'page');
  await page.goBack();
  await expect(nav.getByRole('link', { name: /文件/ })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('button', { name: '与我共享' })).toBeDisabled();
  await page.getByRole('button', { name: '我管理的' }).click();
  await expect(page.getByText('我管理的 4 条录音')).toBeVisible();
  await page.getByRole('tab', { name: '文件' }).click();
  await expect(page.getByText('声学样本集', { exact: true })).toBeAttached();
  await expect(page.getByRole('tabpanel')).toHaveCount(1);
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/#components/tabs/settings');
  await expect.poll(() => nav.evaluate(n => {
    const box = n.querySelector('[aria-current]')!.getBoundingClientRect();
    return box.right <= n.getBoundingClientRect().right + 1 && box.left >= n.getBoundingClientRect().left - 1;
  })).toBe(true);
});

test('文字标签按状态改变颜色，保留键盘操作和当前项语义', async ({ page }) => {
  await page.goto('/#components/tabs');
  await page.getByRole('checkbox', { name: '仅用文字颜色标记选中项' }).check();
  const rows = page.locator('main .mi-tab-list[data-variant=text]');
  await expect(rows).toHaveCount(3);
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    for (const row of await rows.all()) {
      const selected = row.locator(':is([aria-current=page],[aria-pressed=true],[aria-selected=true])');
      await expect(selected).toHaveCSS('color', colorScheme === 'light' ? 'rgb(37, 42, 42)' : 'rgb(231, 238, 244)');
      expect(await selected.locator('.mi-tab-label').evaluate(el => getComputedStyle(el, '::after').content)).toBe('none');
    }
  }
  await page.getByRole('tab', { name: '概览' }).press('ArrowRight');
  await expect(page.getByRole('tab', { name: '文件' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toHaveCount(1);
  await expect(page.getByRole('button', { name: '与我共享' })).toBeDisabled();
});
