# Mina UI

Mina UI 是用于 React 19 项目的中文工作台组件库，提供苍渊与白垣双主题。仓库包含可独立运行的组件展厅和资源目录示例。示例通过公开包入口消费组件，数据与收藏状态均在浏览器内存中。

## 运行展厅

使用 Node.js 22.12 或更高版本和 pnpm 10.33。在本仓库根目录执行：

```bash
pnpm install --frozen-lockfile
pnpm dev
```

打开 [本地展厅](http://localhost:5173)。从「组件」浏览各组件的可操作示例和用法，从「工作台示例」体验搜索、类型筛选、卡片与列表切换、收藏和详情检查器。手机端从顶栏菜单进入。

## 构建和测试

```bash
pnpm build
pnpm preview
pnpm exec playwright install chromium
pnpm test
```

组件及类型声明位于 `packages/ui/dist`。静态站位于 `apps/showcase/dist`，可部署到静态目录，页面链接使用 URL 片段。浏览器测试会独立构建并启动测试站，覆盖 1440px 桌面与 390px 窄屏。已有 Chromium 时可用环境变量 `PLAYWRIGHT_CHROMIUM_EXECUTABLE` 指定可执行文件。

## 在其他项目中使用

包名为 `@eacsu/mina-ui`。版本发布到 npm 后，可在已有 React 19 和 React DOM 19 的项目中运行：

```bash
pnpm add @eacsu/mina-ui
```

本地验证时，在本仓库根目录生成包含组件、样式和类型的安装包：

```bash
pnpm pack:ui
```

在另一个已有 React 19 和 React DOM 19 的项目中引用生成的文件：

```bash
pnpm add /workspace/libs/mina-ui/artifacts/eacsu-mina-ui-0.1.0.tgz
```

在同一个 pnpm workspace 中开发时可用 `"@eacsu/mina-ui": "workspace:*"`。

```tsx
import { Button, ThemeProvider, TopBar } from '@eacsu/mina-ui'
import '@eacsu/mina-ui/styles.css'

export function App() {
  return (
    <ThemeProvider storageKey="my-app:theme">
      <TopBar sticky brand="模型目录" links={[{ label: '资源', href: '#resources', current: true }]} />
      <main id="resources"><Button onClick={() => window.print()}>打印目录</Button></main>
    </ThemeProvider>
  )
}
```

## 组合约定

- `ThemeProvider` 将主题、滚动条和弹层样式限定在容器内。首次跟随系统，提供 `storageKey` 可记住选择。宿主已有主题管理时，传入 `theme` 和 `onThemeChange`，值为 `vallum` 或 `abyssus`。每个主题容器拥有独立的弹层挂载点。
- `TopBar` 接受品牌、链接、搜索和业务动作，自带窄屏导航与主题按钮。顶栏跟随画布底色，吸顶时仍保持连续。`Tabs` 负责页内视图，提供键盘切换和选中项短下划线。
- `ContextMenu` 与 `Dropdown` 可共用一组 `MenuAction`。触发元素需要接收原生事件和 ref。始终为右键操作提供一个键盘与触屏可用的「更多」入口。
- `Inspector` 通过 `open`、`onOpenChange` 控制，支持 Esc 和焦点归还。动态切换对象或从菜单打开时可传入 `returnFocusTo`。`surface="glass"` 开启半透明虚化，默认表面为实底。
- `Group`、`Field`、`ObjectTitle`、`Toolbar` 和 `ListRow` 用留白与对齐组织内容。`Card outlined` 可显示轻描边；传入 `onActivate` 会生成原生按钮，此时卡片内部只放展示内容。
- `Button`、`IconButton`、`Input`、`SearchInput` 与 `ScrollArea` 用于局部操作与原生滚动。图标按钮和滚动区域需提供名称。

## 视觉来源

[产品约定与参考画板](./PRODUCT.md)收录了各组件对应的工作场景。

主题色来自苍渊·白垣 v1.1 锁定 Token。组件包内的 CSS 使用 `--mi-` 前缀，并把画布、文字、选中和焦点等角色映射到相应主题。普通控件和正文以 400 字重为主，标题优先 500。分组默认用间距，明确需要独立边界时才使用轻描边。展示页中的样本封面为按主题色绘制的线条图。
