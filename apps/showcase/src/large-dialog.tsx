import { useState } from 'react';
import { AudioLines, Columns2, Expand, Info, Search } from 'lucide-react';
import {
  Button, Checkbox, Dialog, DialogSplit, Field, Group, ObjectTitle, Popover, RangeSlider,
  ScrollArea, SearchInput, Select, Slider, Tabs, TextField, type RangeValue,
} from '@eacsu/mina-ui';

interface ResourceInfo {
  name: string;
  id: string;
  type: string;
  detail: string;
}

const clips = [
  '雨后街道', '江畔晚风', '林间鸟鸣', '站台广播', '清晨集市', '车窗细雨',
  '港口汽笛', '公园长椅', '山间溪流', '巷口脚步', '沙滩海浪', '屋檐落雨',
].map((name, index) => ({
  name, id: 'field-' + String(index + 1).padStart(2, '0') + '.wav', type: '现场录音',
  detail: '12 秒双声道录音，原始采样率 48 kHz，位深 24 bit。',
}));

export function ResourceDetailDialog({ resource, onClose, returnFocusTo }: {
  resource?: ResourceInfo;
  onClose: () => void;
  returnFocusTo?: HTMLElement | null;
}) {
  return (
    <Dialog title="资源详情" open={!!resource} onOpenChange={next => { if (!next) onClose(); }}
      width={960} height={600} mobileFullscreen returnFocusTo={returnFocusTo}
      footer={<Button onClick={onClose}>完成</Button>}>
      {resource && <Tabs label="资源详情" items={[
        { value: 'overview', label: '概览', content: (
          <dl className="detail-rows">
            <div><dt>名称</dt><dd>{resource.name}</dd></div>
            <div><dt>资源标识</dt><dd>{resource.id}</dd></div>
            <div><dt>类型</dt><dd>{resource.type}</dd></div>
            <div><dt>说明</dt><dd>{resource.detail}</dd></div>
          </dl>
        ) },
        { value: 'history', label: '版本记录', content: (
          <dl className="detail-rows">
            {Array.from({ length: 18 }, (_, i) => (
              <div key={i}>
                <dt>v{18 - i}</dt>
                <dd>{resource.name} · {['复核资源说明', '更新索引', '修订标签'][i % 3]}</dd>
              </div>
            ))}
          </dl>
        ) },
      ]} />}
    </Dialog>
  );
}

const settings = {
  clip: 0, name: '现场采样', gain: 0, range: [2, 10] as RangeValue, grid: true,
  channel: '立体声', rate: '48', depth: '24',
};
type Settings = typeof settings;
type Mode = 'search' | 'detail' | 'xl' | 'fullscreen';

function WavePreview({ draft, choose }: { draft: Settings; choose: (index: number) => void }) {
  const { clip, gain, grid, channel, range: [start, end] } = draft;
  const source = clips[clip];
  const bars = Array.from({ length: 192 }, (_, i) => {
    const phase = (i + clip * 13) / 12;
    const envelope = 0.15 + 0.5 * Math.sin(phase) ** 4 + 0.26 * Math.cos(phase * 2.1) ** 2;
    const level = Math.min(77, 85 * envelope * (0.64 + 0.36 * Math.sin(i * 19)) * 10 ** (gain / 20));
    return <path key={i} d={`M${i * 3 + 1.5} ${80 - level}v${2 * level}`}/>;
  });
  return (
    <div className="clip-preview">
      <ObjectTitle title={source.name} meta={source.id + ' · ' + channel} />
      <svg viewBox="0 0 576 160" preserveAspectRatio="none" role="img"
        aria-label={`${source.name}，增益 ${gain} dB，选取 ${start} 至 ${end} 秒`}>
        {grid && Array.from({ length: 13 }, (_, i) => (
          <path key={i} d={`M${i * 48} 0v160`} stroke="var(--mi-border)" />
        ))}
        <rect x={start * 48} width={(end - start) * 48} height="160" fill="var(--mi-selected)" />
        <g stroke="var(--mi-accent-strong)" strokeWidth="1.8">{bars}</g>
      </svg>
      <div className="clip-times">{[0, 3, 6, 9, 12].map(t => <small key={t}>{t} s</small>)}</div>
      <div className="clip-choices">
        <h3>录音片段</h3>
        {clips.map((item, i) => (
          <Button key={item.id} variant="ghost" aria-pressed={clip === i} selected={clip === i}
            onClick={() => choose(i)}>
            <AudioLines aria-hidden="true" />{item.name}<small>{item.id}</small>
          </Button>
        ))}
      </div>
      <Field className="clip-picker" label="录音片段" renderControl={props => (
        <Select {...props} value={String(clip)} onValueChange={value => choose(Number(value))}
          options={clips.map((item, i) => ({ value: String(i), label: item.name }))} />
      )} />
    </div>
  );
}

function Parameters({ draft, update }: { draft: Settings; update: (patch: Partial<Settings>) => void }) {
  const duration = draft.range[1] - draft.range[0];
  const kb = duration * Number(draft.rate) * Number(draft.depth) / 8 * (draft.channel === '立体声' ? 2 : 1);
  return (
    <div className="clip-parameters">
      <Group title="采样设置">
        <TextField label="方案名称" variant="underline" value={draft.name}
          onChange={e => update({ name: e.target.value })} />
        <Field label="声道" renderControl={props => (
          <Select {...props} options={['立体声', '单声道'].map(value => ({ label: value, value }))}
            value={draft.channel} onValueChange={channel => update({ channel })} />
        )} />
        <Field label={`增益（${draft.gain} dB）`} renderControl={props => (
          <Slider {...props} min={-12} max={12} value={draft.gain}
            onChange={e => update({ gain: e.target.valueAsNumber })} />
        )} />
        <div>
          <span>截取范围{duration
            ? `（${draft.range[0]} – ${draft.range[1]} 秒）`
            : <span role="alert" data-tone="danger">（请选取一段录音）</span>}
          </span>
          <RangeSlider label="截取范围" max={12} step={0.5} value={draft.range}
            onValueChange={range => update({ range })} />
        </div>
        <label className="example-actions"><Checkbox checked={draft.grid}
          onChange={e => update({ grid: e.target.checked })} />显示秒刻度线</label>
      </Group>
      <Group title="输出参数">
        <Field label="采样率" renderControl={props => (
          <Select {...props} options={['16', '24', '44.1', '48'].map(value => ({ label: value + ' kHz', value }))}
            value={draft.rate} onValueChange={rate => update({ rate })} />
        )} />
        <Field label="位深" renderControl={props => (
          <Select {...props} options={['16', '24'].map(value => ({ label: value + ' bit', value }))}
            value={draft.depth} onValueChange={depth => update({ depth })} />
        )} />
        <div className="example-actions">
          <span>预计大小 {kb.toFixed(1)} kB</span>
          <Popover label="估算方法" trigger={<Button variant="ghost">如何计算</Button>}>
            <div className="overlay-options">按时长、声道数、采样率和位深计算未压缩的音频数据大小，不计文件头。</div>
          </Popover>
        </div>
      </Group>
    </div>
  );
}

export function LargeDialogDemo() {
  const [mode, setMode] = useState<Mode>();
  const [query, setQuery] = useState('');
  const [saved, setSaved] = useState(settings);
  const [draft, setDraft] = useState(saved);
  const matches = clips.filter(item => (item.id + item.name).includes(query.trim().toLowerCase()));
  const close = () => setMode(undefined);
  function edit(next: 'xl' | 'fullscreen') {
    setDraft(saved);
    setMode(next);
  }
  return (
    <div className="large-dialog-demo">
      <ObjectTitle title={saved.name} meta={`${clips[saved.clip].name} · ${saved.rate} kHz · ${saved.depth} bit`} />
      <div className="example-actions">
        <Button variant="primary" onClick={() => edit('xl')}><Columns2 />双栏参数编辑</Button>
        <Button onClick={() => edit('fullscreen')}><Expand />全屏工作区</Button>
        <Button onClick={() => { setQuery(''); setMode('search'); }}><Search />全局搜索</Button>
        <Button onClick={() => setMode('detail')}><Info />资源详情</Button>
      </div>
      <Dialog title="全局搜索" width={864} scroll="body" open={mode === 'search'}
        onOpenChange={next => { if (!next) close(); }}>
        <div className="clip-finder">
          <SearchInput aria-label="搜索录音" placeholder="查找录音名称或文件名" value={query}
            onChange={e => setQuery(e.target.value)} />
          <ScrollArea label="搜索结果">
            {!matches.length && <p>没有匹配的录音。</p>}
            {matches.map(item => (
              <Button key={item.id} variant="ghost" onClick={() => {
                setSaved({ ...saved, clip: clips.indexOf(item) });
                close();
              }}>
                <AudioLines />{item.name}<small>{item.id}</small>
              </Button>
            ))}
          </ScrollArea>
        </div>
      </Dialog>
      <ResourceDetailDialog resource={mode === 'detail' ? clips[saved.clip] : undefined} onClose={close} />
      <Dialog title={mode === 'fullscreen' ? '全屏工作区' : '双栏参数编辑'}
        size={mode === 'fullscreen' ? 'fullscreen' : 'xl'} open={mode === 'xl' || mode === 'fullscreen'}
        onOpenChange={next => { if (!next) close(); }}
        footer={<>
          <Button onClick={close}>取消</Button>
          <Button variant="primary" disabled={!draft.name.trim() || draft.range[0] === draft.range[1]}
            onClick={() => { setSaved({ ...draft, name: draft.name.trim() }); close(); }}>应用</Button>
        </>}>
        <DialogSplit primaryLabel="录音预览" secondaryLabel="参数设置" ratio={mode === 'fullscreen' ? '2:1' : '3:2'}
          primary={<WavePreview draft={draft} choose={clip => setDraft({ ...draft, clip })} />}
          secondary={<Parameters draft={draft} update={patch => setDraft({ ...draft, ...patch })} />} />
      </Dialog>
    </div>
  );
}
