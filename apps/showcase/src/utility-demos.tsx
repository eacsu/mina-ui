import { useState } from 'react';
import {
  ActivityIndicator, Button, EventLog, FullscreenRegion, Input, ResponsiveSplitView,
  RevisionHistory, TaskProgress, Toolbar, type RevisionItem,
} from '@eacsu/mina-ui';

const types = ['读取', '验证', '归档'];
export function LogDemo() {
  const [events, set] = useState(() => Array.from({ length: 36 }, (_, i) => ({
    id: String(i + 1), receivedAt: Date.now() - (36 - i) * 1000,
    type: types[Math.floor(i / 2) % 3],
  })));
  const [active, select] = useState('1');
  return <>
    <Toolbar label="归档日志">
      <Button onClick={() => set(prev => [...prev, {
        id: String(prev.length + 1), receivedAt: Date.now(), type: '归档',
      }])}>追加归档事件</Button>
      <span>当前记录 {active}</span>
    </Toolbar>
    <EventLog events={events} categories={types.map(key => ({ key, label: key }))}
      activeId={active} onLocate={e => select(e.id)} renderEvent={e => '档案 ' + e.id} />
  </>;
}

export function ProgressDemo() {
  const [start, reset] = useState(Date.now);
  const [phase, set] = useState(1);
  const status = (['waiting','running','running','completed','failed','cancelled'] as const)[phase];
  return <>
    <TaskProgress title={['等待归档','正在验证','正在写入','归档完成','归档失败','已取消'][phase]}
      stages={[['1','验证文件'],['2','写入索引']]} current={String(phase)} startedAt={start}
      status={status} error={phase === 4 ? '索引写入失败' : undefined}
      onCancel={phase < 3 ? () => set(5) : undefined}
      onRetry={phase > 3 ? () => { reset(Date.now()); set(1); } : undefined} />
    <Toolbar label="模拟任务">
      <Button onClick={() => set(0)}>重新排队</Button>
      <Button disabled={phase >= 3} onClick={() => { reset(Date.now()); set(phase + 1); }}>下一阶段</Button>
      <Button disabled={phase >= 3} onClick={() => set(4)}>模拟失败</Button>
    </Toolbar>
  </>;
}

const versions: RevisionItem[] = ['项目纪要','设计评审纪要','冬季设计评审纪要'].slice(1).map((after,i) => ({
  revision: i + 1, actor: ['顾宁','林青'][i], at: '2026-12-1' + i + 'T10:00:00Z',
  before: i ? '设计评审纪要' : '项目纪要', after,
}));

export function HistoryDemo() {
  const [version, select] = useState(versions[1]);
  return <>
    <p role="status">版本 {version.revision} · {version.after}</p>
    <RevisionHistory items={versions} onSelect={select} />
  </>;
}

export function ActivityDemo() {
  const [index, set] = useState(0);
  return <>
    <p><ActivityIndicator viewers={['林青','顾宁']} before={versions[index].before}
      revision={index}>{versions[index].after}</ActivityIndicator></p>
    <Button onClick={() => set(1 - index)}>模拟标题更新</Button>
  </>;
}

export function FullscreenDemo() {
  return <FullscreenRegion title="编辑纪要">
    <h3>会议纪要</h3>
    <Input aria-label="草稿" placeholder="写下讨论结论" />
  </FullscreenRegion>;
}

export function SplitDemo() {
  const [name, select] = useState('设计评审');
  return <ResponsiveSplitView storageKey="mina-demo.ratio" breakpoint={680}
    primaryLabel="目录" secondaryLabel="详情"
    primary={<div>{['设计评审','项目周报','交付清单'].map(title =>
      <p key={title}><Button variant="ghost" selected={name === title} onClick={() => select(title)}>{title}</Button></p>)}</div>}
    secondary={<div style={{padding: 12}}><h3>{name}</h3><Input aria-label="备注" key={name} placeholder="添加备注" /></div>} />;
}
