import { expect, test } from '@playwright/test';

test('浏览器图标随系统明暗模式自动切换', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const favicon = page.locator('link[rel="icon"]');
  await expect(favicon).toHaveAttribute('href', /\/favicon-light\.svg$/);

  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(favicon).toHaveAttribute('href', /\/favicon-dark\.svg$/);
  const darkIcon = await page.request.get(await favicon.evaluate((link: HTMLLinkElement) => link.href));
  expect(darkIcon.ok()).toBe(true);
  expect(await darkIcon.text()).toContain('stroke="#e7eef4"');

  await page.emulateMedia({ colorScheme: 'light' });
  await expect(favicon).toHaveAttribute('href', /\/favicon-light\.svg$/);
  const lightIcon = await page.request.get(await favicon.evaluate((link: HTMLLinkElement) => link.href));
  expect(lightIcon.ok()).toBe(true);
  expect(await lightIcon.text()).toContain('stroke="#252a2a"');
});

test('同底顶栏、双主题、滚动与刷新', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const root = page.locator('.showcase');
  const bar = root.locator(':scope > header');
  const canvas = () => root.evaluate((node) => getComputedStyle(node).backgroundColor);
  await expect(root).toHaveAttribute('data-theme', 'abyssus');
  await expect(bar).toHaveCSS('background-color', await canvas());
  await expect(bar).toHaveCSS('border-bottom-width', '0px');
  await bar.getByRole('button', { name: '切换到浅色' }).click();
  await expect(root).toHaveAttribute('data-theme', 'vallum');
  await page.reload();
  await expect(root).toHaveAttribute('data-theme', 'vallum');
  await root.evaluate((node) => {
    node.style.height = '65vh';
    node.scrollTop = node.scrollHeight;
  });
  await expect.poll(() => root.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
  await expect(bar).toHaveCSS('background-color', await canvas());
  await expect(bar).toHaveCSS('box-shadow', 'none');
  expect(Math.round((await bar.boundingBox())!.y)).toBe(0);
  await page.getByRole('button', { name: '使用苍渊主题' }).click();
  await expect(root).toHaveAttribute('data-theme', 'abyssus');
  expect(await root.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBeTruthy();
});

test('导航、资源筛选和两种菜单共享收藏状态', async ({ page }, info) => {
  await page.goto('/');
  if (info.project.name === 'mobile') {
    await page.getByRole('button', { name: '打开导航' }).click();
    await page.getByRole('menuitem', { name: '工作台示例' }).click();
  } else await page.getByRole('link', { name: '工作台示例' }).click();
  await expect(page.getByRole('heading', { name: '资源目录' })).toBeVisible();
  const search = page.getByRole('searchbox', { name: '搜索资源' });
  await search.fill('waveform');
  const resource = page.getByRole('button', { name: /语音片段集 waveform-archive/ });
  await expect(resource).toBeVisible();
  await resource.click({ button: 'right' });
  await page.getByRole('menuitem', { name: '收藏', exact: true }).click();
  await page.getByRole('button', { name: '语音片段集的更多操作' }).click();
  await expect(page.getByRole('menuitem', { name: '取消收藏' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: '语音片段集的更多操作' })).toBeFocused();
  await page.getByRole('tab', { name: '已收藏' }).click();
  await page.getByRole('button', { name: '卡片视图' }).click();
  await resource.click();
  const dialog = page.getByRole('dialog', { name: '语音片段集' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute('data-surface', 'glass');
  await page.keyboard.press('Escape');
  await expect(resource).toBeFocused();
  await resource.click();
  await dialog.getByRole('button', { name: '取消收藏' }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByText('还没有收藏的资源')).toBeVisible();
  await expect(search).toBeFocused();
  await page.getByRole('button', { name: '查看全部资源' }).click();
  await page.getByRole('button', { name: '类型 · 全部' }).click();
  await page.getByRole('menuitem', { name: '模型', exact: true }).click();
  await expect(page.getByText('2 个资源')).toBeVisible();
});
test('标签可用键盘切换，滚动区域保留两个轴', async ({ page }) => {
  await page.goto('/#components/tabs');
  const tab = page.getByRole('tab', { name: '概览' });
  await tab.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: '文件' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toContainText('field-recording.wav');
  await page.goto('/#components/scroll');
  const area = page.getByRole('region', { name: '采样记录' });
  const scroll = await area.evaluate((el) => {
    el.scrollTop = 60;
    el.scrollLeft = 50;
    return [el.scrollTop, el.scrollLeft];
  });
  expect(scroll[0]).toBeGreaterThan(0);
  expect(scroll[1]).toBeGreaterThan(0);
});
test('实底、虚化与降级样式', async ({ page }) => {
  await page.goto('/#components/inspector');
  const trigger = page.getByRole('button', { name: '查看样本属性' });
  await page.getByRole('combobox', { name: '表面' }).selectOption('solid');
  await trigger.click();
  const panel = page.getByRole('dialog');
  await expect(panel).toHaveCSS('backdrop-filter', 'none');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await page.getByRole('combobox', { name: '表面' }).selectOption('glass');
  await trigger.click();
  await expect(panel).toHaveCSS('backdrop-filter', 'blur(14px)');
  await panel.evaluate(() => {
    for (const sheet of document.styleSheets) {
      const rules = [...sheet.cssRules];
      for (let i = rules.length - 1; i >= 0; i--) {
        if (
          rules[i] instanceof CSSSupportsRule &&
          (rules[i] as CSSSupportsRule).conditionText.includes('backdrop-filter')
        )
          sheet.deleteRule(i);
      }
    }
  });
  await expect(panel).toHaveCSS('backdrop-filter', 'none');
  await expect(panel).toHaveCSS(
    'background-color',
    await page.locator('.showcase').evaluate((el) => getComputedStyle(el).backgroundColor),
  );
});
test('展厅组件选择、表单、更多菜单', async ({ page }, info) => {
  await page.goto('/');
  if (info.project.name === 'mobile') {
    await page.getByRole('button', { name: '组件目录' }).click();
    await page.getByRole('menuitem', { name: '表单与工具栏' }).click();
  } else {
    await page.getByRole('searchbox', { name: '查找组件' }).fill('表单');
    await page.getByRole('link', { name: '表单与工具栏' }).click();
  }
  await page.getByLabel('记录名称').fill('户外采样');
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await expect(page.getByText('已保存 · 户外采样')).toBeVisible();
  await page.goto('/#components/menus');
  await page.getByRole('button', { name: '样本的更多操作' }).click();
  await page.getByRole('menuitem', { name: '收藏', exact: true }).click();
  await expect(page.getByRole('button', { name: '取消收藏样本记录' })).toBeVisible();
});

test('目录滚动时完整显示搜索框的焦点环', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', '窄屏使用目录菜单');
  await page.setViewportSize({ width: 1024, height: 550 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const input = page.getByRole('searchbox', { name: '查找组件' });
  await input.click();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(input).toBeFocused();
  await expect(input).toHaveCSS('outline-style', 'solid');
  const outlineFits = await input.evaluate((element) => {
    const sidebar = element.closest('aside')!;
    const sidebarRect = sidebar.getBoundingClientRect();
    const inputRect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const extent = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
    const scrollportStart = sidebarRect.left + sidebar.clientLeft;
    const scrollportEnd = scrollportStart + sidebar.clientWidth;
    return (
      sidebar.scrollHeight > sidebar.clientHeight &&
      inputRect.left - extent >= scrollportStart &&
      inputRect.right + extent <= scrollportEnd
    );
  });
  expect(outlineFits).toBe(true);
});
