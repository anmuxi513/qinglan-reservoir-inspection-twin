/** 病害示例档案：示例照片 + 识别结果 + 处置信息 */
const IMG = {
  crack: '/uploads/samples/dam-wall-crack.jpg',
  seep: '/uploads/samples/dam-wall-seepage.jpg',
  wall: '/uploads/samples/spillway-wall.jpg',
  wallDetail: '/uploads/samples/spillway-wall-detail.jpg',
  spall: '/uploads/samples/aqueduct-spall.jpg',
  pierCrack: '/uploads/samples/aqueduct-pier-crack.jpg',
  aqueductLong: '/uploads/samples/aqueduct-long.jpg',
  pier: '/uploads/samples/aqueduct-pier.jpg',
  far: '/uploads/samples/aqueduct-far.jpg',
}

export const DEFECT_SAMPLES = [
  { key: 'wall-crack', title: '溢洪道边墙渗水', subtitle: '深色湿渍 · 疑似裂缝', image: IMG.crack, category: 'SP', level: 'Ⅱ', part: '溢洪道边墙', station: 'K0+180', boxes: [{ x: 44, y: 34, w: 18, h: 34, label: '裂缝', conf: 0.94 }, { x: 58, y: 56, w: 12, h: 14, label: '渗水', conf: 0.81 }] },
  { key: 'wall-seepage', title: '坝体混凝土渗漏', subtitle: '白色析出物 · 渗水通道', image: IMG.seep, category: 'SP', level: 'Ⅲ', part: '下游坝坡', station: 'K0+300', boxes: [{ x: 49, y: 51, w: 19, h: 25, label: '渗漏', conf: 0.89 }, { x: 30, y: 30, w: 16, h: 22, label: '裂缝', conf: 0.72 }] },
  { key: 'spillway-wall', title: '溢洪道导墙冲刷', subtitle: '墙面水渍 · 接缝开裂', image: IMG.wall, category: 'CS', level: 'Ⅱ', part: '溢洪道导墙', station: 'K0+090', boxes: [{ x: 38, y: 38, w: 22, h: 28, label: '剥落', conf: 0.84 }, { x: 57, y: 57, w: 17, h: 18, label: '裂缝', conf: 0.76 }] },
  { key: 'spillway-detail', title: '溢洪道接缝渗水', subtitle: '水平施工缝 · 析出物', image: IMG.wallDetail, category: 'JT', level: 'Ⅲ', part: '溢洪道边墙', station: 'K0+120', boxes: [{ x: 36, y: 47, w: 30, h: 23, label: '止水失效', conf: 0.78 }, { x: 50, y: 58, w: 15, h: 17, label: '渗水', conf: 0.83 }] },
  { key: 'aqueduct-spall', title: '渡槽底部剥落', subtitle: '混凝土剥落 · 骨料外露', image: IMG.spall, category: 'CS', level: 'Ⅲ', part: '输水渡槽', station: 'K1+260', boxes: [{ x: 24, y: 24, w: 46, h: 35, label: '剥落/露筋', conf: 0.86 }] },
  { key: 'aqueduct-pier', title: '渡槽支墩裂缝', subtitle: '竖向贯穿裂缝 · 需复核', image: IMG.pierCrack, category: 'CR', level: 'Ⅳ', part: '渡槽支墩', station: 'K1+320', boxes: [{ x: 40, y: 24, w: 20, h: 51, label: '贯穿裂缝', conf: 0.91 }, { x: 33, y: 36, w: 18, h: 25, label: '剥落', conf: 0.74 }] },
]

const RAW = [
  { id: 9001, code: 'QLSK-CR-2026-9001', category: 'CR', categoryName: '裂缝', level: 'Ⅱ', status: 'PENDING_REVIEW', part: '坝顶', station: 'K0+120', confidence: 0.94, image: IMG.crack, gallery: [IMG.crack, IMG.pierCrack], summary: '坝顶路面与防浪墙交接处发现纵向裂缝，长约 2.35 m，最大缝宽 3.2 mm，局部伴随渗水痕迹。', advice: '先清理缝口并监测缝宽变化；若 7 天内缝宽增长超过 0.5 mm，采用柔性密封 + 灌浆处理，并加密坝顶沉降观测。', risk: '中高风险', trend: '近 7 天缝宽增长 0.2 mm', source: '无人机巡检 · 4K 正射', detectedAt: '2026-10-18 09:12', reviewer: '陈工', workOrder: 'WO-2026-1021', monitoring: { seepage: '1.8 L/s', displacement: '+0.4 mm', rainfall: '12.6 mm', waterLevel: '132.42 m' }, boxes: [{ x: 46, y: 30, w: 15, h: 38, label: '裂缝', conf: 0.94 }], history: [['10-18 09:12', '智能识别', '无人机影像识别为裂缝，置信度 94%'], ['10-18 10:05', '人工复核', '陈工确认裂缝属实，长度 2.35 m'], ['10-19 08:30', '生成工单', '派发至工程维护班组，限期 7 天']] },
  { id: 9002, code: 'QLSK-SP-2026-9002', category: 'SP', categoryName: '渗漏/渗水', level: 'Ⅰ', status: 'PENDING_REVIEW', part: '下游坝坡', station: 'K0+300', confidence: 0.89, image: IMG.seep, gallery: [IMG.seep, IMG.wallDetail], summary: '下游坝坡排水棱体上方出现集中渗水点，渗流量约 1.8 L/s，水质清澈，暂未携带细颗粒。', advice: '立即设置渗流量观测点，每 2 小时记录一次；若流量持续上升或出现浑水，启动反滤压渗应急处理。', risk: '重点关注', trend: '渗流量较昨日 +0.3 L/s', source: '人工巡查 · 手机上报', detectedAt: '2026-10-19 16:40', reviewer: '张巡检', workOrder: 'WO-2026-1023', monitoring: { seepage: '1.8 L/s', displacement: '+0.1 mm', rainfall: '12.6 mm', waterLevel: '132.42 m' }, boxes: [{ x: 50, y: 51, w: 18, h: 24, label: '渗水', conf: 0.89 }], history: [['10-19 16:40', '巡查发现', '下游坝坡发现集中渗水'], ['10-19 17:20', '辅助识别', '图像识别为渗漏，建议加密观测']] },
  { id: 9003, code: 'QLSK-CS-2026-9003', category: 'CS', categoryName: '剥落/露筋', level: 'Ⅲ', status: 'TODO', part: '溢洪道边墙', station: 'K0+000', confidence: 0.82, image: IMG.wall, gallery: [IMG.wall, IMG.spall], summary: '溢洪道边墙水位变动区出现混凝土剥落，面积约 0.6 m²，局部钢筋外露并伴随锈蚀。', advice: '凿除松散混凝土至密实层，钢筋除锈后采用聚合物砂浆修补；汛后检查边墙整体抗冲性能。', risk: '中风险', trend: '剥落面积较上次 +0.1 m²', source: '无人机巡检 · 近景', detectedAt: '2026-10-20 10:26', reviewer: '待复核', workOrder: '—', monitoring: { seepage: '0.6 L/s', displacement: '+0.2 mm', rainfall: '0 mm', waterLevel: '132.40 m' }, boxes: [{ x: 38, y: 38, w: 22, h: 28, label: '剥落', conf: 0.82 }], history: [['10-20 10:26', '智能识别', '识别到剥落/露筋候选，置信度 82%'], ['10-20 14:10', '待复核', '等待工程管理员复核确认']] },
  { id: 9004, code: 'QLSK-SL-2026-9004', category: 'SL', categoryName: '护坡塌陷/冲沟', level: 'Ⅱ', status: 'PROCESSING', part: '上游坝坡', station: 'K0+180', confidence: 0.91, image: IMG.wallDetail, gallery: [IMG.wallDetail, IMG.wall], summary: '上游坝坡局部护坡块石松动，形成约 1.2 m 长冲沟，坡面存在雨水冲刷痕迹。', advice: '清除松动块石，按反滤层要求回填并恢复护坡；检查坝坡排水沟是否堵塞。', risk: '中风险', trend: '冲沟长度较上次 +0.3 m', source: '无人机巡检 · 倾斜摄影', detectedAt: '2026-10-17 15:18', reviewer: '陈工', workOrder: 'WO-2026-1019', monitoring: { seepage: '0.9 L/s', displacement: '+0.3 mm', rainfall: '8.2 mm', waterLevel: '132.38 m' }, boxes: [{ x: 30, y: 44, w: 24, h: 26, label: '冲沟', conf: 0.91 }], history: [['10-17 15:18', '智能识别', '识别到护坡冲沟，置信度 91%'], ['10-17 16:00', '复核确认', '确认冲沟范围 1.2 m'], ['10-18 09:00', '处置中', '维护班组进场清理']] },
  { id: 9005, code: 'QLSK-MS-2026-9005', category: 'MS', categoryName: '金属结构锈蚀', level: 'Ⅳ', status: 'CLOSED', part: '溢洪道闸门', station: 'K0+000', confidence: 0.86, image: IMG.aqueductLong, gallery: [IMG.aqueductLong, IMG.far], summary: '溢洪道工作闸门支铰及门叶局部锈蚀，防腐涂层起皮，暂未影响启闭。', advice: '汛后安排防腐涂装，检查支铰润滑与启闭机行程；闭环前完成启闭试验记录。', risk: '低风险', trend: '锈蚀面积稳定', source: '人工巡检 · 近景', detectedAt: '2026-10-15 11:20', reviewer: '李工', workOrder: 'WO-2026-1015', monitoring: { seepage: '0.3 L/s', displacement: '+0.1 mm', rainfall: '0 mm', waterLevel: '132.35 m' }, boxes: [{ x: 40, y: 36, w: 25, h: 25, label: '锈蚀', conf: 0.86 }], history: [['10-15 11:20', '检查发现', '闸门支铰局部锈蚀'], ['10-18 09:30', '完成处置', '除锈、涂装完成，复检通过']] },
  { id: 9006, code: 'QLSK-JT-2026-9006', category: 'JT', categoryName: '止水失效', level: 'Ⅲ', status: 'TODO', part: '输水洞进口', station: 'K0+000', confidence: 0.78, image: IMG.far, gallery: [IMG.far, IMG.wallDetail], summary: '输水洞进口检修闸门止水橡胶老化，闸门关闭后存在微量渗水。', advice: '低水位窗口更换止水橡胶，检查止水压板与螺栓；更换后做关闭渗漏试验。', risk: '中风险', trend: '渗水量基本稳定', source: '人工巡检 · 洞口', detectedAt: '2026-10-16 14:05', reviewer: '待复核', workOrder: '—', monitoring: { seepage: '0.7 L/s', displacement: '+0.1 mm', rainfall: '2.1 mm', waterLevel: '132.39 m' }, boxes: [{ x: 35, y: 42, w: 24, h: 20, label: '止水渗漏', conf: 0.78 }], history: [['10-16 14:05', '巡查发现', '进口闸门止水渗水'], ['10-17 09:00', '待派单', '等待低水位检修窗口']] },
  { id: 9007, code: 'QLSK-BI-2026-9007', category: 'BI', categoryName: '生物侵害', level: 'Ⅳ', status: 'CLOSED', part: '坝脚', station: 'K0+420', confidence: 0.84, image: IMG.pier, gallery: [IMG.pier, IMG.far], summary: '坝脚排水沟外侧发现白蚁活动迹象，局部土体有细小孔洞。', advice: '委托白蚁防治单位设置诱杀装置，清理坝脚杂草并保持排水通畅；一个月后复查。', risk: '低风险', trend: '已完成诱杀处理', source: '人工巡查 · 坝脚', detectedAt: '2026-10-14 09:50', reviewer: '王工', workOrder: 'WO-2026-1012', monitoring: { seepage: '0.4 L/s', displacement: '+0.1 mm', rainfall: '0 mm', waterLevel: '132.32 m' }, boxes: [{ x: 32, y: 42, w: 28, h: 22, label: '白蚁活动', conf: 0.84 }], history: [['10-14 09:50', '巡查发现', '坝脚发现白蚁活动'], ['10-16 16:00', '完成防治', '设置诱杀装置并复查']] },
  { id: 9008, code: 'QLSK-DF-2026-9008', category: 'DF', categoryName: '形变位移', level: 'Ⅱ', status: 'PENDING_REVIEW', part: '坝顶', station: 'K0+060', confidence: 0.80, image: IMG.pierCrack, gallery: [IMG.pierCrack, IMG.crack], summary: '坝顶位移监测点 D-03 近 24 小时累计位移 +0.4 mm，超过日常波动阈值。', advice: '复核监测基准点，连续观测 3 天；结合库水位与降雨分析，必要时开展人工水准复测。', risk: '重点关注', trend: '24h 位移 +0.4 mm', source: '自动化监测 · D-03', detectedAt: '2026-10-20 16:00', reviewer: '待复核', workOrder: '—', monitoring: { seepage: '1.8 L/s', displacement: '+0.4 mm', rainfall: '12.6 mm', waterLevel: '132.42 m' }, boxes: [{ x: 42, y: 32, w: 18, h: 38, label: '位移异常', conf: 0.80 }], history: [['10-20 16:00', '监测触发', 'D-03 位移超过阈值'], ['10-20 16:20', '告警生成', '生成黄色监测告警']] },
]

export const DEFECT_SHOWCASE = RAW.map((d) => ({
  ...d,
  foundTime: d.detectedAt,
  size: { lengthMm: d.category === 'CR' ? 2350 : 860, widthMm: d.category === 'CR' ? 3.2 : 26 },
  aiAdvice: d.advice,
  history: d.history.map(([time, title, desc]) => ({ time, title, desc })),
}))

export function getDefectShowcase(idOrCode) {
  const key = String(idOrCode || '')
  return DEFECT_SHOWCASE.find((d) => String(d.id) === key || d.code === key) || null
}

export function sampleForCategory(category) {
  return DEFECT_SAMPLES.find((s) => s.category === category) || DEFECT_SAMPLES[0]
}
