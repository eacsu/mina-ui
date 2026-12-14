import { useEffect, useState } from 'react';
import { AudioLines, Check, Copy, Download, Heart, RefreshCw } from 'lucide-react';
import {
  Button, Checkbox, Drawer, Field, IconButton, Loading, ObjectTitle,
  Select, Tooltip, useToast, type DrawerProps, type ToastOptions,
} from '@eacsu/mina-ui';

const sources = [
  { value: 'field', label: '现场录音' },
  { value: 'studio', label: '录音室' },
  { value: 'archive', label: '历史归档', disabled: true },
  { value: 'remote', label: '远程访谈' },
];

export function SelectDemo() {
  const [value, setValue] = useState('');
  const [solid, setSolid] = useState(false);
  return (
    <form className="control-example" onSubmit={e => e.preventDefault()}>
      <Field label="录音来源" description="历史归档暂不可用" renderControl={props => (
        <Select {...props} name="source" placeholder="选择来源" surface={solid ? 'solid' : 'glass'}
          options={sources} value={value} onValueChange={setValue} />
      )} />
      <div className="example-actions">
        <label><Checkbox checked={solid} onChange={e => setSolid(e.target.checked)} />使用实底</label>
        <Button variant="ghost" disabled={!value} onClick={() => setValue('')}>清除选择</Button>
      </div>
      <Field label="采样率" renderControl={props => (
        <Select {...props} disabled defaultValue="48" options={[{ value: '48', label: '48 kHz' }]} />
      )} />
    </form>
  );
}

const directions = { right: '从右侧打开', left: '从左侧打开', bottom: '从底部打开' } as const;

export function DrawerDemo() {
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<NonNullable<DrawerProps['side']>>('right');
  const [source, setSource] = useState('field');
  const [draft, setDraft] = useState(source);
  return (
    <div className="control-example">
      <ObjectTitle title="采集设置" meta={sources.find(s => s.value === source)?.label} />
      <div className="example-actions">
        {(Object.keys(directions) as (keyof typeof directions)[]).map(direction => (
          <Button key={direction} onClick={() => {
            setDraft(source);
            setSide(direction);
            setOpen(true);
          }}>{directions[direction]}</Button>
        ))}
      </div>
      <Drawer title="采集设置" description="更改设置后，将用于下一批录音。"
        side={side} open={open} onOpenChange={setOpen} footer={<>
          <Button onClick={() => setOpen(false)}>取消</Button>
          <Button variant="primary" onClick={() => { setSource(draft); setOpen(false); }}>应用</Button>
        </>}>
        <Field label="录音来源" renderControl={props => (
          <Select {...props} options={sources} value={draft} onValueChange={setDraft} />
        )} />
      </Drawer>
    </div>
  );
}

const messages = [
  { tone: 'success', title: '已保存采集设置' },
  { tone: 'info', title: '正在整理样本', description: '可以继续浏览资源目录。' },
  { tone: 'warning', title: '有两条录音缺少标注' },
  { tone: 'error', title: '导出失败', description: '存储空间不足。请清理后重试。', duration: 0 },
] as const satisfies readonly ToastOptions[];

export function ToastDemo() {
  const notify = useToast();
  return (
    <div className="control-example">
      <div className="example-actions">
        {messages.map((message, i) => (
          <Button key={message.tone} onClick={() => notify(message)}>{['成功', '信息', '警告', '错误'][i]}</Button>
        ))}
        <Button variant="primary" onClick={() => messages.forEach(item => notify(item))}>连续发送</Button>
      </div>
      <small>前三类自动消失。错误消息会保留到手动关闭。</small>
    </div>
  );
}

export function TooltipDemo() {
  const [saved, setSaved] = useState(false);
  const [notice, setNotice] = useState('');
  return (
    <div className="control-example">
      <div className="overlay-sample">
        <ObjectTitle title="现场录音" meta="field-recording.wav" />
        <div className="example-actions">
          <Tooltip content={saved ? '从收藏中移除' : '添加到收藏'} trigger={
            <IconButton label="收藏录音" aria-pressed={saved} onClick={() => setSaved(!saved)}>
              <Heart fill={saved ? 'currentColor' : 'none'} />
            </IconButton>
          } />
          <Tooltip content="复制文件名" side="bottom" trigger={
            <IconButton label="复制名称" onClick={async () => {
              try {
                await navigator.clipboard.writeText('field-recording.wav');
                setNotice('已复制文件名');
              } catch {
                setNotice('请手动复制文件名 field-recording.wav');
              }
            }}><Copy /></IconButton>
          } />
          <Tooltip content="查看导出格式" trigger={
            <IconButton label="导出选项" onClick={() => setNotice('支持 WAV、FLAC 两种格式')}><Download /></IconButton>
          } />
        </div>
      </div>
      <span role="status">{notice}</span>
    </div>
  );
}

export function LoadingDemo() {
  const [active, setActive] = useState(false);
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = window.setTimeout(() => { setCount(value => value + 1); setActive(false); }, 2000);
    return () => window.clearTimeout(id);
  }, [active]);
  return (
    <div className="control-example">
      <div className="example-actions">
        <Button onClick={() => setActive(!active)}>
          <RefreshCw />{active ? '取消加载' : '刷新列表'}
        </Button>
        {active ? <Loading label="同步中…" /> : <span role="status">{count ? '列表已更新' : '就绪'}</span>}
      </div>
      <Loading active={active} label="正在读取录音…">
        {['field-001.wav', 'field-002.wav', 'field-003.wav'].map(name => (
          <div className="example-file" key={name}>
            <AudioLines /><span>{name}</span>{count > 0 && <Check aria-label="已同步" />}
          </div>
        ))}
      </Loading>
    </div>
  );
}
