# Mina UI

面向 React 19 的工作台组件库。引入 `@eacsu/mina-ui/styles.css`，将组件置于 `ThemeProvider` 中即可使用。

```tsx
import { ThemeProvider, TopBar } from '@eacsu/mina-ui'
import '@eacsu/mina-ui/styles.css'

export function App() {
  return (
    <ThemeProvider storageKey="workspace-theme">
      <TopBar brand="工作台" links={[{ label: '目录', href: '#catalog', current: true }]} />
    </ThemeProvider>
  )
}
```

提供全局顶栏、主题切换、横向标签、菜单与右键菜单、实底与虚化检查器、卡片、列表、表单、工具栏和滚动区域。仓库根目录运行 `pnpm dev` 可查看中文交互展厅。

主题按钮按跟随系统、浅色、深色的顺序循环。显示器、太阳、月亮图标分别表示当前偏好。传入 `storageKey` 可保存偏好，受控应用使用 `preference` 和 `onPreferenceChange`。

菜单项需要稳定的 `id` 和动作。可使用 `onSelect(event)` 中的 `event.preventDefault()` 保持菜单打开。检查器使用 `closeLabel` 自定义关闭名称，`description` 渲染并关联简短的对话框说明，`dismissible={false}` 暂停用户关闭。

顶栏可传 `links` 快速生成导航，或者通过 `navigation`、`mobileNavigation`、`themeControl` 替换各区域。

`Field` 通过 `renderControl` 传递标签、说明和错误的关联属性；原生输入快捷用法使用 `TextField`。`Field.className` 和 `TextField.fieldClassName` 设置字段根节点的类名，两者均可用 `classNames.label`、`classNames.description`、`classNames.error` 排列各部分。`TextField.className` 指向输入框。可在主题容器或局部分组覆盖 `--mi-av-control-h`，默认高度为 40px。

`Input` 和 `TextField` 默认使用四边框（`variant="outlined"`）。可用 `variant="underline"` 只显示 1px 底边，聚焦时底线提亮，在 `aria-invalid="true"` 时使用错误色。

数字输入可用 `numberStyle="plain"` 水平居中并隐藏浏览器的步进按钮，方向键仍可调节数值。下划线数字输入默认采用该样式。鼠标在已聚焦且可编辑的数字输入上时，垂直滚轮按步长调节数值，页面停留在原处。`step="any"` 时，滚轮只暂停页面滚动。

`Slider` 和 `Checkbox` 保留原生输入的键盘操作、表单行为与 ref，并使用主题样式。滑块通过 `min`、`max`、`step` 配置范围，使用 `value` 或 `defaultValue` 管理数值，`onChange` 提供原生输入事件。复选框通过 `checked` 或 `defaultChecked` 管理勾选状态。

可操作卡片使用 `CardAction` 和并列的 `CardActions`。按钮用 `selected` 显示选中配色，按用途传入 `aria-current` 或 `aria-pressed`。
