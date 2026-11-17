export interface WlhuStatItem {
  key: string;
  label: string;
  tone?: string;
  value: number | string;
}

export interface WlhuStatGroup {
  columns?: 2 | 3;
  items: WlhuStatItem[];
  key: string;
  title?: string;
  total?: number | string;
  totalLabel?: string;
}
