import { addIcon, type IconifyIcon } from '@iconify/react';

// The build collects static names and configured navigation icons. Dynamic
// infographic artwork keeps its existing independent loader.
declare const __ROCKY_UI_ICONS__: Record<string, IconifyIcon>;
if (typeof __ROCKY_UI_ICONS__ !== 'undefined') {
  for (const [name, data] of Object.entries(__ROCKY_UI_ICONS__)) addIcon(name, data);
}

export { Icon, loadIcon } from '@iconify/react';
