import { expect, test } from '@playwright/test';

test('嵌套气泡只关闭一层，对话框归还焦点并保留修改', async ({ page }) => {
  await page.goto('/#components/dialog');
  const trigger = page.getByRole('button', { name: '编辑样本', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: '编辑样本' });
  await expect(dialog).toHaveCSS('border-radius', '12px');
  await expect(dialog).toHaveCSS('padding', '24px');
  await expect(page.locator('.mi-modal-mask')).toHaveCSS('backdrop-filter', 'blur(8px)');
  const width = await dialog.evaluate(node => node.getBoundingClientRect().width);
  expect(width).toBe(Math.min(560, page.viewportSize()!.width - 32));
  await dialog.getByRole('textbox').fill('新样本');
  const help = dialog.getByRole('button', { name: '命名提示' });
  await help.click();
  const popover = page.getByRole('dialog', { name: '命名提示' });
  await expect(popover).toHaveCSS('backdrop-filter', 'blur(24px)');
  await page.keyboard.press('Escape');
  await expect(popover).toHaveCount(0);
  await expect(help).toBeFocused();
  await dialog.getByRole('button', { name: '保存' }).click();
  await expect(trigger).toBeFocused();
  await expect(page.getByText('新样本', { exact: true })).toBeVisible();
});

test('确认框拦截遮罩与重复提交，失败后可以重试', async ({ page }) => {
  await page.goto('/#components/confirm');
  await page.getByRole('checkbox', { name: '模拟首次提交失败' }).check();
  await page.getByRole('button', { name: '删除样本' }).click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog.getByRole('button', { name: '取消' })).toBeFocused();
  const positions = () => dialog.evaluate(el => [el, ...el.querySelectorAll('button')].map(node =>
    node.getBoundingClientRect().toJSON()));
  const initial = await positions();
  await expect(dialog.getByRole('alert')).toHaveCount(0);
  await page.mouse.click(4, 4);
  const submit = dialog.getByRole('button', { name: '删除样本' });
  await submit.click();
  await page.keyboard.press('Escape');
  await expect(dialog.getByRole('button', { name: '处理中…' })).toBeDisabled();
  expect(await positions()).toEqual(initial);
  await expect(dialog.getByRole('alert')).toContainText('提交失败');
  expect(await positions()).toEqual(initial);
  await submit.click();
  await expect(dialog.getByRole('button', { name: '处理中…' })).toBeDisabled();
  await expect(dialog.getByRole('alert')).toHaveCount(0);
  expect(await positions()).toEqual(initial);
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('button', { name: '恢复示例' })).toBeFocused();
});

test('气泡跟随主题，实底模式关闭模糊，点外部关闭', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
  await page.goto('/#components/popover');
  await page.getByRole('button', { name: '显示选项' }).click();
  const panel = page.getByRole('dialog');
  await expect(panel).toHaveCSS('animation-name', 'none');
  await panel.getByRole('checkbox', { name: '使用实底' }).check();
  await expect(panel).toHaveCSS('backdrop-filter', 'none');
  await expect(panel).toHaveCSS('border-width', '1px');
  await page.mouse.click(4, 4);
  await expect(panel).toHaveCount(0);
});

test('工作台更多菜单和右键菜单共用重命名和移除操作', async ({ page }) => {
  await page.goto('/#workbench');
  await page.getByRole('button', { name: '语音片段集的更多操作' }).click();
  await page.getByRole('menuitem', { name: '重命名' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('textbox').fill('新版语音');
  await dialog.getByRole('button', { name: '保存' }).click();
  const resource = page.locator('#resource-waveform-archive');
  await expect(resource).toBeFocused();
  await resource.click({ button: 'right' });
  await page.getByRole('menuitem', { name: '移除资源' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: '移除' }).click();
  await expect(resource).toHaveCount(0);
  await expect(page.getByLabel('搜索资源')).toBeFocused();
});
