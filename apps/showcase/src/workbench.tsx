import { useRef, useState } from 'react';
import {
  AudioLines,
  Box,
  Database,
  FileText,
  LayoutGrid,
  List,
  MoreHorizontal,
  PanelRight,
  Star,
} from 'lucide-react';
import {
  Button,
  Card,
  CardAction,
  CardActions,
  ContextMenu,
  Dropdown,
  IconButton,
  Inspector,
  ListRow,
  ObjectTitle,
  ScrollArea,
  SearchInput,
  Tabs,
  Toolbar,
  type MenuAction,
} from '@eacsu/mina-ui';

const resources = [
  {
    id: 'waveform-archive',
    name: '语音片段集',
    type: '数据集',
    detail: '以采样率和说话人分组的录音片段。',
    icon: AudioLines,
  },
  {
    id: 'baseline-asr',
    name: '转写基线模型',
    type: '模型',
    detail: '用于对照不同录音条件下的转写结果。',
    icon: Box,
  },
  {
    id: 'field-notes',
    name: '观测记录',
    type: '文档',
    detail: '记录样本选择与人工校对过程。',
    icon: FileText,
  },
  {
    id: 'evaluation-set',
    name: '评估样本',
    type: '数据集',
    detail: '用于比较模型输出的固定样本集合。',
    icon: Database,
  },
  {
    id: 'speaker-encoder',
    name: '声纹编码器',
    type: '模型',
    detail: '将说话人片段转换成特征向量。',
    icon: Box,
  },
  {
    id: 'annotation-guide',
    name: '标注手册',
    type: '文档',
    detail: '摘录、校对和保存语音标注的操作说明。',
    icon: FileText,
  },
];
type Resource = (typeof resources)[number];
export function Workbench() {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('全部');
  const [cards, setCards] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<Resource>();
  const [tab, setTab] = useState('all');
  const origin = useRef<HTMLElement | null>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const matches = resources.filter(
    (r) =>
      (type === '全部' || r.type === type) &&
      (tab === 'all' || favorites.has(r.id)) &&
      [r.name, r.id, r.type].some((text) =>
        text.toLowerCase().includes(query.trim().toLowerCase()),
      ),
  );
  function toggle(id: string) {
    if (selected?.id === id && tab === 'saved' && favorites.has(id)) {
      origin.current = searchInput.current;
    }
    setFavorites((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  function inspect(item: Resource) {
    origin.current = document.getElementById('resource-' + item.id);
    setSelected(item);
  }
  function actions(item: Resource): MenuAction[] {
    return [
      { id: 'details', label: '查看详情', icon: <PanelRight />, onSelect: () => inspect(item) },
      {
        id: 'favorite',
        label: favorites.has(item.id) ? '取消收藏' : '收藏',
        icon: <Star />,
        onSelect: () => toggle(item.id),
      },
    ];
  }
  const body = (
    <>
      <Toolbar label="筛选和视图">
        <SearchInput
          ref={searchInput}
          aria-label="搜索资源"
          placeholder="搜索名称或标识"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Dropdown
          label="筛选类型"
          trigger={<Button>类型 · {type}</Button>}
          items={['全部', '数据集', '模型', '文档'].map((label) => ({
            id: label,
            label,
            onSelect: () => setType(label),
          }))}
        />
        <span className="toolbar-spacer" />
        <IconButton label="列表视图" aria-pressed={!cards} onClick={() => setCards(false)}>
          <List />
        </IconButton>
        <IconButton label="卡片视图" aria-pressed={cards} onClick={() => setCards(true)}>
          <LayoutGrid />
        </IconButton>
      </Toolbar>
      <small className="result-count" role="status">
        {matches.length} 个资源
      </small>
      {matches.length ? (
        <ScrollArea label="资源目录" className="resource-scroll">
          <div className={cards ? 'resource-grid' : ''}>
            {matches.map((item) => {
              const main = (
                <>
                  <item.icon />
                  <ObjectTitle title={item.name} meta={item.id} />
                </>
              );
              const OpenButton = cards ? CardAction : 'button';
              const opener = (
                <OpenButton
                  id={'resource-' + item.id}
                  className="resource-open"
                  onClick={() => inspect(item)}
                >
                  {main}
                </OpenButton>
              );
              const more = (
                <Dropdown
                  label="资源操作"
                  items={actions(item)}
                  trigger={
                    <IconButton label={item.name + '的更多操作'}>
                      <MoreHorizontal />
                    </IconButton>
                  }
                />
              );
              const row = (
                <ListRow>
                  <ContextMenu label="资源操作" items={actions(item)} trigger={opener} />
                  {favorites.has(item.id) && <Star aria-label="已收藏" className="favorited" />}
                  <span className="resource-type">{item.type}</span>
                  {cards ? <CardActions>{more}</CardActions> : more}
                </ListRow>
              );
              return cards ? (
                <Card key={item.id} outlined>
                  {row}
                </Card>
              ) : (
                <div key={item.id}>{row}</div>
              );
            })}
          </div>
        </ScrollArea>
      ) : (
        <div className="empty">
          <p>{tab === 'saved' && !favorites.size ? '还没有收藏的资源' : '没有匹配的资源'}</p>
          <Button
            onClick={() => {
              setQuery('');
              setType('全部');
              setTab('all');
            }}
          >
            查看全部资源
          </Button>
        </div>
      )}
    </>
  );
  return (
    <main className="workbench">
      <h1>资源目录</h1>
      <p className="intro">在本地示例中查找、查看和收藏资源。</p>
      <Tabs
        label="资源范围"
        value={tab}
        onValueChange={setTab}
        items={[
          { value: 'all', label: '全部资源', content: body },
          { value: 'saved', label: '已收藏', content: body },
        ]}
      />
      <Inspector
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelected(undefined);
        }}
        title={selected?.name ?? '资源详情'}
        surface="glass"
        returnFocusTo={origin.current}
      >
        {selected && (
          <div className="inspector-body">
            <ObjectTitle title={selected.type} meta={selected.id} />
            <p>{selected.detail}</p>
            <Button onClick={() => toggle(selected.id)}>
              <Star />
              {favorites.has(selected.id) ? '取消收藏' : '收藏'}
            </Button>
          </div>
        )}
      </Inspector>
    </main>
  );
}
