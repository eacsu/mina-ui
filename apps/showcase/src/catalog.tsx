import { useId, useRef, useState, type ChangeEvent, type CSSProperties } from 'react';
import {
  AlignHorizontalJustifyStart,
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  Ellipsis,
  Layers,
  List,
  MenuSquare,
  PanelRight,
  PanelTop,
  Palette,
  Rows3,
  TextCursorInput,
} from 'lucide-react';
import {
  Button,
  Card,
  CardAction,
  CardActions,
  Checkbox,
  ContextMenu,
  Dropdown,
  Field,
  Group,
  IconButton,
  Inspector,
  Input,
  ListRow,
  ObjectTitle,
  ScrollArea,
  SearchInput,
  Slider,
  Tabs,
  TextField,
  Toolbar,
  TopBar,
  ThemeProvider,
  ThemeToggle,
  useMinaTheme,
  type MenuAction,
  type Surface,
} from '@eacsu/mina-ui';
import { Mark, ThemeSample } from './identity';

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
    desc: '品牌、页面导航与主题入口共享画布底色。缩窄窗口，导航会收进菜单。',
  },
  {
    slug: 'tabs',
    group: '导航',
    title: '横向标签',
    icon: AlignHorizontalJustifyStart,
    desc: '短下划线标记当前视图。聚焦标签后，可以用左右方向键切换。',
  },
  {
    slug: 'menus',
    group: '浮层',
    title: '菜单与右键',
    icon: MenuSquare,
    desc: '在对象上点右键，或打开更多菜单。两种入口提供相同的操作。',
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
    slug: 'controls',
    group: '内容',
    title: '表单与工具栏',
    icon: TextCursorInput,
    desc: '用间距组织字段，让操作的视觉分量跟随它的用途。',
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
const snippets: Record<string, string> = {
  themes: '<ThemeProvider storageKey="mina-ui:theme">\n  <App />\n</ThemeProvider>',
  topbar:
    '<TopBar sticky brand="Mina UI"\n  links={[{ label: "组件", href: "#components", current: true }]} />',
  tabs: '<Tabs label="对象视图" items={[\n  { value: "overview", label: "概览", content: <Overview /> },\n  { value: "files", label: "文件", content: <Files /> }\n]} />',
  menus:
    '<ContextMenu label="对象操作" trigger={<button>样本记录</button>} items={actions} />\n<Dropdown label="对象操作" trigger={<Button>更多</Button>} items={actions} />',
  inspector:
    '<Inspector title="样本属性" open={open} onOpenChange={setOpen} surface="glass">\n  <ObjectTitle title="采样率" meta="48 kHz" />\n</Inspector>',
  cards:
    '<Card outlined>\n  <CardAction onClick={openDetails}>打开样本</CardAction>\n  <CardActions>{moreMenu}</CardActions>\n</Card>',
  controls:
    '<Group title="采样设置">\n  <TextField label="记录名称" variant="underline" value={name} onChange={e => setName(e.target.value)} />\n  <Toolbar label="记录操作"><Button onClick={save}>保存</Button></Toolbar>\n</Group>',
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
  return (
    <div className="embedded-header">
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
function TabDemo() {
  return (
    <Tabs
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
  );
}
function MenuDemo() {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState('');
  const items: MenuAction[] = [
    { id: 'favorite', label: saved ? '取消收藏' : '收藏', onSelect: () => setSaved(!saved) },
    { id: 'copy-name', label: '预览复制内容', shortcut: '名称', onSelect: (event) => {
      event.preventDefault();
      setCopied('样本记录');
    } },
    { id: 'copy-id', label: '预览复制内容', shortcut: '标识', onSelect: (event) => {
      event.preventDefault();
      setCopied('field-recording');
    } },
    { id: 'archive', label: '归档', disabled: true, href: '#archive' },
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
function CardDemo() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [matrix, setMatrix] = useState('arbi');
  return (
    <div className="card-demo">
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
  topbar: HeaderDemo,
  tabs: TabDemo,
  menus: MenuDemo,
  inspector: InspectDemo,
  cards: CardDemo,
  controls: ControlsDemo,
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
  const [search, setSearch] = useState('');
  const filtered = entries.filter((e) => (e.title + e.group).includes(search.trim()));
  return (
    <div className="catalog">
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
          {entry.slug === 'themes' ? (
            <Demo />
          ) : (
            <>
              <h2>交互预览</h2>
              <div className="component-preview">
                <Demo />
              </div>
            </>
          )}
          <Snippet code={snippets[entry.slug]} />
        </article>
      </main>
    </div>
  );
}
