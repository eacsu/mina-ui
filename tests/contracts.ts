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
