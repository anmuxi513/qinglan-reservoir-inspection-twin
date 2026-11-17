/** 病害类别图标：内联 SVG，避免外部图标库与网络依赖 */
export const DEFECT_ICONS = {
  CR: '<path d="M4 20 8 15l3 2 4-7 2 3 3-6"/><path d="m6 18 2-4m6-3 2 2"/>',
  SP: '<path d="M12 3c3 4 5 7 5 10a5 5 0 0 1-10 0c0-3 2-6 5-10Z"/><path d="M9 14a3 3 0 0 0 3 3"/>',
  CS: '<path d="m4 6 8-3 8 3-8 3-8-3Z"/><path d="m4 12 8 3 8-3M4 18l8 3 8-3"/>',
  DF: '<path d="M4 8h16M4 16h16"/><path d="m8 4-4 4 4 4M16 12l4 4-4 4"/>',
  SL: '<path d="m3 20 6-12 4 6 3-4 5 10H3Z"/><path d="m7 13 2-1"/>',
  JT: '<path d="M4 5v14M20 5v14"/><path d="m8 9 4 3-4 3M16 9l-4 3 4 3"/>',
  MS: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/><circle cx="12" cy="12" r="4"/>',
  BI: '<path d="M20 4C10 4 5 9 5 15c0 3 2 5 5 5 6 0 10-6 10-16Z"/><path d="M5 20c2-5 6-8 11-10"/>',
  OTHER: '<path d="M12 3 3 20h18L12 3Z"/><path d="M12 9v5m0 3h.01"/>',
}
export function iconPath(category) {
  return DEFECT_ICONS[String(category || '').toUpperCase()] || DEFECT_ICONS.OTHER
}
export function defectIconSvg(category, color = 'currentColor', size = 16) {
  return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="' + color + '" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + iconPath(category) + '</svg>'
}
export function defectIconDataUri(category, color = '#d5b98c', size = 64) {
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 64 64"><circle cx="32" cy="30" r="25" fill="rgba(7,12,9,.92)" stroke="' + color + '" stroke-width="2"/><g transform="translate(16 14) scale(1.35)" fill="none" stroke="' + color + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + iconPath(category) + '</g></svg>')
}

export function defectPinForLevel(level) {
  const key = String(level || '').toUpperCase()
  if (key === 'Ⅳ' || key === 'IV' || key === 'LEVEL_4' || key === '4') return '/business/icons/defect-high.png'
  if (key === 'Ⅲ' || key === 'III' || key === 'LEVEL_3' || key === '3') return '/business/icons/defect-medium.png'
  return '/business/icons/defect-low.png'
}
