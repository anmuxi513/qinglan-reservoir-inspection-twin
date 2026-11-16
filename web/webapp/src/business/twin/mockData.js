// 演示数据（后端未就绪时的降级数据源）。坐标与场景几何自洽：
// 工程局部 ENU（m）：east = x，north = -z，up = 1985 高程 - 87.0（坝基高程）
import {
  CATEGORY_MAP, LEVEL_MAP, DEFECT_STATUS_MAP, LEVEL_TAG,
} from '#/business/utils/dict';

export const BASE_ELEV = 87.0;
export const ORIGIN = { lon: 110.12, lat: 29.118 };
export const CATEGORY_NAME = CATEGORY_MAP;
export const LEVEL_NAME = LEVEL_MAP;
export const STATUS_NAME = DEFECT_STATUS_MAP;
export const LEVEL_COLOR = { 'Ⅰ': '#ef4444', 'Ⅱ': '#f59e0b', 'Ⅲ': '#fbbf24', 'Ⅳ': '#22d3ee' };
export { LEVEL_TAG };

export function toLonLat(x, z) {
  const dLon = x / (111320 * Math.cos((ORIGIN.lat * Math.PI) / 180));
  const dLat = -z / 110540;
  return [+(ORIGIN.lon + dLon).toFixed(7), +(ORIGIN.lat + dLat).toFixed(7)];
}
/** 场景坐标(x,y,z) -> ENU[east, north, up] */
export function toEnu(x, y, z) {
  return [+x.toFixed(3), +(-z).toFixed(3), +y.toFixed(3)];
}
function nrm(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [+(v[0] / l).toFixed(4), +(v[1] / l).toFixed(4), +(v[2] / l).toFixed(4)];
}

// 12 地标（编码与 docs/03 清单一致）
const LM_DEFS = [
  ['LM-QH-DB-01', '主坝', 'DAM', 0, 0, 133.8, 'WARNING'],
  ['LM-QH-DB-02', '副坝', 'DAM', 620, 40, 132.6, 'NORMAL'],
  ['LM-QH-YH-01', '溢洪道', 'SPILLWAY', 345, -10, 132.6, 'WARNING'],
  ['LM-QH-YH-02', '溢洪道闸门', 'GATE', 345, -30, 133.4, 'NORMAL'],
  ['LM-QH-SS-01', '输水洞进口', 'OUTLET', 210, -40, 134.5, 'NORMAL'],
  ['LM-QH-SS-02', '输水洞出口', 'OUTLET', 225, 150, 94.5, 'NORMAL'],
  ['LM-QH-DZ-01', '坝后电站', 'POWERHOUSE', -150, 240, 105.0, 'NORMAL'],
  ['LM-QH-GL-01', '管理房', 'BUILDING', 170, 270, 100.0, 'NORMAL'],
  ['LM-QH-SW-01', '水文站', 'HYDRO', 470, -170, 159.0, 'OFFLINE'],
  ['LM-QH-SW-02', '量水堰', 'WEIR', -70, 330, 93.5, 'NORMAL'],
  ['LM-QH-DL-01', '坝顶道路', 'ROAD', -120, 0, 134.8, 'WARNING'],
  ['LM-QH-JC-01', '监测设施', 'MONITOR', -40, 58, 108.6, 'NORMAL'],
];

export const MOCK_LANDMARKS = LM_DEFS.map((d, i) => {
  const ll = toLonLat(d[3], d[4]);
  return {
    id: 'LM' + String(1000 + i),
    code: d[0], name: d[1], category: d[2],
    lon: ll[0], lat: ll[1], elev: d[5], status: d[6],
    modelType: d[2] === 'DAM' ? '3D_TILES' : 'BIM',
  };
});

// [编号, 类别, 等级, 状态, 置信度, 部位, 桩号, x, y(相对坝基), z, 世界法线, 尺寸, 天数前]
const RAW = [
  ['QC-2026-0101', 'CR', 'Ⅱ', 'PENDING_REVIEW', 0.874, '上游坝坡', '0+120', -90, 26, -66.4, [0.1, 0.9487, -0.3162], { lengthMm: 1860, widthMm: 3.4, areaM2: 0.0063 }, 1],
  ['QC-2026-0102', 'CR', 'Ⅰ', 'PROCESSING', 0.941, '上游坝坡', '0+380', 120, 30, -54.4, [0.04, 0.9487, -0.3162], { lengthMm: 3200, widthMm: 5.8, areaM2: 0.0186 }, 3],
  ['QC-2026-0103', 'SP', 'Ⅰ', 'TODO', 0.902, '下游坝脚', '0+140', 140, 1.2, 121, [0.02, 0.95, 0.32], { lengthMm: 4200, widthMm: 900, areaM2: 3.8 }, 2],
  ['QC-2026-0104', 'SP', 'Ⅱ', 'PENDING_REVIEW', 0.781, '下游坝脚', '0+060', 60, 1.6, 120, [0.02, 0.95, 0.32], { lengthMm: 2600, widthMm: 600, areaM2: 1.56 }, 4],
  ['QC-2026-0105', 'CS', 'Ⅲ', 'TODO', 0.842, '溢洪道泄槽', 'Y0+035', 345, 39.4, 11, [0, 0.98, 0.2], { lengthMm: 680, widthMm: 420, areaM2: 0.29 }, 6],
  ['QC-2026-0106', 'SL', 'Ⅱ', 'PROCESSING', 0.816, '下游坝坡', '0+200', -200, 18, 79, [0, 0.9285, 0.3714], { lengthMm: 3100, widthMm: 1400, areaM2: 4.3 }, 5],
  ['QC-2026-0107', 'SL', 'Ⅲ', 'TODO', 0.793, '上游护坡', '0+490', -230, 12, -108.4, [0, 0.9487, -0.3162], { lengthMm: 1500, widthMm: 800, areaM2: 1.2 }, 8],
  ['QC-2026-0108', 'MS', 'Ⅱ', 'PENDING_REVIEW', 0.868, '溢洪道闸门', 'Y0+000', 326, 47, -22.4, [0, 0.25, -0.97], { lengthMm: 900, widthMm: 300, areaM2: 0.27 }, 2],
  ['QC-2026-0109', 'JT', 'Ⅲ', 'TODO', 0.744, '溢洪道底板', 'Y0+008', 352, 37.2, 22, [0, 0.98, 0.2], { lengthMm: 2200, widthMm: 60, areaM2: 0.132 }, 9],
  ['QC-2026-0110', 'BI', 'Ⅳ', 'CLOSED', 0.912, '下游坝坡', '0+310', 210, 7, 106.5, [0, 0.9285, 0.3714], { lengthMm: 5000, widthMm: 2600, areaM2: 13.0 }, 21],
  ['QC-2026-0111', 'DF', 'Ⅲ', 'TODO', 0.0, '坝顶', '0+240', 40, 46.9, 0, [0, 1, 0], { lengthMm: 6000, widthMm: 1200, areaM2: 7.2 }, 7],
  ['QC-2026-0112', 'CR', 'Ⅲ', 'CLOSED', 0.826, '坝顶道路', '0+010', -150, 46.92, 1, [0, 1, 0], { lengthMm: 980, widthMm: 2.1, areaM2: 0.0021 }, 26],
];

const PATCH_TEX = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="220">' +
  '<rect width="360" height="220" fill="#0b1a2b"/>' +
  '<path d="M0 220 L360 70 L360 220 Z" fill="#274156"/>' +
  '<path d="M20 200 L120 150 L210 168 L300 110" stroke="#ef4444" stroke-width="4" fill="none"/>' +
  '<rect x="10" y="10" width="118" height="22" rx="4" fill="#f59e0b" opacity="0.92"/>' +
  '<text x="20" y="26" fill="#101828" font-size="13">智能识别标注</text>' +
  '<text x="10" y="212" fill="#7dd3fc" font-size="12">无人机影像（示意）</text></svg>',
);

function dayAgo(n) {
  const d = new Date(Date.now() - n * 86400000);
  const p = (x) => String(x).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(10 + (n % 8)) + ':' + p((n * 7) % 60) + ':00';
}

export const MOCK_DEFECT_GEO = RAW.map((r, i) => {
  const ll = toLonLat(r[7], r[9]);
  return {
    id: 'DF' + String(2000 + i),
    code: r[0], category: r[1], level: r[2], status: r[3], confidence: r[4],
    lon: ll[0], lat: ll[1], elev: +(BASE_ELEV + r[8]).toFixed(2),
    enu: toEnu(r[7], r[8], r[9]),
    normal: nrm([r[10][0], -r[10][2], r[10][1]]),
    size: r[11], part: r[5], station: r[6], foundTime: dayAgo(r[12]),
    imageUrl: PATCH_TEX,
    decal: r[1] === 'CR'
      ? { width: 6.5, height: 2.2, rotation: 0.35 }
      : (r[1] === 'SP' ? { width: 9, height: 6, rotation: 0.1 } : { width: 7, height: 4.5, rotation: -0.2 }),
  };
});

const ADVICE = {
  CR: '建议开展裂缝测宽与深度检测，沿缝钻孔取芯判断是否贯穿；宽度 ≥2mm 的裂缝按 Ⅱ 级处置，采用柔性密封 + 灌浆封闭，1 个月内复查。',
  SP: '建议加密渗流观测（渗压计、量水堰），排查下游坝脚排水体是否淤堵；若渗水浑浊或流量持续增大，按 Ⅰ 级启动应急会商。',
  CS: '建议清除松动混凝土并检查钢筋锈蚀程度，采用聚合物砂浆修补；单块面积 >0.5㎡ 时补植钢筋。',
  SL: '建议对塌陷区进行锥探灌浆与垫层恢复，检查护坡块石架空范围，雨季前完成压实与坡面排水修复。',
  MS: '建议除锈至 St2 级并检查蚀余厚度，涂装环氧富锌底漆 + 面漆；锈蚀面积占比 >10% 时评估结构承载。',
  JT: '建议检查止水带外露与接缝渗水情况，采用聚氨酯灌浆 + 止水带更换，同步复查错台量。',
  BI: '建议清除蚁路与杂草灌木，检查白蚁活动迹象并投放饵剂；库区淤积按年度清淤计划处理。',
  DF: '形变由监测数据判定，视觉仅作表观异常线索；建议比对同部位位移/沉降曲线并加密观测。',
};

export function MOCK_DEFECT_DETAIL(id) {
  const g = MOCK_DEFECT_GEO.find((x) => x.id === id) || MOCK_DEFECT_GEO[0];
  return {
    id: g.id, code: g.code, category: g.category, level: g.level, status: g.status,
    confidence: g.confidence, part: g.part, station: g.station, size: g.size,
    foundTime: g.foundTime, imageId: 88000 + Number(String(g.id).slice(-2)),
    imageUrl: g.imageUrl, landmarkId: 'LM1000',
    aiAdvice: ADVICE[g.category] || '建议现场复核。',
    geo: {
      lon: g.lon, lat: g.lat, elev: g.elev, enu: g.enu, normal: g.normal,
      decal: g.decal,
    },
  };
}

export default { MOCK_LANDMARKS, MOCK_DEFECT_GEO, MOCK_DEFECT_DETAIL };
