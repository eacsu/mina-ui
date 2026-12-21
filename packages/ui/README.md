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

提供全局顶栏、主题切换、横向标签、菜单与右键菜单、实底与虚化检查器、卡片、列表、面包屑、文件浏览器、表单、工具栏和滚动区域。仓库根目录运行 `pnpm dev` 可查看中文交互展厅。

主题按钮左键切换明暗，右键开关跟随系统。跟随系统时，右键恢复原先的手动主题，左键选择原先手动主题的另一种。首次跟随且没有手动记录时，以当时的系统明暗为基准。键盘可用 `Shift+F10` 或菜单键开关跟随系统。传入 `storageKey` 可保存偏好和上次使用的手动主题，受控应用使用 `preference` 和 `onPreferenceChange`。

菜单项需要稳定的 `id` 和动作。可使用 `onSelect(event)` 中的 `event.preventDefault()` 保持菜单打开。检查器使用 `closeLabel` 自定义关闭名称，`description` 渲染并关联简短的对话框说明，`dismissible={false}` 暂停用户关闭。

顶栏可传 `links` 快速生成导航，或者通过 `navigation`、`mobileNavigation`、`themeControl` 替换各区域。

`Field` 通过 `renderControl` 传递标签、说明和错误的关联属性；原生输入快捷用法使用 `TextField`。`Field.className` 和 `TextField.fieldClassName` 设置字段根节点的类名，两者均可用 `classNames.label`、`classNames.description`、`classNames.error` 排列各部分。`TextField.className` 指向输入框。可在主题容器或局部分组覆盖 `--mi-av-control-h`，默认高度为 40px。

`Input` 和 `TextField` 默认使用四边框（`variant="outlined"`）。可用 `variant="underline"` 只显示 1px 底边，聚焦时底线提亮，在 `aria-invalid="true"` 时使用错误色。

数字输入可用 `numberStyle="plain"` 水平居中并隐藏浏览器的步进按钮，方向键仍可调节数值。下划线数字输入默认采用该样式。鼠标在已聚焦且可编辑的数字输入上时，垂直滚轮按步长调节数值，页面停留在原处。`step="any"` 时，滚轮只暂停页面滚动。

`Slider` 和 `Checkbox` 保留原生输入的键盘操作、表单行为与 ref，并使用主题样式。滑块通过 `min`、`max`、`step` 配置范围，使用 `value` 或 `defaultValue` 管理数值，`onChange` 提供原生输入事件。复选框通过 `checked` 或 `defaultChecked` 管理勾选状态。

可操作卡片使用 `CardAction` 和并列的 `CardActions`。按钮用 `selected` 显示选中配色，按用途传入 `aria-current` 或 `aria-pressed`。

## 双滑块范围选择器

`RangeSlider` 和 `Slider` 共用主题配色、2 像素轨道和直径 12 像素的空心圆环。单滑块标出起点到当前值的范围，双滑块标出两个端点之间的范围。

```tsx
import { RangeSlider } from '@eacsu/mina-ui'

export function DurationFilter() {
  return (
    <RangeSlider
      label="音频时长"
      name="duration"
      min={0}
      max={60}
      step={0.5}
      defaultValue={[10, 45]}
      formatValue={(n) => n + ' 秒'}
      onValueChange={([low, high]) => console.log(low, high)}
    />
  )
}
```

上下限可以重合，不能交叉。点击轨道移动最近的滑块，重合时可向两侧重新拉开。按 Tab 在上下限间切换，方向键按步长调整，Home 和 End 移到当前滑块的可用边界。

- `label` 为两端提供读屏名称。`min`、`max` 和 `step` 默认为 0、100 和 1。设定正步长，`disabled` 禁用整个区间。
- `defaultValue` 设置初始范围，省略时选中全部，支持表单重置。受控模式使用 `value` 和 `onValueChange`，值类型为 `RangeValue`，即只读二元组 `[下限, 上限]`。
- `formatValue` 同时格式化两端文字和读屏提示。设置 `name` 后，`FormData.getAll(name)` 按上下限顺序返回原始数值字符串。展厅的模型示例使用 0 到 1000 的刻度，由应用换算为实际参数量。

## 内容列表

用 `ContentList` 和 `ContentListItem` 展示文章、版本记录或采集档案。默认使用紧凑排版（`density="compact"`），设置 `density="comfortable"` 可恢复原来的宽松字号和间距。列表容器宽度小于 640 像素时，分类和日期移到标题上方。悬停和键盘聚焦时，底线变色，行高保持不变。

```tsx
<ContentList aria-label="采集档案">
  <ContentListItem category="录音" meta={<time dateTime="2026-12-11">2026年12月11日</time>}
    title="清晨港口" description="第一班渡轮靠岸时的汽笛。"
    onClick={openDetail} actions={<Button onClick={save}>收藏</Button>} />
  <ContentListItem category="手记" title="采样参数" href="/notes/sampling" />
  <ContentListItem title="归档记录" description="内容只读。" />
</ContentList>
```

`title` 必填。使用 `href` 创建整行链接，可加 `external` 在新窗口打开。使用 `onClick` 执行操作。两者互斥，省略时为只读行。将额外操作放在 `actions`，避免嵌套可点击元素。

## 文件浏览器

`FileBrowser` 组合目录路径、搜索、文件表格和分页状态。组件通过回调通知应用切换目录、更新搜索或打开文件。应用负责提供已筛选、已排序的当前目录条目，并处理路由、权限、请求和分页。根路径使用空字符串，子路径形如 `data/train`。

```tsx
import { useState } from 'react'
import { FileBrowser, type FileEntry } from '@eacsu/mina-ui'

const tree: FileEntry[] = [
  { type: 'directory', path: 'data', commit: '划分训练集' },
  { type: 'file', path: 'data/train.csv', size: 1024, downloadHref: '/raw/data/train.csv',
    commit: <a href="/commits/abc123">更新索引</a>, updatedAt: <time dateTime="2026-12-18">12 月 18 日</time> },
]

function Files() {
  const [path, setPath] = useState('')
  const [query, setQuery] = useState('')
  const entries = tree.filter(item => {
    const parts = item.path.split('/')
    const name = parts.pop()!
    return parts.join('/') === path && name.toLowerCase().includes(query.trim().toLowerCase())
  })
  return <FileBrowser rootLabel="数据集" branch="main" summary="更新索引"
    path={path} onPathChange={next => { setPath(next); setQuery('') }}
    entries={entries} query={query} onQueryChange={setQuery}
    onOpenFile={file => location.assign('/files/' + file.path.split('/').map(encodeURIComponent).join('/'))} />
}
```

- `branch`、`toolbar`、`summary` 分别放置分支选择器、目录操作和最新提交摘要。使用 `renderActions(entry)` 添加独立行操作。
- `entries` 包含已加载的各页，用唯一的根相对路径作为标识。通过 `total` 传入匹配总数，有下一页时提供 `onLoadMore`。首次请求时传空数组和 `loading`，追加请求保留已有条目。失败时传入 `error` 和 `onRetry`。
- `FileEntry` 可用 `icon` 覆盖默认文件图标，用 `badge` 标注文件。文件的 `size` 单位是字节，可用 `formatSize` 自定义显示。设置 `downloadHref` 后才显示下载入口。设置 `href` 时名称使用原生链接，优先于打开回调。
- 单独使用 `<FileTable entries={entries} onOpen={openEntry} />` 可省去目录工具栏。容器窄于 680px 时，提交与时间移至第二行。用 `<Breadcrumb items={[{ label: '首页', href: '/' }, { label: '数据集' }]} />` 可独立展示路径，父级也可使用 `onSelect` 回调。末项始终表示当前位置。

## 滚动条

`ThemeProvider` 自身、内部滚动区域和所属浮层使用透明轨道。苍渊的默认色与悬停色为 `#3A5268`、`#607D99`，白垣为 `#C7CDC8`、`#637774`。Chromium 与 WebKit 使用 6 像素滚动条。窄侧栏可设置 `--mi-scroll-radius: 2px`，默认圆角为 6 像素。Firefox 采用原生细滚动条并在悬停滚动区域时换色。强制颜色模式交由操作系统绘制。

## 卡片与资源目录

在已引入样式的 `ThemeProvider` 内使用下面的组件。两种主题共享排版和尺寸。资源数据、地址、权限、数字格式和相对时间由宿主提供。

### 直接展示资源

```tsx
import { Avatar, CardGrid, ResourceCard } from '@eacsu/mina-ui'
import { Download, Heart } from 'lucide-react'

export function Directory() {
  return (
    <CardGrid>
      <ResourceCard
        title="waveform-archive"
        owner="mina"
        leading={<Avatar name="mina" alt="" />}
        href="/datasets/mina/waveform-archive"
        meta={['语音识别', 'Parquet', '3.2K 行']}
        stats={[
          { icon: <Download />, label: '下载', value: '4.2K' },
          { icon: <Heart />, label: '喜欢', value: 0 },
        ]}
        trailing="昨天更新"
      />
    </CardGrid>
  )
}
```

上例使用 `lucide-react`，也可以传入项目自己的图标。

| 接口 | 说明 |
| --- | --- |
| `CardGrid` | 根据容器内容宽度排列。同一行等高，末行保留列宽。默认 `columns="auto"`、`minCardWidth={304}`、`maxColumns={3}`，可用宽度达到 624px、944px 时依次切换为两列、三列。 |
| `columns`、`gap` | 数字列数替代自动模式的上限，空间不足仍会降列。默认多列间距 16px、单列 12px，可用数字设置统一的像素间距。个人目录可设 `maxColumns={2}`。 |
| `title`、`owner`、`leading` | 必填名称，两行占位。所有者和前置头像或图标可省略。合集可传 `ownerPlacement="above"` 和 22px 头像，默认排列是 `inline`。 |
| `description`、`meta` | 描述最多两行。元数据传节点数组，自动跳过空值。 |
| `stats`、`trailing`、`footer` | 统计项传图标、唯一标签和数值。末端可放更新时间。传入自定义底部内容时覆盖统计与末端内容。 |
| `href`、`onClick`、`renderAction` | 三选一，分别用于原生链接、按钮和自定义主操作。省略全部时为只读卡片。 |
| `actions` | 独立的收藏按钮、更多菜单等。交互控件放在此处，避免被整卡点击区域覆盖。 |

接入路由时可传 `renderAction={(title) => <CardAction asChild><Link to={path}>{title}</Link></CardAction>}`。子组件需要接收并透传样式、原生事件和 ref。要使用右键菜单，可让 `renderAction` 返回 `ContextMenu`，用包含标题的 `CardAction` 作为其 `trigger`，同时在 `actions` 提供键盘和触屏入口。

### 自由组合

```tsx
import {
  Button, Card, CardAction, CardActions, CardDescription, CardFooter,
  CardHeader, CardMeta, CardTitle, MetaList, ObjectTitle,
} from '@eacsu/mina-ui'

export function Recording({ save }: { save: () => void }) {
  return (
    <Card variant="flat">
      <CardHeader>
        <CardAction href="/archive">
          <CardTitle><ObjectTitle owner="mina" title="录音档案" /></CardTitle>
        </CardAction>
        <CardActions><Button onClick={save}>收藏</Button></CardActions>
      </CardHeader>
      <CardDescription lines={1}>按说话人和采样率归档。</CardDescription>
      <CardMeta><MetaList items={['WAV', null, '48 kHz']} /></CardMeta>
      <CardFooter>今天更新</CardFooter>
    </Card>
  )
}
```

- `Card` 默认及 `outlined` 样式保持原样。扁平卡片使用透明底、1px 描边、3px 圆角。主操作悬停只提亮边框，键盘聚焦显示整卡轮廓。
- `CardAction` 默认为原生按钮，传入 `href` 时使用原生链接。每张卡片放一个主操作，与 `CardActions` 并列。外层滚动区应为焦点轮廓预留 4px。
- `CardTitle` 默认 `lines={2}`、`reserveLines={true}`，短标题也占 48px。传入 `reserveLines={false}` 可按实际行数排版。`CardDescription` 默认最多两行，支持 `lines`。
- `ObjectTitle` 保留原有 `title` 和 `meta`，可选 `owner` 和 `separator`。省略所有者会同时隐藏分隔符。
- `Avatar` 默认 24px，支持 `size`。缺少 `src`、加载中或失败时，依次使用 `fallback`、`name` 首字符或问号。已在正文显示名称时，使用 `alt=""` 避免重复朗读。
- `MetaList` 默认以居中点分隔，支持 `separator`，忽略空字符串、纯空白、布尔值、`null` 和 `undefined`，保留数字零。`IconStat` 通过 `label` 和 `value` 提供完整的可访问名称。

## 菜单与浮层

将触发器和面板放在同一个 `ThemeProvider` 下。浮层通过主题内的 Portal 渲染，嵌套主题会沿用最近一层配色。`Loading` 直接在所在区域展示。

| 组件 | 用法 |
| --- | --- |
| `Dropdown`、`ContextMenu` | 传 `label`、可接收 ref 的 `trigger` 和 `items`。可用 `header` 显示账户信息，通过条目的 `groupLabel`、`separatorBefore` 和 `tone="danger"` 组织操作。 |
| `Popover` | 用 `label` 标明用途，内容放在 `children`。支持 `open` 与 `onOpenChange` 受控使用，或用 `defaultOpen` 设置初始状态。`side` 和 `align` 决定优先位置，空间不足时自动避让。 |
| `Dialog` | 传 `open`、`onOpenChange`、`title` 和内容。`description` 提供说明，`footer` 放操作。`size` 的 sm、md、lg、xl 对应 420、560、720、1120 像素，fullscreen 占满视口。用 `busy` 暂停交互，或用 `dismissible={false}` 禁止用户关闭。 |
| `DialogSplit` | 在对话框正文中组合两个有名称的区域。宽屏时两栏分别滚动，窄屏时上下排列，共用正文滚动区。 |
| `ConfirmDialog` | 必填标题、说明和 `onConfirm`，用 `open` 与 `onOpenChange` 控制开关。默认聚焦取消，遮罩不能关闭。异步操作成功后请求关闭，失败会保留面板并展示错误，请抛出适合用户阅读的错误信息。 |
| `Inspector` | 适用于持续查看或调整对象属性。实底为默认值，玻璃表面保持原有的 14 像素模糊。 |
| `Drawer` | 用于有明确完成或取消操作的模态面板。共享标题、说明、操作区和关闭行为，尺寸可选 `sm`、`md` 或 `lg`。`side` 可选 `right`、`left`、`bottom`，默认从右侧打开。侧边默认 `sm`，底部占满可用宽度。 |
| `Select` | 用于表单单选。提供 `label` 或通过 `Field` 关联标签。`options` 每项包含唯一的非空字符串 `value`、`label` 和可选的 `disabled`。支持 `name`、`required`、`defaultValue`、受控的 `value` 与 `onValueChange`，传空字符串可清空。 |
| `Tooltip` | `content` 为简短说明。`trigger` 需转发事件、属性和 ref，图标按钮仍要提供可访问名称。默认在上方展示，支持 `side` 和 `delayDuration`。键盘聚焦时直接显示，悬停默认等待 350 毫秒。 |
| `Loading` | 只传 `label` 时显示行内状态。传入子元素时，`active` 控制遮罩和区域的 `inert`、`aria-busy`，默认为开启。将取消按钮放在区域外。 |
| `ToastProvider`、`useToast`、`Toast` | 在主题内挂载提供器。在后代组件中调用 `useToast()` 获取发送函数，或用 `Toast` 的 `open` 和 `onOpenChange` 自行控制单条消息。 |

菜单、选择列表和气泡默认使用无描边的毛玻璃表面，底色不透明度为 80%，模糊半径为 24 像素。需要带描边的实底时指定 `surface="solid"`。强制颜色模式或浏览器不支持模糊时自动回退至带描边的实底。对话框和抽屉支持 `returnFocusTo`，适用于从会消失的菜单项打开的场景。

```tsx
<ConfirmDialog
  open={removing}
  onOpenChange={setRemoving}
  title="移除资源？"
  description="资源将从当前合集中移除，原仓库保持不变。"
  tone="danger"
  confirmLabel="移除"
  onConfirm={async () => { await removeEntry(id) }}
/>
```

### 大型对话框与双栏正文

编辑时需要同时查看预览和参数，可以在 `Dialog` 中直接放入 `DialogSplit`。将草稿保存在宿主组件里，取消时丢弃，应用后再保存。

```tsx
import { Button, Dialog, DialogSplit } from '@eacsu/mina-ui'

<Dialog title="采样设置" size="xl" open={open} onOpenChange={setOpen}
  footer={<>
    <Button onClick={() => setOpen(false)}>取消</Button>
    <Button variant="primary" onClick={apply}>应用</Button>
  </>}>
  <DialogSplit
    primaryLabel="录音预览" primary={<Preview />}
    secondaryLabel="采样参数" secondary={<Settings />}
    ratio="3:2"
  />
</Dialog>
```

- **尺寸**　`size` 默认是 `md`。非全屏时，`width` 和 `height` 可以用像素数值或 CSS 长度覆盖预设尺寸，例如 `width="90vw" height={600}`。视口每侧至少留 16 像素。`xl` 预设高度为 760 像素。
- **滚动**　指定 `height` 或使用 `xl`、`fullscreen` 时默认采用 `scroll="body"`，固定标题、说明和底部操作，仅滚动正文。其他情况默认使用 `scroll="dialog"`，整个弹窗一起滚动。可显式指定任一模式。
- **标签页**　内容长短差异大时，给对话框预设高度，将 `Tabs` 作为正文唯一的直接子组件。正文滚动模式下，标签栏固定，当前页的内容独立滚动。展厅的资源详情采用 `width={960} height={600} mobileFullscreen`，切换概览和版本记录时对话框保持原位。
- **全屏**　`size="fullscreen"` 始终铺满视口。`xl` 默认在视口宽度不超过 767 像素时全屏，可以用 `mobileFullscreen={false}` 保留边距。其他尺寸可以显式启用 `mobileFullscreen`。
- **分栏**　`primary` 和 `secondary` 接收 React 内容，`primaryLabel` 与 `secondaryLabel` 分别标注两个滚动区域。`ratio` 可选 `1:1`、`3:2`（默认）或 `2:1`。正文可用宽度低于 800 像素时，主区域在上、辅助区域在下。布局切换不会重新挂载内容。
- **焦点**　把触发按钮、对话框和其中的选择器放在同一主题下。按 Esc 可先关闭内层浮层，再关闭对话框。通过菜单打开时，使用 `returnFocusTo` 指向关闭后仍然存在的按钮。

### 抽屉中的表单与反馈

在 `ThemeProvider` 内放置 `<ToastProvider><SourceEditor /></ToastProvider>`。这个示例把选择保存在本地，重新打开时会恢复上次应用的值。

```tsx
import { useState } from 'react'
import { Button, Drawer, Field, Select, ToastProvider, useToast } from '@eacsu/mina-ui'

export function Example() {
  return <ToastProvider><SourceEditor /></ToastProvider>
}

function SourceEditor() {
  const [open, setOpen] = useState(false)
  const [source, setSource] = useState('field')
  const [draft, setDraft] = useState(source)
  const notify = useToast()
  function apply() {
    setSource(draft)
    setOpen(false)
    notify({ title: '采集设置已保存', tone: 'success' })
  }
  return <>
    <Button onClick={() => { setDraft(source); setOpen(true) }}>采集设置</Button>
    <Drawer title="采集设置" open={open} onOpenChange={setOpen}
      footer={<Button variant="primary" onClick={apply}>应用</Button>}>
      <Field label="录音来源" renderControl={props => (
        <Select {...props} value={draft} onValueChange={setDraft} options={[
          { value: 'field', label: '现场录音' },
          { value: 'studio', label: '录音室' },
        ]} />
      )} />
    </Drawer>
  </>
}
```

`notify({ title, description, tone, duration })` 返回关闭当前消息的函数，排队中的消息也可以取消。`tone` 支持 `info`、`success`、`warning`、`error`。提供器默认展示 4000 毫秒，传 `duration={0}` 可保持显示。悬停或聚焦时暂停计时，按 F8 可进入通知区。`limit` 默认为 3，按发送顺序补位，仅约束通过 `useToast` 发出的消息。

## 横向标签与导航

### 分组顶栏

```tsx
<TopBar sticky brand="Mina"
  sections={[{
    id: 'library', label: '资源', groups: [
      { label: '浏览', links: [{ label: '全部录音', href: '/clips', current: true }] },
      { label: '参考', links: [{ label: '使用手册', href: '/help', external: true }] },
    ],
  }]}
  links={[{ label: '工作台', href: '/app' }]}
/>
```

`sections` 按顺序生成栏目，使用稳定的 `id`。桌面端所有分组的链接默认等大（14px），只有需要突出重点时才在对应分组设置 `prominent: true`（24px）。`current` 标记当前页面，`external` 在新窗口打开。`links` 作为直达入口排在栏目后面。`navigation` 和 `mobileNavigation` 仍可分别替换桌面和移动导航。

分组顶栏在容器宽度不足 960 像素时切换为分级菜单。桌面端在同一栏目悬停 250 毫秒才打开或切换，快速划过保持原状。点击立即响应，离开导航区域 180 毫秒后关闭，切换栏目时面板下沿在 200 毫秒内过渡。左右方向键切换栏目，向下键进入第一条链接，Esc 收回面板。减少动态效果模式保留悬停等待，省略过渡动画。仅使用普通链接时保留原有的 600 像素断点和紧凑菜单。

### 选中样式

三种控件都接受 `variant="underline"`（默认）或 `variant="text"`。纯文字模式通过文字颜色过渡标记当前项，键盘焦点轮廓仍然可见。

同一页面的面板用 `Tabs`。默认卸载非活动内容。需要保留表单草稿时传入 `keepMounted`，隐藏面板中的订阅仍会运行。跨页面跳转用 `TabNav`，由当前路由决定 `value`。筛选或切换已存在的视图用 `ViewSwitcher`，由页面持有状态。

```tsx
<Tabs label="样本详情" keepMounted items={[
  { value: 'info', label: '概览', content: <Overview /> },
  { value: 'notes', label: '备注', content: <Notes /> }
]} />
<TabNav label="档案页面" value={page} items={[
  { value: 'all', label: '概览', href: '/archive' },
  { value: 'files', label: '文件', badge: <small>12</small>, asChild: true, children: <Link to="/archive/files" /> },
  { value: 'history', label: '历史', disabled: true },
  { value: 'settings', label: '设置', end: true, href: '/archive/settings' }
]} />
<ViewSwitcher variant="text" label="范围" value={scope} onValueChange={setScope} items={[
  { value: 'all', label: '全部' }, { value: 'mine', label: '我管理的' }
]} />
```

`asChild` 接收能透传 className、aria-current 和 children 的路由链接。文字来自 label，徽标放在 badge，末端入口用 end。Tabs 和 TabNav 的 actions 位于滚动区域外。选中线由组件绘制，业务样式仅调整容器布局。

### 伸缩边栏

在有高度的 flex 容器中将 `Sidebar` 放在主内容旁，给主内容设置 `flex: 1` 和 `min-width: 0`。左侧栏放在主内容前，设置 `side="left"`。关闭后宽度归零，内容保持挂载并退出焦点顺序。可用 `defaultOpen` 或 `open` 配合 `onOpenChange`，由 `SidebarToggle` 通过 `controls` 关联边栏的 `id`，`returnFocusTo` 指向触发按钮。

默认宽度 360，范围 280 到 600 像素。可传入 `width`、`onWidthChange`、`minWidth`、`maxWidth` 和 `defaultWidth`。方向键调整 10 像素，按住 Shift 调整 40 像素，Home 和 End 到达边界，双击或 Enter 复位。设 `resizable={false}` 固定宽度。窄屏可由应用切换为 Drawer。

## 日志、反馈与布局

展厅分别提供 event-log、revision-history、activity、task-progress、fullscreen 和 split-view 示例。语音复核示例移至 Mina Audio 展厅。从包主入口按需组合以下组件，沿用 ThemeProvider 与 styles.css。

- `EventLog` 接收带 id、type、receivedAt（毫秒）的事件列表。用 categories 和 category 分类，range 过滤时间，onLocate 跳到事件，activeId 反向定位。滚动离开末尾会暂停跟随。
- `TaskProgress` 接收 status、startedAt、stages、current 和 onRetry、onCancel，任务状态由应用管理。
- `ActivityIndicator` 用 viewers 提示当前观察者，用 before 与 revision 标示替换。`RevisionHistory` 用 items 展示版本和修改前后的内容。
- `FullscreenRegion` 包裹编辑器，切换全屏时保留挂载。`ResponsiveSplitView` 提供 primary、secondary 两个区域，用 storageKey 记忆宽度，双击分隔手柄恢复默认。自定义侧栏可直接使用 useSplitView。
