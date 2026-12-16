import { expect, test } from '@playwright/test';

test('抽屉贴近三侧边缘，嵌套选择器关一层后再还焦点', async ({ page }) => {
  await page.goto('/#components/drawer');
  const panel = page.getByRole('dialog', { name: '采集设置' });
  const { width, height } = page.viewportSize()!;
  for (const side of ['右侧', '左侧', '底部']) {
    const trigger = page.getByRole('button', { name: '从' + side + '打开' });
    await trigger.click();
    await expect(panel).toBeVisible();
    await panel.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
    const bounds = (await panel.boundingBox())!;
    expect(bounds.x).toBe(side === '右侧' ? Math.max(width - 420, 0) : 0);
    expect(bounds.width).toBe(side === '底部' ? width : Math.min(width, 420));
    expect(bounds.y + bounds.height).toBeCloseTo(height);
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
    const field = panel.getByRole('combobox', { name: '录音来源' });
    await field.click();
    await expect(page.getByRole('listbox')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(field).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
    await expect(trigger).toBeFocused();
  }
});

test('选择器支持键盘、跳过禁用项、清空和实底', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
  await page.goto('/#components/select');
  const field = page.getByRole('combobox', { name: '录音来源' });
  await expect(field).toHaveAccessibleDescription('历史归档暂不可用');
  await expect(page.getByRole('combobox', { name: '采样率' })).toBeDisabled();
  await field.press('Enter');
  await expect(page.getByRole('listbox')).toHaveCSS('backdrop-filter', 'blur(24px)');
  await expect(page.getByRole('listbox')).toHaveCSS('border-width', '0px');
  await expect(page.getByRole('option', { name: '历史归档' })).toBeDisabled();
  await expect(page.getByRole('option', { name: '现场录音' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('option', { name: '录音室' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('option', { name: '远程访谈' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(field).toHaveText('远程访谈');
  const source = () => page.locator('form.control-example')
    .evaluate((form: HTMLFormElement) => new FormData(form).get('source'));
  await expect.poll(source).toBe('remote');
  await page.getByRole('checkbox', { name: '使用实底' }).check();
  await field.click();
  await expect(page.getByRole('listbox')).toHaveCSS('backdrop-filter', 'none');
  await expect(page.getByRole('listbox')).toHaveCSS('border-width', '1px');
  await expect(page.getByRole('option', { selected: true })).toHaveText('远程访谈');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: '清除选择' }).click();
  await expect(field).toHaveText('选择来源');
  await expect.poll(source).toBe('');
});

test('应用抽屉里的选择，点击外部取消下一次修改', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/#components/drawer');
  const trigger = page.getByRole('button', { name: '从底部打开' });
  const panel = page.getByRole('dialog');
  await trigger.click();
  await expect(panel).toHaveCSS('animation-name', 'none');
  await panel.getByRole('combobox').click();
  await page.getByRole('option', { name: '录音室' }).click();
  await panel.getByRole('button', { name: '应用' }).click();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await panel.getByRole('combobox').click();
  await page.getByRole('option', { name: '现场录音' }).click();
  await expect(panel.getByRole('combobox')).toBeFocused();
  await page.locator('.mi-drawer-mask').click({ position: { x: 4, y: 4 } });
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(panel.getByRole('combobox')).toHaveText('录音室');
});

test('通知按顺序补位，自动关闭和持久消息互不干扰', async ({ page }) => {
  await page.goto('/#components/toast');
  await page.getByRole('button', { name: '连续发送' }).click();
  const stack = page.locator('.mi-toast-stack');
  const items = stack.locator('.mi-toast');
  await expect(items).toHaveCount(3);
  await expect(items.first()).toContainText('已保存采集设置');
  await expect(stack).not.toContainText('导出失败');
  await stack.getByRole('button', { name: '关闭消息' }).first().click();
  await expect(items.last()).toContainText('导出失败');
  await expect(items).toHaveCount(3);
  await page.mouse.move(2, 2);
  await page.getByRole('button', { name: '连续发送' }).focus();
  await expect(items).toHaveCount(1, { timeout: 7000 });
  await expect(items.first()).toContainText('导出失败');
  await page.keyboard.press('F8');
  await expect(stack).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(items.first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(items).toHaveCount(0);
});

test('文字提示跟随键盘焦点和悬停，无重复原生标题', async ({ page }) => {
  await page.goto('/#components/tooltip');
  const button = page.getByRole('button', { name: '收藏录音' });
  expect(await button.getAttribute('title')).toBeNull();
  await button.focus();
  await expect(page.getByRole('tooltip')).toHaveText('添加到收藏');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).toHaveCount(0);
  await expect(button).toBeFocused();
  await button.click();
  await page.mouse.move(1, 1);
  await button.hover();
  await expect(page.getByRole('tooltip')).toHaveText('从收藏中移除');
});

test('加载只锁定内容区域，支持取消和完成，减少动态效果时停转', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
  await page.goto('/#components/loading');
  const refresh = page.getByRole('button', { name: '刷新列表' });
  const region = page.locator('.mi-loading-region [aria-busy]');
  await refresh.click();
  await expect(region).toHaveAttribute('inert', '');
  await expect(region).toHaveAttribute('aria-busy', 'true');
  await expect(page.locator('.mi-loading')).toHaveCount(2);
  await expect(page.locator('.mi-loading svg').first()).toHaveCSS('animation-name', 'none');
  await page.getByRole('button', { name: '取消加载' }).click();
  await expect(region).not.toHaveAttribute('inert', '');
  await refresh.click();
  await expect(page.getByText('列表已更新', { exact: true })).toBeVisible();
  await expect(region).toHaveAttribute('aria-busy', 'false');
  await expect(page.locator('.mi-loading')).toHaveCount(0);
});

test('工作台编辑属性时取消不写入，提交锁定抽屉并回到原资源', async ({ page }) => {
  await page.goto('/#workbench');
  const resource = page.locator('#resource-waveform-archive');
  const edit = async () => {
    await page.getByRole('button', { name: '语音片段集的更多操作' }).click();
    await page.getByRole('menuitem', { name: '编辑属性' }).click();
  };
  const panel = page.getByRole('dialog', { name: '编辑属性' });
  const detail = panel.getByRole('textbox', { name: '资源说明' });
  await edit();
  await detail.fill('草稿');
  await panel.getByRole('button', { name: '取消' }).click();
  await expect(resource).toBeFocused();
  await edit();
  await expect(detail).not.toHaveValue('草稿');
  await detail.fill('已校对的片段');
  await panel.getByRole('combobox', { name: '资源类型' }).click();
  await page.getByRole('option', { name: '模型' }).click();
  await panel.getByRole('button', { name: '保存属性' }).click();
  await page.keyboard.press('Escape');
  await expect(panel).toHaveAttribute('aria-busy', 'true');
  await expect(panel.locator('.mi-loading')).toHaveText('正在保存…');
  await expect(panel.getByRole('button', { name: '关闭抽屉' })).toBeDisabled();
  await expect(page.locator('.mi-toast')).toContainText('资源属性已保存');
  await expect(resource).toBeFocused();
  await resource.click();
  await expect(page.getByRole('dialog')).toContainText('已校对的片段');
  await expect(page.getByRole('dialog')).toContainText('模型');
});
