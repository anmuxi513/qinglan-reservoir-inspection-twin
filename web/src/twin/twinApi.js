// 三维孪生数据层：复用 @/api/client（自动带 Bearer token、自动解包 {code,msg,data}）
// 接口不可用时降级内置演示数据（场景坐标自洽），并置 degraded 标记供界面提示
import client from '@/api/client';
import { MOCK_LANDMARKS, MOCK_DEFECT_GEO, MOCK_DEFECT_DETAIL } from './mockData.js';

export const dataState = {
  degraded: false,
  reason: '',
  detail: '',
  reset() {
    this.degraded = false;
    this.reason = '';
    this.detail = '';
  },
  mark(reason, error) {
    this.degraded = true;
    this.reason = reason;
    this.detail = error && (error.message || String(error));
  },
};

async function realOrMock(label, realCall, mockValue) {
  try {
    const data = await realCall();
    if (data === null || data === undefined) throw new Error('接口返回空数据');
    return { data, fromMock: false };
  } catch (e) {
    // 业务错误也降级，但保留原因，便于联调时在控制台定位
    // eslint-disable-next-line no-console
    console.warn('[twin] ' + label + ' 接口不可用，使用演示数据：', e && e.message);
    dataState.mark(label, e);
    return { data: typeof mockValue === 'function' ? mockValue() : mockValue, fromMock: true };
  }
}

/** 12 地标：GET /api/v1/landmarks */
export async function fetchLandmarks() {
  return realOrMock('地标清单 /landmarks', () => client.get('/landmarks'), MOCK_LANDMARKS);
}

/** 病害三维落点：GET /api/v1/defects/geo */
export async function fetchDefectGeo() {
  return realOrMock('病害落点 /defects/geo', () => client.get('/defects/geo'), MOCK_DEFECT_GEO);
}

/** 病害详情：GET /api/v1/defects/{id} */
export async function fetchDefectDetail(id) {
  return realOrMock(
    '病害详情 /defects/' + id,
    () => client.get('/defects/' + encodeURIComponent(id)),
    () => MOCK_DEFECT_DETAIL(id),
  );
}

export default { fetchLandmarks, fetchDefectGeo, fetchDefectDetail, dataState };
