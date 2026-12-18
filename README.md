# Mina UI

Mina UI 是用于 React 19 项目的中文工作台组件库，提供苍渊与白垣双主题。仓库包含可独立运行的组件展厅和资源目录示例。示例通过公开包入口消费组件，数据与收藏状态均在浏览器内存中。

## 运行展厅

使用 Node.js 22.12 或更高版本和 pnpm 10.33。在本仓库根目录执行：

```bash
pnpm install --frozen-lockfile
pnpm dev
```

打开 [本地展厅](http://localhost:5173)。从顶栏的「基础与导航」「浮层与反馈」「内容与表单」或左侧目录浏览各组件的可操作示例和用法，从「工作台示例」体验搜索、类型筛选、卡片与列表切换、收藏和详情检查器。手机端从顶栏菜单进入。

## 横向标签与导航

在[全局顶栏](http://localhost:5173/#components/topbar)页面将指针依次移到三个栏目上，观察同一面板的下沿随内容高度升降。页面和背景虚化保持连续。用左右方向键切换栏目，按下方向键进入链接。手机端点击菜单进入分组，按返回或 Esc 逐层退出。

打开[横向标签](http://localhost:5173/#components/tabs)体验 Tabs、TabNav 和 ViewSwitcher。勾选「仅用文字颜色标记选中项」切换到纯文字样式。方向键切换面板，页面链接支持新窗口打开，视图开关保留页面状态。详见[导航用法](./packages/ui/README.md#横向标签与导航)。

## 双滑块范围选择器

进入[表单与工具栏](http://localhost:5173/#components/controls)，在「模型参数量」下拖动上下限、点击轨道或用方向键调节。右侧重置按钮恢复整个区间。示例使用对数刻度展示 235.1K 至 27.8B 的参数量，详见[RangeSlider 用法](./packages/ui/README.md#双滑块范围选择器)。

## 卡片与资源目录

- 打开[内容列表](http://localhost:5173/#components/content-list)，切换紧凑与宽松间距，对比普通行与悬停行的底线。按分类浏览、收藏、筛选和排序，切换列表和卡片后保留浏览状态。
- 在[文件浏览器](http://localhost:5173/#components/file-browser)中切换数据集和模型，进入目录、搜索文件、下载文本样本、加载更多或模拟错误后重试。示例使用本地数据，模型权重和音频等大文件仅展示元信息。详见[组件接口](./packages/ui/README.md#文件浏览器)。
- 在[卡片与列表](http://localhost:5173/#components/cards)对比普通分组、原有描边卡片和扁平卡片，勾选「模拟头像加载失败」验证首字符回退。
- 在[资源卡片](http://localhost:5173/#components/resources)调整目录宽度、列数和间距，查看模型、数据集、合集和个人资源的不同排列。切换顶栏主题可检查白垣和苍渊两套配色。
- 在[工作台示例](http://localhost:5173/#workbench)切换到「卡片视图」，通过卡片、右键或更多菜单查看详情与收藏。按 Esc 关闭检查器后，焦点回到原资源。若资源已移出当前收藏列表，焦点回到搜索框。

现有的 `Card` 和 `Card outlined` 可以继续使用。新增目录优先用 `CardGrid` 和 `ResourceCard`，需要自定义结构时使用 `Card variant="flat"`。详见[组件包的卡片接口与组合示例](./packages/ui/README.md#卡片与资源目录)。在这些组件发布前，请用工作区依赖或本地打包文件验证。

## 构建和测试

```bash
pnpm build
pnpm test:types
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
pnpm add /workspace/libs/mina-ui/artifacts/eacsu-mina-ui-0.4.0-alpha.1.tgz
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

## 滚动区域

打开[滚动示例](http://localhost:5173/#components/scroll)，检查页面、目录和表格的滚动条。Chromium 和 WebKit 采用 6 像素宽度，Firefox 采用系统细滚动条。运行 `pnpm test scrollbars.spec.ts` 可验证 Chromium 实际绘制的颜色。

## 组合约定

- `ThemeProvider` 将主题、滚动条和弹层样式限定在容器内。偏好为 `system`、`vallum` 或 `abyssus`，默认跟随系统。`storageKey` 可按工作区记住偏好。宿主通过 `preference` 和 `onPreferenceChange` 受控管理，或用 `defaultPreference` 指定初始默认值。`useMinaTheme()` 返回偏好、解析后的 `theme`、手动切换基准 `manualTheme` 和 `setPreference`。每个主题容器拥有独立的弹层挂载点。
- `TopBar` 接受品牌、链接、搜索和业务动作，自带窄屏导航与主题控件。可通过 `navigation`、`mobileNavigation` 和 `themeControl` 分别替换对应区域，传入 `null` 可隐藏。未提供分组、链接和自定义导航时不会生成默认导航。顶栏跟随画布底色，吸顶时仍保持连续。`Tabs` 负责页内视图，支持键盘切换和下划线、纯文字两种样式。
- 顶栏主题按钮左键切换明暗，右键开关跟随系统。跟随系统时，右键恢复原先的手动主题，左键选择原先手动主题的另一种。键盘可用 `Shift+F10` 开关跟随系统。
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

### 浮层交互验证

- 在[菜单与右键](http://localhost:5173/#components/menus)用方向键选项，检查分组和禁用项。在[气泡面板](http://localhost:5173/#components/popover)切换实底与半透明表面。
- 打开[对话框](http://localhost:5173/#components/dialog)内的命名提示，按一次 Esc 收起提示，再按一次关闭对话框。焦点应回到编辑按钮。
- 打开[大型对话框](http://localhost:5173/#components/large-dialog)，在「全局搜索」选择录音，再用「双栏参数编辑」调整增益和截取范围。试着分别滚动左右栏，缩窄窗口后确认两栏上下排列且保留草稿。也可以直接打开「全屏工作区」。预览使用模拟波形，参数只在当前页面生效。详见[大型对话框与双栏正文](packages/ui/README.md#大型对话框与双栏正文)。
- 在「双栏参数编辑」中对比两种滑块的轨道和圆环。让两个端点重合，再拉开，检查校验提示出现和消失时下方控件的位置。打开「资源详情」切换概览和版本记录，确认桌面端高度保持 600 像素，窗口较矮时自动缩小，手机端全屏。滚动到最后一条记录时，标签和完成按钮仍应可见。
- 在[确认对话框](http://localhost:5173/#components/confirm)勾选模拟首次提交失败，核对提交、报错、重试期间对话框与两个按钮的位置。组件为错误预留一行，长消息可换行展开。
- 在[抽屉](http://localhost:5173/#components/drawer)中切换左侧、右侧和底部入口。展开[下拉选择器](http://localhost:5173/#components/select)，确认方向键会跳过禁用项，按 Esc 逐层关闭。
- 在[消息提示](http://localhost:5173/#components/toast)连续发送四条通知，关闭一条检查补位。用 Tab 查看[工具提示](http://localhost:5173/#components/tooltip)，在[加载状态](http://localhost:5173/#components/loading)刷新或取消加载。
- 在[工作台示例](http://localhost:5173/#workbench)通过“更多操作 → 完整资源详情”浏览概览和版本记录。选择“更多操作 → 编辑属性”，更改类型和说明并保存，再点击资源查看结果。修改、重命名和移除都只影响本页内存，刷新后恢复原始示例。完整属性见[组件包说明](packages/ui/README.md#菜单与浮层)。

### 待接入验证

Mina Charts 实验比较看板的「面板设置」仍随标签内容改变高度。桌面端同一窗口下，「数据」「分组」「显示」「表达式」四页实测分别为 810、486、675、589 像素。接入新版 `Dialog` 时按编辑场景预设高度，检查切换四页时预览、标签和操作按钮是否保持原位，长表单能否独立滚动。
