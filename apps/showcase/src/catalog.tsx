import { LogDemo, ProgressDemo, HistoryDemo, ActivityDemo, FullscreenDemo, SplitDemo } from './utility-demos';
import { SidebarDemo } from './sidebar-demo';
import { useId, useRef, useState, useSyncExternalStore, type ChangeEvent, type CSSProperties } from 'react';
import {
  AlignHorizontalJustifyStart,
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  Ellipsis,
  FolderOpen,
  Layers,
  LayoutGrid,
  List,
  MenuSquare,
  AppWindow,
  Columns2,
  Trash2,
  MessageSquare,
  PanelRight,
  PanelRightOpen,
  ListFilter,
  Bell,
  MessageCircleQuestion,
  LoaderCircle,
  PanelTop,
  Palette,
  RotateCcw,
  Rows3,
  TextCursorInput,
} from 'lucide-react';
import {
  ToastProvider,
  Avatar,
  Button,
  Card,
  CardAction,
  CardActions,
  CardDescription,
  CardFooter,
  CardHeader,
  CardMeta,
  CardTitle,
  Checkbox,
  ContextMenu,
  Dialog,
  ConfirmDialog,
  Popover,
  Dropdown,
  Field,
  Group,
  IconButton,
  IconStat,
  Inspector,
  Input,
  ListRow,
  MetaList,
  ObjectTitle,
  RangeSlider,
  ScrollArea,
  SearchInput,
  Slider,
  Tabs,
  TabNav,
  ViewSwitcher,
  TextField,
  Toolbar,
  TopBar,
  ThemeProvider,
  ThemeToggle,
  useMinaTheme,
  type MenuAction,
  type NavigationSection,
  type Surface,
} from '@eacsu/mina-ui';
import { Mark, ThemeSample } from './identity';
import { DrawerDemo, SelectDemo, ToastDemo, TooltipDemo, LoadingDemo } from './overlay-examples';
import { LargeDialogDemo } from './large-dialog';
import { FileDemo } from './file-demo';
import { ContentDemo } from './content-demo';
import { ResourceDemo } from './resource-demo';

const entries = [
  {
    slug: 'themes',
    group: '设计基础',
    title: '表面与主题',
    icon: Palette,
    desc: '选择白垣或苍渊，预览整套组件的底色、文字与交互状态。',
  },
  {
    slug: 'topbar',
    group: '导航',
    title: '全局顶栏',
    icon: PanelTop,
    desc: '在页面顶栏移动鼠标，观察分组切换时面板下沿的升降。下方示例展示自定义导航，缩窄窗口可切换为菜单。',
  },
  {
    slug: 'tabs',
    group: '导航',
    title: '横向标签',
    keywords: 'Tabs TabNav ViewSwitcher 视图切换 路由导航',
    icon: AlignHorizontalJustifyStart,
    desc: '用下划线或文字颜色标记当前视图。聚焦标签后，可以用左右方向键切换。',
  },
  {
    slug: 'menus',
    group: '浮层',
    title: '菜单与右键',
    icon: MenuSquare,
    desc: '在对象上点右键，或打开更多菜单。两种入口提供相同的操作。',
  },
  {
    slug: 'popover', group: '浮层', title: '气泡面板', icon: MessageSquare,
    keywords: 'Popover 弹层',
    desc: '在触发按钮旁调整显示选项。点击外部或按 Esc 收起，勾选结果会保留。',
  },
  {
    slug: 'dialog', group: '浮层', title: '对话框', icon: AppWindow,
    keywords: 'Dialog 模态 弹窗',
    desc: '编辑样本名称，或在对话框中展开命名提示。按 Esc 只关闭最上层。',
  },
  {
    slug: 'large-dialog', group: '浮层', title: '大型对话框', icon: Columns2,
    keywords: 'DialogSplit 双栏 参数编辑 全屏 搜索 资源详情',
    desc: '试着在预览旁调整录音参数。宽屏时两栏分别滚动，窄屏时上下排列，操作按钮始终可见。',
  },
  {
    slug: 'confirm', group: '浮层', title: '确认对话框', icon: Trash2,
    keywords: 'ConfirmDialog 删除 危险操作',
    desc: '删除前默认聚焦取消。试试模拟提交失败，查看错误提示并重试。',
  },
  {
    slug: 'split-view', title: '自适应分栏', group: '布局', icon: Columns2,
    keywords: 'ResponsiveSplitView', desc: '拖动分隔线调整宽度，双击复位。窄屏可切换目录和详情。',
  },
  {
    slug: 'fullscreen', title: '局部全屏', group: '布局', icon: PanelTop,
    keywords: 'FullscreenRegion', desc: '写下草稿，进入全屏后按 Esc 返回。',
  },
  {
    slug: 'event-log', title: '事件日志', group: '内容', icon: Rows3,
    keywords: 'EventLog', desc: '展开事件组，点击时间定位记录。向上滚动可暂停跟随。',
  },
  {
    slug: 'revision-history', title: '修订历史', group: '内容', icon: BookOpen,
    keywords: 'RevisionHistory', desc: '查看各次修改前后的差异，选择版本预览标题。',
  },
  {
    slug: 'task-progress', title: '任务进度', group: '反馈', icon: LoaderCircle,
    keywords: 'TaskProgress', desc: '推进归档任务，或模拟失败、取消与重试。',
  },
  {
    slug: 'activity', title: '协作状态', group: '反馈', icon: MessageSquare,
    keywords: 'ActivityIndicator', desc: '悬停或聚焦标题查看协作者，模拟其他人修改标题。',
  },
  {
    slug: 'sidebar', title: '伸缩边栏', group: '布局', icon: Columns2, keywords: 'Sidebar 侧栏 拖动 宽度',
    desc: '展开字段统计，拖动分隔线调整宽度，双击恢复。聚焦分隔线可使用方向键。',
  },
  {
    slug: 'drawer', title: '抽屉', group: '浮层', icon: PanelRightOpen, keywords: 'Drawer 侧栏 底部',
    desc: '从三个方向打开采集设置。可以更改来源后应用，或按 Esc 放弃这次编辑。',
  },
  {
    slug: 'select', title: '下拉选择器', group: '浮层', icon: ListFilter, keywords: 'Select 表单 选项',
    desc: '选择一个录音来源。用方向键浏览可用选项，按 Enter 确认，按 Esc 取消。',
  },
  {
    slug: 'toast', title: '消息提示', group: '浮层', icon: Bell, keywords: 'Toast 通知 反馈',
    desc: '连续发送四条消息，最多同时显示三条。鼠标停留或键盘聚焦时暂停计时。',
  },
  {
    slug: 'tooltip', title: '工具提示', group: '浮层', icon: MessageCircleQuestion, keywords: 'Tooltip 悬停 提示',
    desc: '将鼠标移到图标上或用 Tab 聚焦，查看操作说明。按 Esc 收起提示。',
  },
  {
    slug: 'loading', title: '加载状态', group: '浮层', icon: LoaderCircle, keywords: 'Loading 遮罩 加载中',
    desc: '刷新列表，观察行内提示和区域遮罩。加载时可以取消，列表原有的位置会保留。',
  },
  {
    slug: 'inspector',
    group: '浮层',
    title: '检查器',
    icon: PanelRight,
    desc: '在当前对象旁查看属性。试试实底与半透明虚化两种表面。',
  },
  {
    slug: 'cards',
    group: '内容',
    title: '卡片与列表',
    icon: Layers,
    desc: '观察普通分组、带边界的独立对象与可操作卡片的差别。',
  },
  {
    slug: 'content-list',
    group: '内容',
    title: '内容列表',
    keywords: 'ContentList ContentListItem 文章 资源 索引',
    icon: List,
    desc: '按分类浏览采集档案。悬停时留意行底线，点击标题或整行查看详情。',
  },
  {
    slug: 'file-browser',
    group: '内容',
    title: '文件浏览器',
    keywords: 'FileBrowser FileTable Breadcrumb 文件表格 目录 路径 面包屑 下载 分支 仓库',
    icon: FolderOpen,
    desc: '切换仓库和分支，按文件名搜索当前目录。点击文件名查看信息，点击提交摘要查看记录。',
  },
  {
    slug: 'resources',
    group: '内容',
    title: '资源卡片',
    icon: LayoutGrid,
    desc: '调整目录宽度，查看不同列数下的标题与统计对齐效果。',
  },
  {
    slug: 'controls',
    group: '内容',
    title: '表单与工具栏',
    keywords: '双滑块 范围 滑条 区间 RangeSlider',
    icon: TextCursorInput,
    desc: '拖动两个滑块选择范围，或用方向键微调上下限。',
  },
  {
    slug: 'scroll',
    group: '内容',
    title: '滚动区域',
    icon: Rows3,
    desc: '横向、纵向都使用原生滚动。轨道融入底色，滑块随主题变化。',
  },
];
export const defaultEntry = entries[0].slug;

export function catalogSections(current?: string, emphasizeNavigation = false): NavigationSection[] {
  function group(label: string, slugs: string[], prominent = false) {
    const links = slugs.map(slug => {
      const entry = entries.find(item => item.slug === slug)!;
      return { label: entry.title, href: '#components/' + slug, current: slug === current };
    });
    return { label, prominent, links };
  }
  return [
    { id: 'basics', label: '基础与导航', groups: [
      group('导航', ['topbar', 'tabs'], emphasizeNavigation),
      group('布局', ['sidebar', 'split-view', 'fullscreen']),
      group('设计基础', ['themes']),
    ] },
    { id: 'overlays', label: '浮层与反馈', groups: [
      group('对话框与面板', ['dialog', 'large-dialog', 'confirm', 'drawer', 'inspector']),
      group('菜单与选择', ['menus', 'popover', 'select']),
      group('状态反馈', ['toast', 'tooltip', 'loading', 'task-progress', 'activity']),
    ] },
    { id: 'content', label: '内容与表单', groups: [
      group('内容展示', ['content-list', 'file-browser', 'cards', 'resources', 'event-log', 'revision-history']),
      group('表单与工具', ['controls', 'scroll']),
    ] },
  ];
}

const snippets: Record<string, string> = {
  'file-browser': `<FileBrowser rootLabel="语音数据集"
  path={path} onPathChange={openDirectory} onOpenFile={showFile}
  query={query} onQueryChange={searchDirectory}
  entries={results} total={total} loading={loading}
  error={error} onRetry={retry} onLoadMore={hasMore ? loadMore : undefined}
  branch={<BranchPicker />} summary={<LatestCommit />} />`,
  'content-list': `<ContentList aria-label="采集档案">
  <ContentListItem category="录音" meta={<time dateTime="2026-12-11">2026年12月11日</time>}
    title="入冬后的清晨港口" description="第一班渡轮靠岸时的汽笛。" onClick={openDetail} />
  <ContentListItem category="手记" title="采样窗口与模拟增益" href="/notes/sampling" />
</ContentList>`,
  themes: '<ThemeProvider storageKey="mina-ui:theme">\n  <App />\n</ThemeProvider>',
  topbar: `<TopBar sticky brand="Mina UI"
  sections={[{
    id: "components", label: "组件", groups: [
      { label: "导航", links: [
        { label: "全局顶栏", href: "#components/topbar", current: true },
        { label: "横向标签", href: "#components/tabs" }
      ] },
      { label: "内容", links: [{ label: "内容列表", href: "#components/content-list" }] }
    ]
  }]}
  links={[{ label: "工作台示例", href: "#workbench" }]} />`,
  tabs: '<Tabs label="对象视图" items={[\n  { value: "overview", label: "概览", content: <Overview /> },\n  { value: "files", label: "文件", content: <Files /> }\n]} />\n\n<TabNav label="档案页面" value={route} items={[\n  { value: "files", label: "文件", href: "/files", badge: <small>12</small> }\n]} />\n\n<ViewSwitcher variant="text" label="录音范围" items={scopes} value={scope} onValueChange={setScope} />',
  menus:
    '<ContextMenu label="对象操作" trigger={<button>样本记录</button>} items={actions} />\n<Dropdown label="对象操作" trigger={<Button>更多</Button>} items={actions} />',
  popover: '<Popover label="显示选项" trigger={<Button>显示选项</Button>}>\n  <label><Checkbox checked={showId} onChange={e => setShowId(e.target.checked)} />显示标识</label>\n</Popover>',
  dialog: '<Dialog title="编辑样本" open={open} onOpenChange={setOpen}\n  footer={<Button onClick={save}>保存</Button>}>\n  <TextField label="样本名称" value={name} onChange={e => setName(e.target.value)} />\n</Dialog>',
  'large-dialog': `<Dialog title="采样设置" size="xl" open={open} onOpenChange={setOpen}
  footer={<Button variant="primary" onClick={apply}>应用</Button>}>
  <DialogSplit primaryLabel="录音预览" secondaryLabel="参数设置"
    primary={<Preview />} secondary={<Settings />} />
</Dialog>`,
  confirm: '<ConfirmDialog title="删除样本？" description="删除后无法恢复。"\n  open={open} onOpenChange={setOpen} tone="danger"\n  confirmLabel="删除样本" onConfirm={removeSample} />',
  'split-view': `<ResponsiveSplitView primaryLabel="目录" secondaryLabel="详情" primary={<Index />} secondary={<Detail />} />`,
  'fullscreen': `<FullscreenRegion title="编辑纪要"><Input aria-label="草稿" /></FullscreenRegion>`,
  'event-log': `<EventLog events={events} activeId={selected} onLocate={event => select(event.id)} />`,
  'revision-history': `<RevisionHistory items={versions} onSelect={setVersion} />`,
  'task-progress': `<TaskProgress title="归档" status="running" startedAt={start} onCancel={cancel} />`,
  'activity': `<ActivityIndicator viewers={viewers} revision={revision} before={previous}>{title}</ActivityIndicator>`,
  sidebar: '<Sidebar id="stats" title="字段统计" open={open} onOpenChange={setOpen}><Statistics /></Sidebar>',
  drawer: '<Drawer title="采集设置" side="right" open={open} onOpenChange={setOpen}\n  footer={<Button onClick={apply}>应用</Button>}>\n  <Settings />\n</Drawer>',
  select: '<Select label="录音来源" name="source" value={source} onValueChange={setSource}\n  options={[{ value: "field", label: "现场录音" }, { value: "studio", label: "录音室" }]} />',
  toast: 'function SaveNotice() {\n  const notify = useToast()\n  return <Button onClick={() => notify({ tone: "success", title: "已保存" })}>发送提示</Button>\n}\n\n<ToastProvider limit={3}><SaveNotice /></ToastProvider>',
  tooltip: '<Tooltip content="添加到收藏" trigger={<IconButton label="收藏录音"><Heart /></IconButton>} />',
  loading: '<Loading active={pending} label="正在读取录音…">\n  <RecordingList />\n</Loading>',
  inspector:
    '<Inspector title="样本属性" open={open} onOpenChange={setOpen} surface="glass">\n  <ObjectTitle title="采样率" meta="48 kHz" />\n</Inspector>',
  cards:
    '<Card variant="flat">\n  <CardHeader>\n    <CardAction href="#workbench"><CardTitle>语音档案</CardTitle></CardAction>\n    <CardActions>{moreMenu}</CardActions>\n  </CardHeader>\n  <CardDescription>整理现场录音与校对结果。</CardDescription>\n  <CardFooter>昨天更新</CardFooter>\n</Card>',
  resources: `import { Avatar, CardGrid, ResourceCard } from '@eacsu/mina-ui'

<CardGrid minCardWidth={304} maxColumns={3}>
  <ResourceCard
    href="#workbench"
    leading={<Avatar name="mina" alt="" />}
    owner="mina"
    title="waveform-archive"
    meta={['语音识别', 'Parquet', '3.2K 行']}
    trailing="昨天更新"
  />
</CardGrid>`,
  controls: `import { Button, Group, RangeSlider, TextField, Toolbar } from '@eacsu/mina-ui'

<Group title="采样设置">
  <RangeSlider
    label="时长"
    min={0}
    max={60}
    defaultValue={[10, 45]}
    formatValue={seconds => seconds + ' 秒'}
    onValueChange={([min, max]) => console.log(min, max)}
  />
  <TextField label="记录名称" variant="underline" value={name} onChange={e => setName(e.target.value)} />
  <Toolbar label="记录操作"><Button onClick={save}>保存</Button></Toolbar>
</Group>`,
  scroll:
    '<ScrollArea label="样本记录" style={{ maxHeight: 240 }}>\n  {records.map(record => <ListRow key={record.id}>{record.name}</ListRow>)}\n</ScrollArea>',
};

function ThemeDemo() {
  const { theme } = useMinaTheme();
  const [workspace, setWorkspace] = useState('archive');
  const roles =
    theme === 'vallum'
      ? [
          ['画布', 'pale-stone', '石素', '#F8F7F2'],
          ['内容', 'ivory', '象牙', '#EEECE5'],
          ['轻强调', 'patina-mist', '雾青', '#DCE4E0'],
          ['主文字', 'ink-bone', '墨骨', '#252A2A'],
        ]
      : [
          ['画布', 'abyss', '深渊', '#080A0D'],
          ['内容', 'nocturne', '夜海', '#111820'],
          ['轻强调', 'forged-blue', '铸铁', '#273746'],
          ['主文字', 'starleaf', '星笺', '#E7EEF4'],
        ];
  return (
    <>
      <h2>主题预览</h2>
      <div className="theme-pair">
        <ThemeSample value="vallum" />
        <ThemeSample value="abyssus" />
      </div>
      <h2>工作区主题</h2>
      <Toolbar label="工作区选择">
        <Button onClick={() => setWorkspace('archive')}>档案工作区</Button>
        <Button onClick={() => setWorkspace('lab')}>实验工作区</Button>
      </Toolbar>
      <ThemeProvider storageKey={`mina-ui:workspace:${workspace}`} className="workspace-theme-preview">
        <Toolbar label="工作区主题预览">
          <ThemeToggle />
          <Input aria-label="工作区备注" placeholder="工作区备注" />
        </Toolbar>
      </ThemeProvider>
      <h2>当前配色</h2>
      <div className="role-list">
        {roles.map(([role, color, name, hex]) => (
          <div className="color-role" key={role}>
            <i style={{ background: `var(--mi-av-${color})` }} />
            <span>
              {role}
              <small>{name}</small>
            </span>
            <code>{hex}</code>
          </div>
        ))}
      </div>
    </>
  );
}
function HeaderDemo() {
  const [page, setPage] = useState('归档');
  const [showNavigation, setShowNavigation] = useState(true);
  const pages = ['归档', '设置'];
  const emphasize = useSyncExternalStore(watchHash, () => location.hash === '#components/topbar/prominent');
  return (
    <div className="embedded-header">
      <label className="choice-label nav-emphasis">
        <Checkbox checked={emphasize} onChange={e => {
          location.hash = e.target.checked ? '#components/topbar/prominent' : '#components/topbar';
        }} />
        强调顶栏「基础与导航」中的导航组
      </label>
      <label className="choice-label">
        <Checkbox
          checked={showNavigation}
          onChange={(event) => setShowNavigation(event.target.checked)}
        />
        显示档案导航
      </label>
      <TopBar
        brand={<><Mark />档案室</>}
        navigation={showNavigation ? (
          <nav aria-label="档案导航">
            <Toolbar label="档案页面">
              {pages.map((label) => (
                <Button
                  key={label}
                  variant="ghost"
                  aria-current={label === page ? 'page' : undefined}
                  onClick={() => setPage(label)}
                >
                  {label}
                </Button>
              ))}
            </Toolbar>
          </nav>
        ) : undefined}
        mobileNavigation={showNavigation ? (
          <Dropdown
            label="档案导航"
            trigger={<Button>切换档案页面</Button>}
            items={pages.map((label) => ({ id: label, label, onSelect: () => setPage(label) }))}
          />
        ) : undefined}
        themeControl={null}
      />
      <div className="mini-page">
        <ObjectTitle title={page} meta={page === '归档' ? '样本记录与版本' : '工作区偏好'} />
      </div>
    </div>
  );
}
function watchHash(sync: () => void) {
  window.addEventListener('hashchange', sync);
  return () => window.removeEventListener('hashchange', sync);
}
function TabDemo() {
  const [textOnly, setTextOnly] = useState(false);
  const variant = textOnly ? 'text' : 'underline';
  const route = useSyncExternalStore(watchHash, () => location.hash.split('/')[2] || 'files');
  const [scope, setScope] = useState('all');
  const records = [
    { value: 'overview', label: '概览' },
    { value: 'files', label: '文件', badge: <small>12</small> },
    { value: 'history', label: '提交记录' },
    { value: 'metadata', label: '元数据' },
    { value: 'settings', label: '设置', end: true },
  ];
  return (
    <>
      <label className="choice-label">
        <Checkbox checked={textOnly} onChange={event => setTextOnly(event.target.checked)} />
        仅用文字颜色标记选中项
      </label>
      <Tabs keepMounted variant={variant}
        label="对象视图"
        items={[
          {
            value: 'overview',
            label: '概览',
            content: <ObjectTitle title="声学样本集" meta="16 kHz · 单声道" />,
          },
          {
            value: 'files',
            label: '文件',
            content: <ObjectTitle title="field-recording.wav" meta="WAV · 18 秒" />,
          },
          {
            value: 'history',
            label: '版本',
            content: <ObjectTitle title="初始版本" meta="v1 · 1 个文件" />,
          },
        ]}
      />
      <h2>跨页导航</h2>
      <TabNav variant={variant} label="档案页面" value={route} items={records.map(item => ({ ...item, href: '#components/tabs/' + item.value }))} />
      <p>当前页面 · {records.find(item => item.value === route)?.label}</p>
      <h2>视图切换</h2>
      <ViewSwitcher variant={variant} label="录音范围" value={scope} onValueChange={setScope} items={[
        { value: 'all', label: '全部录音' }, { value: 'mine', label: '我管理的' },
        { value: 'shared', label: '与我共享', disabled: true },
      ]} />
      <p>{scope === 'all' ? '共 12 条录音' : '我管理的 4 条录音'}</p>
    </>
  );
}
function MenuDemo() {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState('');
  const items: MenuAction[] = [
    { id: 'favorite', label: saved ? '取消收藏' : '收藏', onSelect: () => setSaved(!saved) },
    { id: 'copy-name', groupLabel: '复制', label: '预览复制内容', shortcut: '名称', onSelect: (event) => {
      event.preventDefault();
      setCopied('样本记录');
    } },
    { id: 'copy-id', label: '预览复制内容', shortcut: '标识', onSelect: (event) => {
      event.preventDefault();
      setCopied('field-recording');
    } },
    { id: 'archive', separatorBefore: true, label: '归档', disabled: true, href: '#archive' },
  ];
  return (
    <div className="demo-menu">
      <ContextMenu
        items={items}
        label="样本操作"
        trigger={
          <button
            className="context-target"
            type="button"
            onClick={() => setSaved(!saved)}
            aria-label={saved ? '取消收藏样本记录' : '收藏样本记录'}
          >
            <BookOpen />
            <ObjectTitle title="样本记录" meta={saved ? '已收藏' : '未收藏'} />
          </button>
        }
      />
      <Dropdown
        label="样本操作"
        header={<ObjectTitle title="样本记录" meta="field-recording" />}
        items={items}
        trigger={
          <IconButton label="样本的更多操作">
            <Ellipsis />
          </IconButton>
        }
      />
      <span role="status">{copied && `复制内容 · ${copied}`}</span>
    </div>
  );
}
const surfaceNames = { solid: '实底', glass: '半透明虚化' };

function InspectDemo() {
  const [surface, setSurface] = useState<Surface>('glass');
  const [open, setOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  return (
    <>
      <Toolbar label="浮层示例">
        <div className="choice-label">
          <span>表面</span>
          <Dropdown
            label="表面"
            trigger={(
              <Button aria-label={`表面：${surfaceNames[surface]}`}>
                {surfaceNames[surface]}
                <ChevronDown aria-hidden="true" />
              </Button>
            )}
            items={(['solid', 'glass'] as const).map((choice) => ({
              id: choice,
              label: surfaceNames[choice],
              icon: <Check aria-hidden="true" style={{ visibility: choice === surface ? 'visible' : 'hidden' }} />,
              onSelect: () => setSurface(choice),
            }))}
          />
        </div>
        <Button onClick={() => setOpen(true)}>
          <PanelRight />
          查看样本属性
        </Button>
      </Toolbar>
      <Inspector
        title="样本属性"
        description="确认导入后将更新当前样本属性。"
        closeLabel="关闭样本属性"
        open={open}
        onOpenChange={setOpen}
        surface={surface}
        dismissible={!importing}
      >
        <Group title="音频">
          <ObjectTitle title="field-recording.wav" meta="48 kHz · 单声道 · 18 秒" />
          <Button onClick={() => setImporting(!importing)}>
            {importing ? '完成导入' : '模拟导入'}
          </Button>
        </Group>
      </Inspector>
    </>
  );
}
function FlatCardDemo() {
  const [broken, setBroken] = useState(false);
  const { theme } = useMinaTheme();
  return (
    <Group title="扁平卡片">
      <Card variant="flat">
        <CardHeader>
          <Avatar
            name="mina"
            alt="Mina 的头像"
            src={broken ? 'data:image/png;base64,AA==' : `/favicon-${theme === 'abyssus' ? 'dark' : 'light'}.svg`}
          />
          <CardAction asChild>
            <a href="#workbench"><CardTitle><ObjectTitle owner="mina" title="语音档案" /></CardTitle></a>
          </CardAction>
        </CardHeader>
        <CardDescription>整理现场录音与校对结果。点击卡片进入工作台。</CardDescription>
        <CardFooter><IconStat icon={<Layers />} label="版本" value={0} />昨天更新</CardFooter>
      </Card>
      <Card variant="flat">
        <CardHeader>
          <CardTitle reserveLines={false}>归档说明</CardTitle>
        </CardHeader>
        <CardMeta><MetaList items={['只读', null, ' ', '待复核', 0]} /></CardMeta>
      </Card>
      <label className="choice-label">
        <Checkbox checked={broken} onChange={(event) => setBroken(event.target.checked)} />
        模拟头像加载失败
      </label>
    </Group>
  );
}
function CardDemo() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [matrix, setMatrix] = useState('arbi');
  return (
    <div className="card-demo">
      <FlatCardDemo />
      <Group title="普通分组">
        <ListRow>
          <ObjectTitle title="采样率" meta="48 kHz" />
        </ListRow>
      </Group>
      <Card outlined>
        <ObjectTitle title="基线样本" meta="只读记录" />
      </Card>
      <Card outlined>
        <Toolbar label="现场样本操作">
          <CardAction aria-label="打开样本记录" onClick={() => setOpen(true)}>
            <ObjectTitle title="现场样本" meta="查看详情 →" />
          </CardAction>
          <CardActions>
            <Dropdown
              label="样本操作"
              trigger={<IconButton label="现场样本的更多操作"><Ellipsis /></IconButton>}
              items={[{
                id: 'favorite',
                label: saved ? '取消收藏' : '收藏',
                onSelect: () => setSaved(!saved),
              }]}
            />
          </CardActions>
        </Toolbar>
        {saved && <small role="status">已收藏现场样本</small>}
      </Card>
      <Toolbar label="矩阵选择">
        {['arbi', 'arbi-agc'].map((name) => (
          <Button
            key={name}
            variant="ghost"
            selected={matrix === name}
            aria-current={matrix === name ? 'true' : undefined}
            onClick={() => setMatrix(name)}
          >
            <ObjectTitle title={name} meta={name === 'arbi' ? '声学矩阵' : '自适应增益'} />
          </Button>
        ))}
      </Toolbar>
      <Inspector open={open} onOpenChange={setOpen} title="现场样本">
        <ObjectTitle title="时长" meta="18 秒" />
      </Inspector>
    </div>
  );
}
const compactCount = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
function formatParameters(tick: number) {
  // Cover five orders of magnitude without losing the small models at the left edge.
  return compactCount.format(235_100 * (27_800_000_000 / 235_100) ** (tick / 1000));
}

function FormDemo() {
  return (
    <>
      <form className="range-demo">
        <div className="range-heading">
          <h3>模型参数量</h3>
          <IconButton type="reset" label="重置范围"><RotateCcw /></IconButton>
        </div>
        <RangeSlider label="模型参数量" max={1000} name="parameters" formatValue={formatParameters} />
      </form>
      <ControlsDemo />
    </>
  );
}

const gainRange = { min: -12, max: 12, step: 1 };
const initialGain = { value: 0, text: '0', invalid: false };

function ControlsDemo() {
  const [name, setName] = useState('现场录音');
  const [interval, setIntervalValue] = useState('40');
  const [compact, setCompact] = useState(false);
  const [gain, setGain] = useState(initialGain);
  const gainUnitId = useId();
  const validInterval = interval.trim() !== '' && Number(interval) >= 10 && Number(interval) <= 100;
  const [saved, setSaved] = useState('');

  function changeGain({ currentTarget }: ChangeEvent<HTMLInputElement>) {
    const { value, valueAsNumber, validity } = currentTarget;
    const valid = validity.valid && Number.isInteger(valueAsNumber);
    setGain((previous) => ({
      value: valid ? valueAsNumber : previous.value,
      text: value,
      invalid: !valid,
    }));
  }

  return (
    <form
      className="form-demo"
      style={compact ? { ['--mi-av-control-h']: '32px' } as CSSProperties : undefined}
      onSubmit={(e) => {
        e.preventDefault();
        setSaved(name.trim());
      }}
    >
      <Group title="采样设置">
        <label className="choice-label">
          <Checkbox
            checked={compact}
            onChange={(event) => setCompact(event.target.checked)}
          />
          紧凑控件
        </label>
        <TextField
          label="记录名称"
          variant="underline"
          fieldClassName="record-name-field"
          className="record-name-input"
          required
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setSaved('');
          }}
        />
        <Field
          className="sampling-window"
          classNames={{
            label: 'sampling-window-label',
            description: 'sampling-window-help',
            error: 'sampling-window-error',
          }}
          label={<>采样窗口 <small>（ms）</small></>}
          description="允许范围为 10 到 100 毫秒。"
          error={validInterval ? undefined : '采样窗口须在 10 到 100 毫秒之间。'}
          renderControl={(props) => (
            <Input {...props} numberStyle="plain" type="number" min={10} max={100} required value={interval}
              onChange={(event) => setIntervalValue(event.target.value)} />
          )}
        />
        <Field
          label="模拟增益"
          description="用方向键微调增益。"
          describedBy={gainUnitId}
          error={gain.invalid ? `增益须为 ${gainRange.min} 到 ${gainRange.max} 之间的整数。` : undefined}
          renderControl={(props) => (
            <div className="gain-control">
              <Slider
                {...gainRange}
                aria-labelledby={props['aria-labelledby']}
                aria-describedby={props['aria-describedby']}
                aria-valuetext={`${gain.value} dB`}
                value={gain.value}
                onChange={changeGain}
              />
              <div className="gain-value">
                <Input {...props} {...gainRange} numberStyle="plain" type="number" required
                  value={gain.text} onChange={changeGain} />
                <span className="muted" id={gainUnitId}>dB</span>
              </div>
            </div>
          )}
        />
        <Toolbar label="记录操作">
          <Button type="submit" variant="primary" disabled={!name.trim() || !validInterval || gain.invalid}>
            保存
          </Button>
          <Button
            onClick={() => {
              setName('现场录音');
              setIntervalValue('40');
              setGain(initialGain);
              setSaved('');
            }}
          >
            重置
          </Button>
        </Toolbar>
        <span className="muted" role="status">
          {saved && '已保存 · ' + saved}
        </span>
      </Group>
    </form>
  );
}
function ScrollDemo() {
  return (
    <ScrollArea label="采样记录" className="scroll-demo">
      <table>
        <thead>
          <tr>
            {['记录标识', '文件名', '采样率', '声道', '格式'].map((s) => (
              <th key={s}>{s}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 36 }, (_, i) => (
            <tr key={i}>
              <td>{String(i + 1).padStart(3, '0')}</td>
              <td>recording-{i + 1}.wav</td>
              <td>48 kHz</td>
              <td>单声道</td>
              <td>PCM 16-bit</td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollArea>
  );
}
const demos = {
  themes: ThemeDemo,
  'content-list': ContentDemo,
  'file-browser': FileDemo,
  topbar: HeaderDemo,
  tabs: TabDemo,
  menus: MenuDemo,
  dialog: DialogDemo,
  'large-dialog': LargeDialogDemo,
  confirm: ConfirmDemo,
  popover: PopoverDemo,
  'split-view': SplitDemo,
  'fullscreen': FullscreenDemo,
  'event-log': LogDemo,
  'revision-history': HistoryDemo,
  'task-progress': ProgressDemo,
  'activity': ActivityDemo,
  sidebar: SidebarDemo,
  drawer: DrawerDemo,
  select: SelectDemo,
  toast: ToastDemo,
  tooltip: TooltipDemo,
  loading: LoadingDemo,
  inspector: InspectDemo,
  cards: CardDemo,
  resources: ResourceDemo,
  controls: FormDemo,
  scroll: ScrollDemo,
};

function Snippet({ code }: { code: string }) {
  const [status, setStatus] = useState('');
  const sample = useRef<HTMLElement>(null);
  async function copy() {
    try {
      if (!navigator.clipboard) throw new Error();
      await navigator.clipboard.writeText(code);
      setStatus('已复制');
    } catch {
      if (sample.current) {
        const range = document.createRange();
        range.selectNodeContents(sample.current);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      setStatus('请复制已选中的代码');
    }
  }
  return (
    <section className="snippet">
      <div>
        <h2>使用示例</h2>
        <span role="status">{status}</span>
        <IconButton label="复制使用示例" onClick={copy}>
          {status === '已复制' ? <Check /> : <Copy />}
        </IconButton>
      </div>
      <pre>
        <code ref={sample}>{code}</code>
      </pre>
    </section>
  );
}
export function Catalog({ slug }: { slug: string }) {
  const entry = entries.find((item) => item.slug === slug) ?? entries[0];
  const Demo = demos[entry.slug as keyof typeof demos];
  const wide = ['resources', 'content-list', 'file-browser', 'event-log', 'split-view'].includes(entry.slug);
  const [search, setSearch] = useState('');
  const filtered = entries.filter((e) =>
    (e.title + e.group + (e.keywords ?? '')).toLowerCase().includes(search.trim().toLowerCase()),
  );
  return (
    <div className={wide ? 'catalog catalog-wide' : 'catalog'}>
      <aside className="catalog-side">
        <h2>组件目录</h2>
        <SearchInput
          aria-label="查找组件"
          placeholder="查找组件"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <nav aria-label="组件目录">
          {[...new Set(filtered.map((e) => e.group))].map((group) => (
            <section key={group}>
              <h3>{group}</h3>
              {filtered
                .filter((e) => e.group === group)
                .map((e) => (
                  <a
                    href={'#components/' + e.slug}
                    key={e.slug}
                    aria-current={entry === e ? 'page' : undefined}
                  >
                    <e.icon />
                    {e.title}
                  </a>
                ))}
            </section>
          ))}
          {!filtered.length && <p>没有匹配的组件</p>}
        </nav>
      </aside>
      <main className="catalog-main">
        <div className="mobile-catalog">
          <Dropdown
            label="选择组件"
            trigger={
              <Button>
                <List />
                组件目录
                <ChevronDown />
              </Button>
            }
            items={entries.map((e) => ({ id: e.slug, label: e.title, href: '#components/' + e.slug }))}
          />
        </div>
        <article key={entry.slug}>
          <h1>{entry.title}</h1>
          <p className="intro">{entry.desc}</p>
          {entry.slug === 'themes' || wide ? (
            <Demo />
          ) : (
            <>
              <h2>交互预览</h2>
              <div className="component-preview">
                {entry.slug === 'toast' ? <ToastProvider><Demo /></ToastProvider> : <Demo />}
              </div>
            </>
          )}
          <Snippet code={snippets[entry.slug]} />
        </article>
      </main>
    </div>
  );
}

function PopoverDemo() {
  const [showId, setShowId] = useState(true);
  const [solid, setSolid] = useState(false);
  return (
    <div className="overlay-sample">
      <ObjectTitle title="现场样本" meta={showId ? 'field-recording' : undefined} />
      <Popover label="显示选项" surface={solid ? 'solid' : 'glass'} trigger={<Button>显示选项 <ChevronDown /></Button>}>
        <div className="overlay-options">
          <strong>显示选项</strong>
          <label><Checkbox checked={showId} onChange={e => setShowId(e.target.checked)} />显示标识</label>
          <label><Checkbox checked={solid} onChange={e => setSolid(e.target.checked)} />使用实底</label>
        </div>
      </Popover>
    </div>
  );
}

function DialogDemo() {
  const [name, setName] = useState('现场样本');
  const [draft, setDraft] = useState(name);
  const [open, setOpen] = useState(false);
  return (
    <div className="overlay-sample">
      <ObjectTitle title={name} meta="field-recording" />
      <Button onClick={() => { setDraft(name); setOpen(true); }}>编辑样本</Button>
      <Dialog title="编辑样本" open={open} onOpenChange={setOpen} footer={
        <>
          <Button onClick={() => setOpen(false)}>取消</Button>
          <Button variant="primary" disabled={!draft.trim()} onClick={() => { setName(draft.trim()); setOpen(false); }}>保存</Button>
        </>
      }>
        <TextField label="样本名称" value={draft} onChange={e => setDraft(e.target.value)} />
        <Popover label="命名提示" trigger={<Button variant="ghost">命名提示</Button>}>
          <div className="overlay-options">名称可以包含录音地点和日期，方便后续检索。</div>
        </Popover>
      </Dialog>
    </div>
  );
}

function ConfirmDemo() {
  const [open, setOpen] = useState(false);
  const [fail, setFail] = useState(false);
  const [removed, setRemoved] = useState(false);
  return (
    <div className="overlay-sample">
      <div className="overlay-options">
        <span role="status">{removed ? '已删除现场样本' : '现场样本'}</span>
        <label><Checkbox checked={fail} onChange={e => setFail(e.target.checked)} />模拟首次提交失败</label>
      </div>
      <Button onClick={() => removed ? setRemoved(false) : setOpen(true)}>{removed ? '恢复示例' : '删除样本'}</Button>
      <ConfirmDialog title="删除样本？" description="将从当前示例中移除「现场样本」。"
        open={open} onOpenChange={setOpen} tone="danger" confirmLabel="删除样本"
        onConfirm={async () => {
          await new Promise(resolve => setTimeout(resolve, 800));
          if (fail) {
            setFail(false);
            throw new Error('提交失败，样本仍保留。请重试。');
          }
          setRemoved(true);
        }} />
    </div>
  );
}
