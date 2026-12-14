import { useState } from 'react';
import { ChevronDown, Download, Ellipsis, Heart, Layers, Star } from 'lucide-react';
import {
  Avatar, Button, CardGrid, Dropdown, IconButton, Inspector, MetaList, ResourceCard, Slider,
  Toolbar, useMinaTheme, type CardGridProps,
} from '@eacsu/mina-ui';

const samples = [
  {
    owner: 'mina', title: 'waveform-archive', meta: ['语音识别', 'Parquet', '3.2K 行'],
    downloads: '4.2K', likes: 26, updated: '昨天更新',
  },
  {
    owner: 'ulang', title: 'longformMandarinSpeechRecognitionEvaluationSetWithHumanVerifiedTranscripts',
    meta: ['语音识别', 'WAV', '12K 行'], downloads: 416, likes: 8, updated: '3 天前更新',
  },
  {
    owner: '北岸', title: '声纹编码器 v2', meta: ['音频分类', null, '32M 参数'],
    downloads: 82, likes: 0, updated: '5 天前更新',
  },
];

export function ResourceDemo() {
  const { theme } = useMinaTheme();
  const logo = `/favicon-${theme === 'abyssus' ? 'dark' : 'light'}.svg`;
  const [width, setWidth] = useState(100);
  const [columns, setColumns] = useState<CardGridProps['columns']>('auto');
  const [gap, setGap] = useState<number>();
  const [saved, setSaved] = useState(false);
  const [details, setDetails] = useState<{ title: string; text: string }>();
  const archive = { title: '现场录音', text: '原始素材与导出片段分开存放，保留每次校对前的版本。' };
  const saveLabel = saved ? '取消收藏' : '收藏';
  return (
    <>
      <h2>模型与数据集</h2>
      <Toolbar label="网格设置">
        <label className="preview-width">
          宽度
          <Slider aria-label="目录宽度" min={30} max={100} step={5} value={width}
            aria-valuetext={`${width}%`} onChange={(e) => setWidth(e.target.valueAsNumber)} />
          <span>{width}%</span>
        </label>
        <Dropdown
          label="选择列数"
          trigger={<Button>列数 · {columns === 'auto' ? '自动' : columns}<ChevronDown /></Button>}
          items={(['auto', 1, 2, 3] as const).map((value) => ({
            id: String(value), label: value === 'auto' ? '自动' : `${value} 列`,
            onSelect: () => setColumns(value),
          }))}
        />
        <Dropdown
          label="选择间距"
          trigger={<Button>间距 · {gap === undefined ? '默认' : `${gap}px`}<ChevronDown /></Button>}
          items={[undefined, 8, 16, 24].map((value) => ({
            id: String(value), label: value === undefined ? '默认' : `${value}px`,
            onSelect: () => setGap(value),
          }))}
        />
      </Toolbar>
      <CardGrid
        className="preview-grid" role="group" aria-label="模型与数据集"
        columns={columns} gap={gap} style={{ width: `${width}%` }}
      >
        {samples.map((item) => (
          <ResourceCard
            key={item.title}
            leading={<Avatar name={item.owner} alt="" src={item.owner === 'mina' ? logo : undefined} />}
            owner={item.owner}
            title={item.title}
            meta={item.meta}
            stats={[
              { icon: <Download />, label: '下载', value: item.downloads },
              { icon: <Heart />, label: '喜欢', value: item.likes },
            ]}
            trailing={item.updated}
            onClick={() => setDetails({ title: item.title, text: item.meta.filter(Boolean).join(' · ') })}
          />
        ))}
      </CardGrid>
      <h2>合集</h2>
      <CardGrid maxColumns={2} role="group" aria-label="合集">
        <ResourceCard
          leading={<Avatar name="mina" src={logo} size={22} alt="" />}
          owner="mina" ownerPlacement="above" title="普通话语音评测"
          description="对照不同麦克风、录音环境和说话人条件下的识别结果。合集包含原始音频、人工校对的逐字稿、基线模型和每个版本的误差分析记录。"
          footer={<MetaList items={['12 个资源', '公开']} />}
        />
        <ResourceCard
          leading={<Avatar name="北岸" size={22} alt="" />}
          owner="北岸" ownerPlacement="above" title="环境声采集手册"
          description="从野外采样到标注归档的工作记录。"
          footer={<MetaList items={['6 个资源', '团队可见']} />}
        />
      </CardGrid>
      <h2>个人目录与独立操作</h2>
      <CardGrid maxColumns={2} role="group" aria-label="个人目录">
        <ResourceCard
          title={archive.title}
          meta={['音频', '48 kHz', '24 bit']}
          onClick={() => setDetails(archive)}
          stats={[{ icon: <Layers />, value: 18, label: '文件' }]}
          trailing="今天更新"
          actions={
            <>
              <IconButton label={saveLabel} aria-pressed={saved} onClick={() => setSaved(!saved)}>
                <Star fill={saved ? 'currentColor' : 'none'} />
              </IconButton>
              <Dropdown
                label="录音操作"
                trigger={<IconButton label="更多录音操作"><Ellipsis /></IconButton>}
                items={[
                  { id: 'details', label: '查看详情', onSelect: () => setDetails(archive) },
                  { id: 'save', label: saveLabel, onSelect: () => setSaved(!saved) },
                ]}
              />
            </>
          }
        />
        <ResourceCard
          href="#workbench" title="我的工作台" meta={[null, undefined, '']}
          description="打开资源目录，体验列表切换、搜索、筛选与收藏。"
        />
      </CardGrid>
      <Inspector title="资源详情" open={!!details} onOpenChange={(open) => { if (!open) setDetails(undefined); }}>
        <strong className="full-resource-name">{details?.title}</strong>
        <p>{details?.text}</p>
      </Inspector>
    </>
  );
}
