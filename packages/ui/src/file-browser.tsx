import type { ComponentPropsWithRef, ReactNode } from 'react';
import { Breadcrumb, type BreadcrumbItem } from './breadcrumb.js';
import { Loading } from './feedback.js';
import { FileTable, type FileEntry, type FileTableProps } from './file-table.js';
import { Button, SearchInput } from './primitives.js';

export interface FileBrowserProps extends Omit<ComponentPropsWithRef<'section'>, 'children'>,
  Pick<FileTableProps, 'entries' | 'renderActions' | 'formatSize'> {
  /** Root-relative directory, e.g. "" or "data/train". */
  path: string;
  rootLabel?: string;
  onPathChange: (path: string) => void;
  onOpenFile: (file: Extract<FileEntry, { type: 'file' }>) => void;
  /** The caller supplies entries matching this query, including any loaded pages. */
  query: string;
  onQueryChange: (query: string) => void;
  total?: number;
  branch?: ReactNode;
  toolbar?: ReactNode;
  summary?: ReactNode;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  /** Omit when there are no more pages. */
  onLoadMore?: () => void;
}

export function FileBrowser({
  path, rootLabel = '根目录', onPathChange, onOpenFile, entries, renderActions, formatSize,
  query, onQueryChange, total, branch, toolbar, summary, loading, error, onRetry, onLoadMore,
  className = '', ...props
}: FileBrowserProps) {
  const items: BreadcrumbItem[] = [{ label: rootLabel, onSelect: () => onPathChange('') }];
  let current = '';
  for (const label of path.split('/').filter(Boolean)) {
    const target = current ? current + '/' + label : label;
    items.push({ label, onSelect: () => onPathChange(target) });
    current = target;
  }

  return (
    <section aria-label="文件浏览器" className={`mi-file-browser ${className}`} {...props}>
      <div className="mi-file-toolbar">
        {branch}
        <Breadcrumb aria-label="目录路径" items={items} />
        <div className="mi-file-tools">
          {toolbar}
          <SearchInput aria-label="搜索当前目录" placeholder="搜索当前目录" value={query}
            onChange={event => onQueryChange(event.target.value)} />
        </div>
      </div>
      {summary != null && <div className="mi-file-summary">{summary}</div>}
      {entries.length > 0 && (
        <FileTable entries={entries} renderActions={renderActions} formatSize={formatSize}
          onOpen={entry => entry.type === 'directory' ? onPathChange(entry.path) : onOpenFile(entry)} />
      )}
      <div className="mi-file-status">
        {error ? <>
          <span role="alert">{error}</span>
          {onRetry && <Button onClick={onRetry}>重试</Button>}
        </> : loading ? <Loading label={entries.length ? '正在加载更多…' : '正在加载目录…'} /> : <>
          <span role="status">
            {entries.length
              ? total != null && total > entries.length ? `已显示 ${entries.length} / ${total} 项` : `${entries.length} 项`
              : query.trim() ? '没有匹配的文件' : '此目录为空'}
          </span>
          {onLoadMore && <Button variant="ghost" onClick={onLoadMore}>加载更多</Button>}
        </>}
      </div>
    </section>
  );
}
