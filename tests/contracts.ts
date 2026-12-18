import type { MenuAction } from '../packages/ui/dist/index.js';

const actions: MenuAction[] = [
  { id: 'link', label: '同名', href: '#details' },
  { id: 'action', label: '同名', onSelect: (event) => event.preventDefault() },
  { id: 'disabled', label: '不可用', disabled: true },
];

// @ts-expect-error An enabled item needs a destination or an action.
const inert: MenuAction = { id: 'inert', label: '空动作' };
// @ts-expect-error An item needs its own stable identifier.
const anonymous: MenuAction = { label: '导航', href: '/' };
void [actions, inert, anonymous];

import type { FieldControlProps, FieldProps, InputProps, TextFieldProps } from '../packages/ui/dist/index.js';

const field: FieldProps = {
  label: '采样窗口',
  renderControl: (control: FieldControlProps) => control['aria-labelledby'],
};
const textField: TextFieldProps = { label: '名称', variant: 'underline', value: '档案', onChange: () => {} };
const input: InputProps = { type: 'number', numberStyle: 'plain', min: 0, ref: () => {} };
void [field, textField, input];

import type { CardProps, CardTitleProps, CardActionProps } from '../packages/ui/dist/index.js';

const legacy: CardProps = { outlined: true };
const flat: CardProps = { variant: 'flat' };
const title: CardTitleProps = { lines: 1, reserveLines: false };
const open: CardActionProps = { onClick: (event) => event.currentTarget.form?.reset() };
const link: CardActionProps = { href: '/details', target: '_blank' };
// @ts-expect-error The link destination belongs to the child when using asChild.
const mixed: CardActionProps = { href: '/', asChild: true, children: '名称' };
void [legacy, flat, title, open, link, mixed];

import type { AvatarProps, IconStatProps, MetaListProps, ObjectTitleProps } from '../packages/ui/dist/index.js';

const avatar: AvatarProps = { name: '音频档案', size: 22, fallback: '音' };
const owner: ObjectTitleProps = { title: 'archive', owner: 'mina', separator: ' / ' };
const metadata: MetaListProps = { items: ['音频', null, 0] as const };
const downloads: IconStatProps = { label: '下载', icon: '↓', value: 0 };
// @ts-expect-error Stats require an accessible label.
const unlabeled: IconStatProps = { icon: '↓', value: 0 };
void [avatar, owner, metadata, downloads, unlabeled];

import type { CardGridProps, ResourceCardProps } from '../packages/ui/dist/index.js';

const grid: CardGridProps = { columns: 'auto', minCardWidth: 304, maxColumns: 3, gap: 16 };
const resource: ResourceCardProps = {
  title: '样本', owner: 'mina', href: '/samples', meta: metadata.items, stats: [downloads],
};
const readOnly: ResourceCardProps = { title: '归档' };
const custom: ResourceCardProps = { title: '手册', renderAction: (title) => title };
// @ts-expect-error A resource has at most one primary action.
const ambiguous: ResourceCardProps = { title: '详情', href: '/details', onClick: () => {} };
// @ts-expect-error A custom action cannot also have a native address.
const conflicting: ResourceCardProps = { title: '详情', renderAction: (title) => title, href: '/' };
void [grid, resource, readOnly, custom, ambiguous, conflicting];

import type { RangeSliderProps, RangeValue } from '../packages/ui/dist/index.js';
const limits: RangeValue = [0.5, 2];
const duration: RangeSliderProps = {
  label: '时长', value: limits, step: 0.5, formatValue: (n) => n + ' 秒',
  onValueChange: ([low, high]) => high - low,
};
// @ts-expect-error A range always has two ends.
const single: RangeSliderProps = { label: '时长', value: [1] };
void [duration, single];

import type { DialogProps, ConfirmDialogProps, PopoverProps } from '../packages/ui/dist/index.js';
const common = { open: false, title: '资源', onOpenChange: (open: boolean) => void open };
const dialog: DialogProps = { ...common, children: '详情', footer: '关闭', size: 'lg' };
const confirm: ConfirmDialogProps = { ...common, description: '确认删除？', tone: 'danger', onConfirm: async () => {} };
// @ts-expect-error A confirmation requires a description.
const incomplete: ConfirmDialogProps = { ...common, onConfirm: () => {} };
// @ts-expect-error The trigger must accept a ref, not plain text.
const badPopover: PopoverProps = { label: '显示选项', trigger: '打开', children: '内容' };
const remove: MenuAction = { id: 'remove', label: '删除', tone: 'danger', groupLabel: '操作', separatorBefore: true, onSelect: () => {} };
void [dialog, confirm, incomplete, badPopover, remove];

import type { DrawerProps, LoadingProps, SelectProps, ToastOptions, TooltipProps } from '../packages/ui/dist/index.js';
const drawer: DrawerProps = { ...common, side: 'bottom', busy: true, children: '设置' };
// @ts-expect-error Drawers open from three edges.
const unsupported: DrawerProps = { ...drawer, side: 'top' };
const choices = [{ label: '现场', value: 'field', disabled: true }] as const;
const source: SelectProps = { 'aria-labelledby': 'source', options: choices, onValueChange: s => s.toUpperCase() };
// @ts-expect-error A Select requires a label or aria-labelledby.
const unnamed: SelectProps = { options: choices };
const toast: ToastOptions = { tone: 'warning', title: '空间不足', duration: 0 };
const loading: LoadingProps = { active: true, label: '同步中', children: '录音' };
// @ts-expect-error Tooltip triggers accept refs and events.
const invalidHint: TooltipProps = { content: '更多', trigger: '图标' };
void [drawer, unsupported, source, unnamed, toast, loading, invalidHint];

import type { TabNavItem, TabsProps, ViewSwitcherProps } from '../packages/ui/dist/index.js';

const panel: TabsProps = { label: '面板', items: [{ value: 'one', label: '概览', content: null }], keepMounted: true };
const linkTab: TabNavItem = { value: 'list', label: '文件', href: '/files', badge: 12 };
const unavailable: TabNavItem = { value: 'history', label: '记录', disabled: true };
// @ts-expect-error An enabled navigation item requires a link destination.
const noDestination: TabNavItem = { value: 'overview', label: '概览' };
// @ts-expect-error Disabled navigation cannot have a working link.
const deadLink: TabNavItem = { value: 'files', label: '文件', disabled: true, href: '/files' };
// @ts-expect-error Controlled switching requires a handler.
const noHandler: ViewSwitcherProps = { label: '范围', value: 'list', items: [] };
void [panel, linkTab, unavailable, noDestination, deadLink, noHandler];

import type { DialogSplitProps } from '../packages/ui/dist/index.js';
const large: DialogProps = { ...dialog, size: 'xl', scroll: 'body', mobileFullscreen: false, width: 960, height: 600 };
const full: DialogProps = { ...dialog, size: 'fullscreen', width: '90vw', height: '80dvh', scroll: 'dialog' };
const split: DialogSplitProps = {
  primary: '内容', secondary: '表单', primaryLabel: '预览', secondaryLabel: '设置', ratio: '1:1',
};
// @ts-expect-error The two scrollable regions must have accessible names.
const unlabeledSplit: DialogSplitProps = { primary: '预览', secondary: '属性' };
// @ts-expect-error Only supported column ratios are accepted.
const wrongRatio: DialogSplitProps = { ...split, ratio: '4:1' };
// @ts-expect-error Dialog sizing does not change Drawer.
const fullDrawer: DrawerProps = { ...drawer, size: 'fullscreen' };
// @ts-expect-error Custom height is specific to Dialog.
const fixedDrawer: DrawerProps = { ...drawer, height: 600 };
void [large, full, split, unlabeledSplit, wrongRatio, fullDrawer, fixedDrawer];

import type {
  ContentListItemProps, NavigationSection, TabNavProps, TopBarProps,
} from '../packages/ui/dist/index.js';

const section: NavigationSection = {
  id: 'library', label: '内容', groups: [
    { label: '浏览', prominent: true, links: [{ label: '档案', href: '/archive', current: true }] },
    { label: '帮助', links: [{ label: '文档', href: '/docs', external: true }] },
  ],
};
const bar: TopBarProps = { brand: 'Mina', sections: [section], links: [{ label: '工作台', href: '/app' }] };
const plainBar: TopBarProps = { brand: 'Mina', links: [{ label: '档案', href: '/' }] };
const variants: [TabNavProps['variant'], TabsProps['variant'], ViewSwitcherProps['variant']] =
  ['text', 'underline', 'text'];
// @ts-expect-error Unsupported label style.
const boxed: TabsProps['variant'] = 'boxed';
const article: ContentListItemProps = { title: '采集记录', href: '/notes', external: true, meta: '周一' };
const clip: ContentListItemProps = { title: '试听', onClick: event => event.currentTarget.focus() };
const staticNote: ContentListItemProps = { title: '只读' };
// @ts-expect-error A single row cannot have two primary actions.
const mixedItem: ContentListItemProps = { title: '两项', href: '/', onClick: () => {} };
// @ts-expect-error Only links can request a new window.
const externalAction: ContentListItemProps = { title: '按钮', external: true, onClick: () => {} };
void [bar, plainBar, variants, boxed, article, clip, staticNote, mixedItem, externalAction];

import type { BreadcrumbProps } from '../packages/ui/dist/index.js';

const trail: BreadcrumbProps = { items: [
  { label: '索引', href: '/' }, { label: '语音', onSelect() {} }, { label: '训练集' },
] };
// @ts-expect-error A breadcrumb has only one navigation target.
const ambiguousTrail: BreadcrumbProps = { items: [{ label: '根目录', href: '/', onSelect() {} }] };
void [trail, ambiguousTrail];

import type { FileEntry, FileTableProps } from '../packages/ui/dist/index.js';

const files: FileTableProps = {
  entries: [
    { type: 'directory', path: 'data' },
    { type: 'file', path: 'README.md', size: 0, href: '/readme', downloadHref: '/raw' },
  ],
  onOpen: entry => entry.path,
  renderActions: entry => entry.type === 'file' ? entry.size : null,
};
// @ts-expect-error Directories do not expose a file download.
const folderDownload: FileEntry = { type: 'directory', path: 'data', downloadHref: '/raw' };
void [files, folderDownload];

import type { FileBrowserProps } from '../packages/ui/dist/index.js';

const browser: FileBrowserProps = {
  entries: files.entries, path: '', rootLabel: '资源', onPathChange: path => path.toUpperCase(),
  query: '', onQueryChange: query => query.trim(),
  onOpenFile: file => { const type: 'file' = file.type; return type; },
  branch: 'main', summary: '更新索引', onLoadMore() {}, onRetry() {},
};
// @ts-expect-error The current path and search results are controlled by the caller.
const missingNavigation: FileBrowserProps = { entries: [], query: '', path: '' };
void [browser, missingNavigation];
