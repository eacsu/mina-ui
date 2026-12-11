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

包名为 `@eacsu/mina-ui`。在已有 React 19 和 React DOM 19 的项目中，可用以下命令安装已发布的稳定版：

```bash
pnpm add @eacsu/mina-ui
```

安装已发布的预发布版时，指定完整版本，例如 `pnpm add @eacsu/mina-ui@0.1.2-alpha.1`。

本地验证时，在本仓库根目录生成包含组件、样式和类型的安装包：

```bash
pnpm pack:ui
```

在另一个已有 React 19 和 React DOM 19 的项目中引用生成的文件：

```bash
pnpm add /workspace/libs/mina-ui/artifacts/eacsu-mina-ui-0.1.2-alpha.1.tgz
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

- `ThemeProvider` 将主题、滚动条和弹层样式限定在容器内。偏好为 `system`、`vallum` 或 `abyssus`，默认跟随系统。`storageKey` 可按工作区记住偏好。宿主通过 `preference` 和 `onPreferenceChange` 受控管理，或用 `defaultPreference` 指定初始默认值。`useMinaTheme()` 返回偏好、解析后的 `theme` 和 `setPreference`。每个主题容器拥有独立的弹层挂载点。
- `TopBar` 接受品牌、链接、搜索和业务动作，自带窄屏导航与主题控件。可通过 `navigation`、`mobileNavigation` 和 `themeControl` 分别替换对应区域，传入 `null` 可隐藏。空链接不会生成默认导航。顶栏跟随画布底色，吸顶时仍保持连续。`Tabs` 负责页内视图，提供键盘切换和选中项短下划线。
- `ContextMenu` 与 `Dropdown` 可共用一组 `MenuAction`。为每项提供稳定的 `id`，启用项提供 `href` 或 `onSelect`。在选择事件中调用 `event.preventDefault()` 可保持菜单打开。触发元素需要接收原生事件和 ref。始终为右键操作提供一个键盘与触屏可用的「更多」入口。
- `Inspector` 通过 `open`、`onOpenChange` 控制，支持 Esc 和焦点归还。`closeLabel` 设置关闭按钮的名称，`description` 渲染简短说明并关联到对话框。导入等操作期间可用 `dismissible={false}` 暂停用户关闭。动态切换对象或从菜单打开时可传入 `returnFocusTo`。`surface="glass"` 开启半透明虚化，默认表面为实底。
- `Group`、`Field`、`ObjectTitle`、`Toolbar` 和 `ListRow` 用留白与对齐组织内容。`Card outlined` 可显示轻描边；用 `CardAction` 提供覆盖卡片的主操作，辅助按钮放在并列的 `CardActions` 中。用 `Button selected` 展示选中底色，调用方可搭配 `aria-current` 或 `aria-pressed` 表达含义。
- `Button`、`IconButton`、`Input`、`SearchInput` 与 `ScrollArea` 用于局部操作与原生滚动。图标按钮和滚动区域需提供名称。

## 视觉来源

[产品约定与参考画板](./PRODUCT.md)收录了各组件对应的工作场景。

主题色来自苍渊·白垣 v1.1 锁定 Token。组件包内的 CSS 使用 `--mi-` 前缀，并把画布、文字、选中和焦点等角色映射到相应主题。普通控件和正文以 400 字重为主，标题优先 500。分组默认用间距，明确需要独立边界时才使用轻描边。展示页中的样本封面为按主题色绘制的线条图。

`Field` 通过 `renderControl` 传递标签、说明和错误的关联属性；原生输入快捷用法使用 `TextField`。`Field.className` 和 `TextField.fieldClassName` 设置字段根节点的类名，两者均可用 `classNames.label`、`classNames.description`、`classNames.error` 排列各部分。`TextField.className` 指向输入框。可在主题容器或局部分组覆盖 `--mi-av-control-h`，默认高度为 40px。

`Input` 和 `TextField` 默认使用四边框（`variant="outlined"`）。编辑紧凑参数或滑块旁的精确数值时，可用 `variant="underline"` 只显示底边。两种样式都支持键盘焦点和原生表单操作。

`Slider` 和 `Checkbox` 保留原生输入的键盘操作、表单行为与 ref，并使用主题样式。滑块通过 `min`、`max`、`step` 配置范围，使用 `value` 或 `defaultValue` 管理数值，`onChange` 提供原生输入事件。复选框通过 `checked` 或 `defaultChecked` 管理勾选状态。
