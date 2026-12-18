import {
  Box, Download, File, FileArchive, FileAudio, FileImage, FileText, Folder,
} from 'lucide-react';
import type { ComponentPropsWithRef, ReactNode } from 'react';

interface EntryBase {
  /** Unique path relative to the root, without a trailing slash. */
  path: string;
  href?: string;
  icon?: ReactNode;
  badge?: ReactNode;
  commit?: ReactNode;
  updatedAt?: ReactNode;
}

export type FileEntry = EntryBase & (
  | { type: 'directory'; size?: never; downloadHref?: never }
  | { type: 'file'; size?: number; downloadHref?: string }
);

export interface FileTableProps extends Omit<ComponentPropsWithRef<'table'>, 'children'> {
  entries: readonly FileEntry[];
  /** Used for entries without an href. */
  onOpen?: (entry: FileEntry) => void;
  renderActions?: (entry: FileEntry) => ReactNode;
  formatSize?: (bytes: number) => string;
}

function entryIcon({ type, path }: FileEntry) {
  if (type === 'directory') return Folder;
  if (/\.(safetensors|pt|pth|onnx|ckpt|gguf|bin|h5)$/i.test(path)) return Box;
  if (/\.(zip|tar|gz|tgz|xz|7z|rar|zst)$/i.test(path)) return FileArchive;
  if (/\.(wav|flac|mp3|ogg|m4a|aac|opus)$/i.test(path)) return FileAudio;
  if (/\.(png|jpe?g|gif|webp|svg|avif|bmp)$/i.test(path)) return FileImage;
  if (/\.(md|txt|jsonl?|ya?ml|csv|tsv|toml|xml|py)$/i.test(path)) return FileText;
  return File;
}

function fileSize(bytes: number) {
  const units = ['B', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB'];
  let unit = 0;
  while (bytes >= 1024 && unit < units.length - 1) {
    bytes /= 1024;
    unit++;
  }
  return Number(bytes.toFixed(2)) + ' ' + units[unit];
}

export function FileTable({
  entries, onOpen, renderActions, formatSize = fileSize, className = '', ...props
}: FileTableProps) {
  return (
    <div className="mi-file-table-container">
      <table aria-label="文件列表" className={`mi-file-table ${className}`} {...props}>
        <thead>
          <tr>
            <th scope="col">名称</th>
            <th scope="col" className="mi-file-commit">最近提交</th>
            <th scope="col" className="mi-file-size">大小与下载</th>
            <th scope="col" className="mi-file-time">提交时间</th>
          </tr>
        </thead>
        <tbody>
          {entries.map(entry => {
            const name = entry.path.slice(entry.path.lastIndexOf('/') + 1);
            const Icon = entryIcon(entry);
            const label = <>
              <span aria-hidden="true" className="mi-file-icon">{entry.icon ?? <Icon />}</span>
              <span className="mi-file-text" dir="auto">{name}</span>
            </>;
            const nameProps = {
              className: 'mi-file-name', title: entry.path,
              'aria-description': entry.type === 'directory' ? '文件夹' : '文件',
            };
            return (
              <tr key={entry.path}>
                <th scope="row">
                  <div className="mi-file-identity">
                    {entry.href !== undefined ? <a {...nameProps} href={entry.href}>{label}</a>
                      : onOpen ? <button {...nameProps} type="button" onClick={() => onOpen(entry)}>{label}</button>
                      : <span {...nameProps}>{label}</span>}
                    {entry.badge != null && <span className="mi-file-badge">{entry.badge}</span>}
                  </div>
                </th>
                <td className="mi-file-commit">
                  <div className="mi-file-text" title={typeof entry.commit === 'string' ? entry.commit : undefined}>
                    {entry.commit ?? '—'}
                  </div>
                </td>
                <td className="mi-file-size">
                  <div className="mi-file-actions">
                    {entry.type === 'file' && <>
                      <span>{entry.size == null ? '—' : formatSize(entry.size)}</span>
                      {entry.downloadHref && <a href={entry.downloadHref} download={name}
                        className="mi-file-download" aria-label={'下载 ' + name} title={'下载 ' + name}>
                        <Download aria-hidden="true" />
                      </a>}
                    </>}
                    {renderActions?.(entry)}
                  </div>
                </td>
                <td className="mi-file-time"><div className="mi-file-text">{entry.updatedAt ?? '—'}</div></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
