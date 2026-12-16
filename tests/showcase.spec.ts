import { expect, test } from '@playwright/test';

test('浏览器图标随系统明暗模式自动切换', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const favicon = page.locator('link[rel="icon"]');
  await expect(page.locator('.showcase')).toHaveAttribute('data-theme', 'vallum');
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
  await bar.getByRole('button', { name: /^主题偏好：跟随系统/ }).click();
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
    await page.getByRole('link', { name: '工作台示例' }).click();
  } else await page.getByRole('link', { name: '工作台示例' }).click();
  await expect(page.getByRole('heading', { name: '资源目录' })).toBeVisible();
  const search = page.getByRole('searchbox', { name: '搜索资源' });
  await search.fill('waveform');
  const resource = page.getByRole('button', { name: /语音片段集 waveform-archive/ });
  await expect(resource).toBeVisible();
  await resource.click({ button: 'right' });
  await expect(page.getByRole('menu')).toHaveCSS('border-width', '0px');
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
  await expect(dialog.getByRole('button', { name: '关闭检查器' })).toBeVisible();
  await expect(dialog).not.toHaveAttribute('aria-describedby');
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
  await page.getByRole('button', { name: '表面：半透明虚化' }).press('Enter');
  const surfaceMenu = page.getByRole('menu', { name: '表面' });
  await expect(surfaceMenu).toHaveCSS('border-radius', '6px');
  await expect(surfaceMenu).toHaveCSS('border-width', '0px');
  await page.emulateMedia({ forcedColors: 'active' });
  await expect(surfaceMenu).toHaveCSS('border-width', '1px');
  await expect(surfaceMenu).toHaveCSS('backdrop-filter', 'none');
  await page.emulateMedia({ forcedColors: 'none' });
  await expect(surfaceMenu).toHaveCSS('backdrop-filter', 'blur(24px)');
  await surfaceMenu.getByRole('menuitem', { name: '实底' }).press('Enter');
  await trigger.click();
  const panel = page.getByRole('dialog');
  await expect(panel).toHaveCSS('backdrop-filter', 'none');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await page.getByRole('button', { name: '表面：实底' }).click();
  await surfaceMenu.getByRole('menuitem', { name: '半透明虚化' }).click();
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
  await expect(input).toHaveCSS('border-width', '1px');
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

test('左键切换明暗，右键开关跟随系统并记住切换前的主题', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => {
    const key = 'mina-ui:theme';
    if (localStorage.getItem(key) === null) localStorage.setItem(key, 'system');
  });
  await page.goto('/');
  const root = page.locator('.showcase');
  const toggle = root.locator(':scope > header').getByRole('button', { name: /^主题偏好：/ });
  await expect(toggle.locator('.lucide-monitor')).toBeVisible();
  await toggle.click();
  await expect(toggle.locator('.lucide-sun')).toBeVisible();
  await expect(root).toHaveAttribute('data-theme', 'vallum');
  await toggle.click();
  await expect(toggle.locator('.lucide-moon')).toBeVisible();
  await expect(root).toHaveAttribute('data-theme', 'abyssus');
  await toggle.click({ button: 'right' });
  await expect(toggle.locator('.lucide-monitor')).toBeVisible();
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(root).toHaveAttribute('data-theme', 'vallum');
  await page.reload();
  await expect(toggle.locator('.lucide-monitor')).toBeVisible();
  await toggle.click({ button: 'right' });
  await expect(toggle.locator('.lucide-moon')).toBeVisible();
  await expect(root).toHaveAttribute('data-theme', 'abyssus');

  await toggle.click({ button: 'right' });
  await expect(root).toHaveAttribute('data-theme', 'vallum');
  await toggle.click();
  await expect(toggle.locator('.lucide-sun')).toBeVisible();
  await expect(root).toHaveAttribute('data-theme', 'vallum');
  await toggle.press('Shift+F10');
  await expect(toggle.locator('.lucide-monitor')).toBeVisible();
  await toggle.press('ContextMenu');
  await expect(toggle.locator('.lucide-sun')).toBeVisible();
});

test('工作区分别记住跟随系统前的主题并保留子控件状态', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const preview = page.locator('.workspace-theme-preview');
  const workspaceToggle = preview.getByRole('button', { name: /^主题偏好：/ });
  await workspaceToggle.click();
  await expect(workspaceToggle.locator('.lucide-moon')).toBeVisible();
  await workspaceToggle.click({ button: 'right' });
  await preview.getByRole('textbox', { name: '工作区备注' }).fill('备注');
  await page.getByRole('button', { name: '实验工作区' }).click();
  await expect(workspaceToggle.locator('.lucide-monitor')).toBeVisible();
  await expect(preview).toHaveAttribute('data-theme', 'vallum');
  await workspaceToggle.click({ button: 'right' });
  await expect(workspaceToggle.locator('.lucide-sun')).toBeVisible();
  await workspaceToggle.click({ button: 'right' });
  await page.getByRole('button', { name: '档案工作区' }).click();
  await expect(workspaceToggle.locator('.lucide-monitor')).toBeVisible();
  await workspaceToggle.click({ button: 'right' });
  await expect(workspaceToggle.locator('.lucide-moon')).toBeVisible();
  await expect(preview).toHaveAttribute('data-theme', 'abyssus');
  await expect(preview.getByRole('textbox', { name: '工作区备注' })).toHaveValue('备注');
  await expect(page.locator('.theme-sample[data-theme="abyssus"]')).toBeVisible();
});

test('同名菜单项执行不同动作并可保持打开', async ({ page }) => {
  await page.goto('/#components/menus');
  await page.getByRole('button', { name: '样本的更多操作' }).click();
  const menu = page.getByRole('menu');
  const previews = menu.getByRole('menuitem', { name: /预览复制内容/ });
  await previews.first().click();
  await expect(page.getByText('复制内容 · 样本记录')).toBeVisible();
  await previews.nth(1).click();
  await expect(page.getByText('复制内容 · field-recording')).toBeVisible();
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('menuitem', { name: '归档' })).toBeDisabled();
  await expect(menu.getByRole('menuitem', { name: '归档' })).not.toHaveAttribute('href');
});

test('导入期间检查器拦截关闭，结束后归还焦点', async ({ page }) => {
  await page.goto('/#components/inspector');
  const trigger = page.getByRole('button', { name: '查看样本属性' });
  await trigger.click();
  const panel = page.getByRole('dialog');
  await expect(panel).toHaveAccessibleDescription('确认导入后将更新当前样本属性。');
  await panel.getByRole('button', { name: '模拟导入' }).click();
  const close = panel.getByRole('button', { name: '关闭样本属性' });
  await expect(close).toBeDisabled();
  await page.keyboard.press('Escape');
  await page.mouse.click(4, 4);
  await expect(panel).toBeVisible();
  await panel.getByRole('button', { name: '完成导入' }).click();
  await expect(close).toBeEnabled();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('顶栏支持自定义导航并省略空导航', async ({ page }, info) => {
  await page.goto('/#components/topbar');
  const preview = page.locator('.embedded-header');
  const header = preview.locator('header');
  await expect(header.getByRole('button', { name: /^主题偏好：/ })).toHaveCount(0);
  if (info.project.name === 'mobile') {
    await header.getByRole('button', { name: '切换档案页面' }).click();
    await page.getByRole('menuitem', { name: '设置' }).click();
  } else {
    await header.getByRole('navigation', { name: '档案导航' }).getByRole('button', { name: '设置' }).click();
  }
  await expect(preview.getByText('工作区偏好')).toBeVisible();
  await preview.getByRole('checkbox', { name: '显示档案导航' }).uncheck();
  await expect(header.locator('.mi-desktop-nav, .mi-mobile-nav')).toHaveCount(0);
});

test('字段关联标签、单位、说明和错误，并响应控件高度', async ({ page }) => {
  await page.goto('/#components/controls');
  const row = page.locator('.sampling-window');
  const input = page.getByRole('spinbutton', { name: /采样窗口/ });
  await expect(row.locator('.sampling-window-label')).toHaveText('采样窗口 （ms）');
  await expect(row.locator('.sampling-window-help')).toBeVisible();
  await expect(page.locator('.record-name-field .record-name-input')).toHaveAccessibleName('记录名称');
  await expect(input).toHaveAccessibleDescription('允许范围为 10 到 100 毫秒。');
  await expect.poll(() => row.evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(' ').length))
    .toBe(page.viewportSize()!.width >= 641 ? 3 : 1);
  await expect(input).toHaveCSS('height', '40px');
  await page.getByRole('checkbox', { name: '紧凑控件' }).check();
  await expect(input).toHaveCSS('height', '32px');
  await input.fill('5');
  await expect(row.locator('.sampling-window-error')).toHaveText('采样窗口须在 10 到 100 毫秒之间。');
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await input.blur();
  await expect(input).toHaveCSS('border-bottom-color', 'rgb(169, 111, 116)');
  await expect(input).toHaveAccessibleDescription(/采样窗口须在 10 到 100 毫秒之间/);
  await expect(page.getByRole('button', { name: '保存', exact: true })).toBeDisabled();
  await input.fill('40');
  await expect(input).not.toHaveAttribute('aria-invalid');
  await expect(page.getByRole('button', { name: '保存', exact: true })).toBeEnabled();
});

test('文本保留下划线，四边框数字输入居中并支持键盘操作', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/#components/controls');
  const name = page.getByRole('textbox', { name: '记录名称' });
  const samplingWindow = page.getByRole('spinbutton', { name: /采样窗口/ });
  const gain = page.getByRole('spinbutton', { name: '模拟增益' });
  await expect(name).toHaveCSS('padding-inline-start', '14px');
  await expect(name).toHaveCSS('border-width', '0px 0px 1px');
  for (const input of [samplingWindow, gain]) {
    await expect(input).toHaveCSS('border-width', '1px');
    await expect(input).toHaveCSS('text-align', 'center');
    await expect(input).toHaveCSS('padding-block-start', '7px');
    await expect(input).toHaveCSS('padding-block-end', '7px');
    await expect(input).not.toHaveAttribute('numberstyle', 'plain');
  }
  for (const input of [name, samplingWindow, gain]) {
    await expect(input).toHaveCSS('border-bottom-color', 'rgb(175, 194, 188)');
    await input.focus();
    await expect(input).toHaveCSS('border-bottom-color', 'rgb(99, 119, 116)');
    await input.blur();
  }

  await page.emulateMedia({ colorScheme: 'dark' });
  for (const input of [name, samplingWindow, gain]) {
    await expect(input).toHaveCSS('border-bottom-color', 'rgb(39, 55, 70)');
  }
  await page.getByRole('checkbox', { name: '紧凑控件' }).focus();
  await page.keyboard.press('Tab');
  await expect(name).toBeFocused();
  await expect(name).toHaveCSS('outline-style', 'none');
  await expect(name).toHaveCSS('border-width', '0px 0px 1px');
  await expect(name).toHaveCSS('border-bottom-color', 'rgb(96, 125, 153)');
  await expect(name).toHaveCSS('padding-bottom', '1px');
  await page.keyboard.press('Tab');
  await expect(samplingWindow).toBeFocused();
  await expect(samplingWindow).toHaveCSS('appearance', 'textfield');
  await expect(samplingWindow).toHaveCSS('outline-style', 'none');
  await expect(samplingWindow).toHaveCSS('border-width', '1px');
  await expect(samplingWindow).toHaveCSS('border-color', 'rgb(96, 125, 153)');
  await samplingWindow.press('ArrowUp');
  await expect(samplingWindow).toHaveValue('41');

  await page.emulateMedia({ forcedColors: 'active' });
  await expect(samplingWindow).toHaveCSS('outline-style', 'solid');
  await name.focus();
  await expect(name).toHaveCSS('outline-style', 'solid');
  await expect(name).toHaveCSS('outline-width', '2px');

  await page.emulateMedia({ forcedColors: 'none' });
  await page.goto('/#components/themes');
  await expect(page.getByRole('textbox', { name: '工作区备注' })).toHaveCSS('border-width', '1px');
});

test('卡片主操作和更多菜单独立，并可点击卡片展示区域打开详情', async ({ page }) => {
  await page.goto('/#components/cards');
  const action = page.getByRole('button', { name: '打开样本记录' });
  const more = page.getByRole('button', { name: '现场样本的更多操作' });
  await more.focus();
  await page.keyboard.press('Enter');
  await page.getByRole('menuitem', { name: '收藏' }).click();
  await expect(page.getByText('已收藏现场样本')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await action.focus();
  await page.keyboard.press('Enter');
  const panel = page.getByRole('dialog', { name: '现场样本' });
  await expect(panel).toBeVisible();
  await page.keyboard.press('Escape');
  await action.locator('xpath=ancestor::div[contains(@class, "mi-card")][1]').click({ position: { x: 8, y: 8 } });
  await expect(panel).toBeVisible();
});

test('两套主题的选中项次要文字对比度达到 4.5', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/#components/cards');
  const header = page.locator('.showcase > header');
  const group = page.getByRole('group', { name: '矩阵选择' });
  await group.getByRole('button', { name: /arbi-agc/ }).click();
  const selected = group.getByRole('button', { name: /arbi-agc/ });
  await expect(selected).toHaveAttribute('aria-current', 'true');
  const toggle = header.getByRole('button', { name: /^主题偏好：/ });
  for (const theme of ['vallum', 'abyssus']) {
    if (theme === 'abyssus') await toggle.click();
    await expect(page.locator('.showcase')).toHaveAttribute('data-theme', theme);
    const ratio = await selected.evaluate((button) => {
      const text = button.querySelector('small');
      if (!text) throw new Error('缺少次要文字');
      const luminance = (color: string) => {
        const channels = color.match(/\d+/g)?.slice(0, 3).map((value) => Number(value) / 255) ?? [];
        const coefficients = [0.2126, 0.7152, 0.0722];
        return channels.reduce((sum, channel, i) => (
          sum + coefficients[i] * (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
        ), 0);
      };
      const values = [getComputedStyle(text).color, getComputedStyle(button).backgroundColor].map(luminance);
      return (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05);
    });
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  }
});

test('滑块和复选框支持原生键盘操作', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/#components/controls');
  const slider = page.getByRole('slider', { name: '模拟增益' });
  const gain = page.getByRole('spinbutton', { name: '模拟增益' });
  await expect(slider).toHaveCSS('--mi-slider-track-color', '#afc2bc');
  await expect(slider).toHaveCSS('--mi-slider-fill', '#637774');
  await expect(slider).toHaveValue('0');
  await expect(gain).toHaveValue('0');
  await expect(gain).toHaveAccessibleDescription(/dB/);
  await slider.focus();
  await slider.press('ArrowRight');
  await expect(slider).toHaveValue('1');
  await expect(slider).toHaveAttribute('aria-valuetext', '1 dB');
  await expect(gain).toHaveValue('1');
  await expect.poll(() => slider.evaluate((node) => (
    Number.parseFloat(node.style.getPropertyValue('--mi-slider-progress'))
  ))).toBeCloseTo(54.17, 2);

  const compact = page.getByRole('checkbox', { name: '紧凑控件' });
  await compact.focus();
  await compact.press('Space');
  await expect(compact).toBeChecked();
  await expect(compact).toHaveCSS('background-color', 'rgb(99, 119, 116)');
  expect(await compact.evaluate((node) => getComputedStyle(node, '::before').borderLeftColor))
    .toBe('rgb(248, 247, 242)');
  await expect(slider).toHaveCSS('height', '32px');
  await expect(gain).toHaveCSS('height', '32px');
  await page.getByRole('button', { name: '重置', exact: true }).click();
  await expect(slider).toHaveValue('0');
  await expect(gain).toHaveValue('0');
  await expect(slider).toHaveCSS('--mi-slider-progress', '50%');
});

test('精确增益输入与滑块同步，并可从无效值恢复', async ({ page }) => {
  await page.goto('/#components/controls');
  const slider = page.getByRole('slider', { name: '模拟增益' });
  const gain = page.getByRole('spinbutton', { name: '模拟增益' });
  const save = page.getByRole('button', { name: '保存', exact: true });
  await gain.fill('-12');
  await expect(slider).toHaveValue('-12');
  await expect(slider).toHaveCSS('--mi-slider-progress', '0%');
  for (const invalid of ['', '13', '1.5']) {
    await gain.fill(invalid);
    await expect(gain).toHaveAttribute('aria-invalid', 'true');
    await expect(gain).toHaveAccessibleDescription(/增益须为 -12 到 12 之间的整数/);
    await expect(slider).toHaveValue('-12');
    await expect(save).toBeDisabled();
  }

  await slider.press('ArrowRight');
  await expect(gain).toHaveValue('-11');
  await expect(gain).not.toHaveAttribute('aria-invalid');
  await expect(save).toBeEnabled();

  await gain.fill('13');
  await page.getByRole('button', { name: '重置', exact: true }).click();
  await expect(gain).toHaveValue('0');
  await expect(gain).not.toHaveAttribute('aria-invalid');
  await expect(slider).toHaveValue('0');
  await expect(save).toBeEnabled();
});

test('聚焦的数字输入接管滚轮，失焦后恢复页面滚动', async ({ page }) => {
  await page.setViewportSize({ ...page.viewportSize()!, height: 600 });
  await page.goto('/#components/controls');
  const showcase = page.locator('.showcase');
  const getScrollTop = () => showcase.evaluate((element) => element.scrollTop);
  const gain = page.getByRole('spinbutton', { name: '模拟增益' });
  const slider = page.getByRole('slider', { name: '模拟增益' });
  await gain.click();
  const originalScrollTop = await getScrollTop();

  await page.mouse.wheel(0, 100);
  await expect(gain).toHaveValue('-1');
  await expect(slider).toHaveValue('-1');
  expect(await getScrollTop()).toBe(originalScrollTop);
  await page.mouse.wheel(0, -100);
  await expect(gain).toHaveValue('0');
  expect(await getScrollTop()).toBe(originalScrollTop);

  await gain.fill('-12');
  await page.mouse.wheel(0, 100);
  await expect(gain).toHaveValue('-12');
  expect(await getScrollTop()).toBe(originalScrollTop);

  await gain.blur();
  await page.mouse.wheel(0, 100);
  await expect.poll(getScrollTop).toBeGreaterThan(originalScrollTop);
  await expect(gain).toHaveValue('-12');
});
