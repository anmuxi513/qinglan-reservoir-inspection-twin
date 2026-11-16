// 组件展示尺寸分级：小 -> 大从上往下排，大组件给足高度保证完整展示
export type DemoSize = 'lg' | 'md' | 'sm' | 'xl';

export const PREVIEW_HEIGHT: Record<DemoSize, number> = {
  sm: 140,
  md: 240,
  lg: 360,
  xl: 460,
};

export const SIZE_LABEL: Record<DemoSize, string> = {
  sm: '小尺寸组件',
  md: '中等尺寸组件',
  lg: '大尺寸组件',
  xl: '超大尺寸组件',
};

/** 超大：需要较大画布才能完整展示 */
const XL = new Set(['calendar', 'infinite-scroll', 'table-v2', 'tree-v2']);

/** 中：多行/多块但不需要大画布 */
const MD = new Set(['button', 'border', 'checkbox', 'color', 'config-provider', 'icon', 'radio', 'space', 'text']);

/** 大：表格/表单/树/穿梭框等 */
const LG = new Set([
  'affix', 'anchor', 'backtop', 'card', 'carousel', 'cascader', 'collapse', 'container',
  'descriptions', 'form', 'image', 'layout', 'menu', 'page-header', 'result', 'scrollbar',
  'select-v2', 'splitter', 'steps', 'table', 'tabs', 'timeline', 'tour', 'transfer', 'tree',
  'tree-select', 'upload', 'watermark', 'date-picker-panel', 'color-picker-panel', 'typography',
]);

/** 小：单行控件与标签类 */
const SM = new Set([
  'alert', 'avatar', 'badge', 'breadcrumb', 'check-tag', 
  'countdown', 'divider', 'dropdown', 'empty', 'link',
  'loading', 'message', 'message-box', 'notification', 'popconfirm', 'popover', 'progress',
  'rate', 'segmented', 'skeleton', 'statistic', 'switch', 'tag', 
  'tooltip', 
]);

export function sizeOf(key: string): DemoSize {
  if (XL.has(key)) return 'xl';
  if (LG.has(key)) return 'lg';
  if (MD.has(key)) return 'md';
  if (SM.has(key)) return 'sm';
  return 'md';
}

export const SIZE_ORDER: DemoSize[] = ['sm', 'md', 'lg', 'xl'];
