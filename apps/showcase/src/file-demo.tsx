import { useEffect, useState } from 'react';
import { ChevronDown, GitBranch, GitCommitHorizontal } from 'lucide-react';
import {
  Avatar, Button, Checkbox, Dialog, Dropdown, FileBrowser, Popover, ViewSwitcher, type FileEntry,
} from '@eacsu/mina-ui';

const repos = [
  { value: 'dataset', label: '数据集' },
  { value: 'model', label: '模型' },
];
const pageSize = 5;

function directory(path: string, commit: string): FileEntry {
  return { type: 'directory', path, commit };
}

function documentFile(path: string, commit: string, text: string): FileEntry {
  return {
    type: 'file', path, commit, size: new Blob([text]).size,
    downloadHref: 'data:text/plain;charset=utf-8,' + encodeURIComponent(text),
  };
}

const dataset: FileEntry[] = [
  directory('data', '按说话人划分训练集与验证集'),
  directory('reports', '补充质量检查报告'),
  documentFile('README.md', '记录语音采样规范', '# 电力电子语音数据集\n\n录音为 16 kHz 单声道，按说话人分组。\n'),
  documentFile('asr-audit.tsv', '校正术语转写', 'id\ttext\n001\t逆变器的开关频率\n002\t直流母线电压\n'),
  documentFile('ninna-dataset.yaml', '标记音频通道数', 'sample_rate: 16000\nchannels: 1\n'),
  documentFile('metadata.json', '更新采样信息', '{"language":"zh","sample_rate":16000}\n'),
  documentFile('errors.txt', '未发现标注错误', ''),
  directory('data/train', '添加训练音频'),
  directory('data/validation', '预留验证集'),
  documentFile('data/index.csv', '生成文件索引', 'path,duration\ntrain/001.flac,6.5\n'),
  { type: 'file', path: 'data/train/001.flac', size: 146994, commit: '去除开头静音' },
  { type: 'file', path: 'data/train/002.wav', size: 320044, commit: '统一采样率' },
  { type: 'file', path: 'reports/spectrogram.png', size: 81402, commit: '更新频谱分布' },
  { type: 'file', path: 'reports/audit.tar.gz' },
  documentFile('reports/power-electronics-reviewed-speech-clean-10h-train-val-v2-quality-checklist.csv',
    '更新逐句复核结果', 'id,reviewed\n001,true\n'),
];

const model: FileEntry[] = [
  directory('tokenizer', '整理分词器配置'),
  documentFile('config.json', '调整编码器层数', '{"hidden_size":768,"num_hidden_layers":12}\n'),
  { type: 'file', path: 'model.safetensors', size: 1232875008, badge: 'LFS', commit: '发布模型权重' },
  documentFile('README.md', '补充推理示例', '# 声学编码器\n\n输入为 16 kHz 单声道语音。\n'),
  documentFile('tokenizer/vocab.txt', '加入电力电子词汇', '逆变器\n变压器\n电容\n'),
];

function Commit({ title, id }: { title: string; id: string }) {
  return (
    <Popover label="提交记录" trigger={<button type="button" className="file-demo-link" title={title}>{title}</button>}>
      <strong>{title}</strong>
      <div className="file-demo-revision"><GitCommitHorizontal aria-hidden="true" />{id} · Ulang</div>
    </Popover>
  );
}

export function FileDemo() {
  const [repo, setRepo] = useState('dataset');
  const [branch, setBranch] = useState('main');
  const [path, setPath] = useState('');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(pageSize);
  const [detail, setDetail] = useState<FileEntry>();
  const [fail, setFail] = useState(false);
  const [request, setRequest] = useState<'first' | 'more' | null>(null);

  useEffect(() => {
    if (!request || fail) return;
    const timer = window.setTimeout(() => {
      if (request === 'more') setLimit(count => count + pageSize);
      setRequest(null);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [request, fail]);

  function navigate(next: string) {
    setPath(next);
    setQuery('');
    setLimit(pageSize);
    setRequest('first');
  }

  const isDataset = repo === 'dataset';
  const source = isDataset ? dataset : model;
  const draft = branch === 'dev';
  const files = draft ? [documentFile('CHANGELOG.md', '整理变更记录', '# 开发分支\n'), ...source] : source;
  const matches = files.filter(entry => {
    const split = entry.path.lastIndexOf('/');
    return entry.path.substring(0, split) === path &&
      entry.path.slice(split + 1).toLowerCase().includes(query.trim().toLowerCase());
  });
  const visible = request === 'first' ? [] : matches.slice(0, limit);
  const entries = visible.map(entry => {
    if (!entry.commit) return entry;
    const index = files.indexOf(entry);
    const day = 18 - index;
    const date = '2026-12-' + String(day).padStart(2, '0');
    return {
      ...entry,
      commit: <Commit title={String(entry.commit)} id={(0xf5bd191 - index * 5143778).toString(16)} />,
      updatedAt: <time title={date} dateTime={date}>{index === 0 ? '今天' : index + ' 天前'}</time>,
    };
  });

  return (
    <div className="file-demo">
      <div className="content-tools">
        <ViewSwitcher label="仓库类型" variant="text" items={repos} value={repo} onValueChange={value => {
          setRepo(value);
          setBranch('main');
          navigate('');
        }} />
        <label className="choice-label">
          <Checkbox checked={fail} onChange={event => {
            setFail(event.target.checked);
            setRequest('first');
          }} />
          模拟加载失败
        </label>
      </div>
      <FileBrowser
        rootLabel={isDataset ? '电力电子语音' : '声学编码器'}
        path={path} onPathChange={navigate} onOpenFile={setDetail}
        query={query} onQueryChange={value => {
          setQuery(value);
          setLimit(pageSize);
          if (request === 'more') setRequest(null);
        }}
        branch={<Dropdown label="切换分支" trigger={
          <Button><GitBranch aria-hidden="true" />{branch}<ChevronDown aria-hidden="true" /></Button>
        } items={['main', 'dev'].map(id => ({
          id, label: id, current: branch === id, onSelect: () => { setBranch(id); navigate(''); },
        }))} />}
        summary={<div className="file-demo-summary">
          <Avatar name="Ulang" size={22} />
          <strong>Ulang</strong>
          <Commit title={String(files[0].commit)} id="f5bd191" />
          <span className="file-demo-revision"><GitCommitHorizontal aria-hidden="true" />f5bd191</span>
        </div>}
        entries={entries} total={matches.length}
        loading={!!request && !fail} error={fail ? '目录加载失败' : undefined}
        onRetry={() => setFail(false)}
        onLoadMore={limit < matches.length ? () => setRequest('more') : undefined}
      />
      <Dialog title="文件信息" open={!!detail} onOpenChange={open => { if (!open) setDetail(undefined); }}>
        {detail && <div className="file-demo-detail">
          <strong>{detail.path}</strong>
          <span>{detail.size == null ? '大小未知' : detail.size.toLocaleString('zh-CN') + ' 字节'}</span>
          {detail.downloadHref
            ? <a href={detail.downloadHref} download={detail.path.split('/').pop()}>下载文件</a>
            : <span>展厅仅展示此文件的元信息。</span>}
        </div>}
      </Dialog>
    </div>
  );
}
