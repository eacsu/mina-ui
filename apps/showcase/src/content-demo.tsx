import { useState } from 'react';
import { ArrowUpRight, Bookmark, ChevronDown, LayoutGrid, List, SlidersHorizontal } from 'lucide-react';
import {
  Button, CardAction, CardGrid, Checkbox, ContentList, ContentListItem, Dropdown, IconButton,
  Popover, ResourceCard, ViewSwitcher,
} from '@eacsu/mina-ui';
import { ResourceDetailDialog } from './large-dialog';

const records = [
  { id: 'harbor', type: '录音', date: '2026-12-11', name: '入冬后的清晨港口',
    detail: '防波堤外的风声、第一班渡轮靠岸时的汽笛，以及缆绳在码头上拖动的声音。' },
  { id: 'field-notes', type: '手记', date: '2026-12-10', name: '在山谷里寻找回声的边界',
    detail: '沿河谷布置了三个录音点。比较同一声源经过岩壁反射后的时间差，可以听到河道转弯处的空间变化。' },
  { id: 'railway', type: '数据集', date: '2026-11-24', name: '城际列车沿线环境声',
    detail: '整理沿线六个车站的站台广播、制动声与候车厅底噪，保留不同时间段的原始录音和分段标注。' },
  { id: 'sampling', type: '手记', date: '2026-11-18', name: '采样窗口与模拟增益',
    detail: '在交互示例中调整窗口长度、输入增益和截取范围，比较不同参数的取值。', href: '#components/controls' },
  { id: 'forest', type: '录音', date: '2026-11-06', name: '松林里的风与鸟鸣',
    detail: '日出前的连续立体声采样，记录风穿过树冠时远近声场的变化。' },
  { id: 'rain', type: '数据集', date: '2026-10-23', name: '雨落在不同材质上的声音',
    detail: '按瓦片、木板和玻璃三种材质分组，每组提供小雨与阵雨样本。' },
];
const scopes = ['全部', '录音', '数据集', '手记'].map(value => ({ value, label: value }));
const orders = ['最新优先', '最早优先', '按标题'];

export function ContentDemo() {
  const [scope, setScope] = useState('全部');
  const [order, setOrder] = useState(orders[0]);
  const [saved, setSaved] = useState(['field-notes', 'rain']);
  const [onlySaved, setOnlySaved] = useState(false);
  const [comfortable, setComfortable] = useState(false);
  const [grid, setGrid] = useState(false);
  const [detail, setDetail] = useState<typeof records[number]>();
  const matches = records.filter(item => (scope === '全部' || item.type === scope) && (!onlySaved || saved.includes(item.id)))
    .sort((a, b) => order === '按标题' ? a.name.localeCompare(b.name, 'zh-CN')
      : order === '最早优先' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date));
  const entries = matches.map(item => {
    const marked = saved.includes(item.id);
    const actions = <IconButton label={'收藏' + item.name} aria-pressed={marked} onClick={() =>
      setSaved(marked ? saved.filter(id => id !== item.id) : [...saved, item.id])}>
      <Bookmark fill={marked ? 'currentColor' : 'none'} />
    </IconButton>;
    const date = <time dateTime={item.date}>{item.date.replace('-', '年').replace('-', '月')}日</time>;
    const common = { title: item.name, description: item.detail, actions };
    if (grid) {
      const { href } = item;
      const card = { ...common, meta: [item.type, date] };
      if (href) return <ResourceCard key={item.id} {...card} renderAction={title => (
        <CardAction href={href} target="_blank" rel="noopener noreferrer">
          {title}<ArrowUpRight aria-label="在新窗口打开" />
        </CardAction>
      )} />;
      return <ResourceCard key={item.id} {...card} onClick={() => setDetail(item)} />;
    }
    return <ContentListItem key={item.id} {...common} category={item.type} meta={date}
      {...(item.href ? { href: item.href, external: true } : { onClick: () => setDetail(item) })} />;
  });

  return (
    <div className="content-demo">
      <div className="content-tools">
        <ViewSwitcher label="内容分类" variant="text" items={scopes} value={scope} onValueChange={setScope} />
        <div className="content-actions">
          {!grid && <Button variant="ghost" aria-pressed={comfortable}
            onClick={() => setComfortable(value => !value)}>宽松间距</Button>}
          <Popover label="筛选内容" align="end" trigger={
            <Button variant="ghost" aria-pressed={onlySaved}>筛选<SlidersHorizontal /></Button>}>
            <label className="choice-label"><Checkbox checked={onlySaved}
              onChange={e => setOnlySaved(e.target.checked)} />仅看收藏</label>
          </Popover>
          <Dropdown label="排序方式" trigger={<Button variant="ghost">排序<ChevronDown /></Button>}
            items={orders.map(label => ({
              label, id: label, shortcut: order === label ? '当前' : undefined, onSelect: () => setOrder(label),
            }))} />
          <IconButton label="卡片视图" aria-pressed={grid} onClick={() => setGrid(true)}><LayoutGrid /></IconButton>
          <IconButton label="列表视图" aria-pressed={!grid} onClick={() => setGrid(false)}><List /></IconButton>
        </div>
      </div>
      {!entries.length ? <div className="empty-result">
        <p>这一类还没有收藏。</p>
        <Button onClick={() => setOnlySaved(false)}>清除筛选</Button>
      </div> : grid ? <CardGrid maxColumns={3}>{entries}</CardGrid>
        : <ContentList aria-label="采集档案" density={comfortable ? 'comfortable' : 'compact'}>{entries}</ContentList>}
      <ResourceDetailDialog resource={detail} onClose={() => setDetail(undefined)} />
    </div>
  );
}
