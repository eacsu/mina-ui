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
