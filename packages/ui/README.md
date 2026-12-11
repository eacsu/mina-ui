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
