<script lang="ts" setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';

import { Page } from '@vben/common-ui';

import {
  ElAlert,
  ElButton,
  ElButtonGroup,
  ElRadioButton,
  ElRadioGroup,
  ElTag,
} from 'element-plus';

defineOptions({ name: 'SpecMap' });

type Point = [number, number];

const ROUTES: Record<number, Point[]> = {
  1: [
    [120.1499, 30.2518], [120.1618, 30.2542], [120.1723, 30.2504], [120.1802, 30.2421],
    [120.1913, 30.2378], [120.2056, 30.2342], [120.2175, 30.2275], [120.2275, 30.2195],
    [120.2396, 30.2145], [120.2535, 30.2102], [120.2645, 30.2058], [120.2755, 30.2012],
    [120.2835, 30.196], [120.2912, 30.1892], [120.298, 30.1838], [120.3038, 30.1772],
    [120.3102, 30.1708], [120.3158, 30.1655], [120.3225, 30.162], [120.3308, 30.1568],
    [120.3392, 30.1515],
  ],
  2: [
    [120.1582, 30.2568], [120.1698, 30.2535], [120.1825, 30.248], [120.1975, 30.2438],
    [120.2125, 30.24], [120.2262, 30.235], [120.2408, 30.2312], [120.255, 30.229],
    [120.2682, 30.2258], [120.2812, 30.2225], [120.2915, 30.2165], [120.3015, 30.2108],
    [120.3112, 30.205], [120.322, 30.1998], [120.3328, 30.1945], [120.3422, 30.189],
    [120.3515, 30.1838],
  ],
};

const mode = ref<'preview' | 'real'>('real');
const activeRoute = ref(1);
const status = ref<'error' | 'loading' | 'ready'>('loading');
const hint = ref('');

const W = 1000;
const H = 520;

/** 把经纬度归一化成 SVG 坐标（预览图用，不依赖地图服务） */
const previewPath = computed(() => {
  const pts = ROUTES[activeRoute.value] ?? ROUTES[1]!;
  const lngs = pts.map((p) => p[0]);
  const lats = pts.map((p) => p[1]);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const padX = 80;
  const padY = 70;
  const sx = (W - padX * 2) / (maxLng - minLng || 1);
  const sy = (H - padY * 2) / (maxLat - minLat || 1);
  return pts
    .map(([lng, lat], i) => {
      const x = padX + (lng - minLng) * sx;
      const y = H - padY - (lat - minLat) * sy;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
});

const endpoints = computed(() => {
  const pts = ROUTES[activeRoute.value] ?? ROUTES[1]!;
  const lngs = pts.map((p) => p[0]);
  const lats = pts.map((p) => p[1]);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const padX = 80;
  const padY = 70;
  const sx = (W - padX * 2) / (maxLng - minLng || 1);
  const sy = (H - padY * 2) / (maxLat - minLat || 1);
  const toXY = ([lng, lat]: Point) => [
    padX + (lng - minLng) * sx,
    H - padY - (lat - minLat) * sy,
  ];
  return { end: toXY(pts.at(-1)!), start: toXY(pts[0]!) };
});

/* ------------------------------ 真实地图（高德） ------------------------------ */
const mapDom = ref<HTMLDivElement>();
let amap: any = null;
let map: any = null;
let overlays: any[] = [];

/** 高德脚本由 index.html 静态引入，这里只等它就绪（async 加载，可能比首屏慢） */
async function waitForAMap(timeout = 25_000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const ns = (window as any).AMap;
    if (ns) return ns;
    await new Promise((resolve) => {
      setTimeout(() => resolve(null), 250);
    });
  }
  return null;
}

/** 路由切换有过渡动画，容器可能还没尺寸，等真正可见再初始化 */
async function waitForSize(el: HTMLElement, timeout = 5000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (el.clientWidth > 0 && el.clientHeight > 0) return true;
    await new Promise((resolve) => {
      requestAnimationFrame(() => resolve(null));
    });
  }
  return false;
}

function drawRoute(index: number) {
  if (!map || !amap) return;
  map.remove(overlays);
  overlays = [];
  const path = ROUTES[index] ?? ROUTES[1]!;
  const line = new amap.Polyline({
    borderWeight: 1,
    isOutline: true,
    lineJoin: 'round',
    outlineColor: 'rgba(64,158,255,0.25)',
    path,
    showDir: true,
    strokeColor: '#409eff',
    strokeOpacity: 0.95,
    strokeWeight: 6,
  });
  const start = new amap.Marker({ position: path[0], title: '起点' });
  const end = new amap.Marker({ position: path.at(-1), title: '终点' });
  overlays = [line, start, end];
  map.add(overlays);
  map.setFitView(overlays, false, [80, 80, 80, 80]);
}

async function initRealMap() {
  status.value = 'loading';
  hint.value = '等待高德地图脚本就绪…';

  const el = mapDom.value;
  if (!el || !(await waitForSize(el))) {
    status.value = 'error';
    hint.value = '地图容器尺寸为 0，请刷新重试';
    return;
  }

  const amapNs = await waitForAMap();
  if (!amapNs) {
    status.value = 'error';
    hint.value = '高德脚本未就绪（网络被拦截或脚本被移除）';
    return;
  }

  amap = amapNs;
  hint.value = '正在渲染地图…';
  try {
    if (!map) {
      const AMapMap = amap.Map;
      // 该 Key 未开通自定义样式，dark 样式会得到空白底图，固定用 normal
      map = new AMapMap(el, {
        center: [120.24, 30.22],
        mapStyle: 'amap://styles/normal',
        viewMode: '2D',
        zoom: 11,
      });
      map.on?.('complete', () => {
        map?.resize?.();
        drawRoute(activeRoute.value);
      });
    }
    map.resize?.();
    drawRoute(activeRoute.value);
    status.value = 'ready';
  } catch (error) {
    status.value = 'error';
    hint.value = (error as Error).message;
  }
}

watch(mode, (value) => {
  if (value === 'real') {
    void nextTick(() => initRealMap());
  }
});

watch(activeRoute, (v) => drawRoute(v));

onMounted(() => {
  if (mode.value === 'real') {
    void nextTick(() => initRealMap());
  }
});

onBeforeUnmount(() => {
  if (map) {
    map.destroy?.();
    map = null;
  }
});
</script>

<template>
  <Page description="高德 JS API 1.4 真实底图（Key 已内置，栅格瓦片）；另附离线静态示意" title="地图">
    <div class="flex flex-col gap-4">
      <!-- 工具条 -->
      <div class="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3">
        <div class="flex items-center gap-2">
          <ElTag effect="plain" round size="small" type="info">
            {{ mode === 'preview' ? '静态示意' : '真实地图' }}
          </ElTag>
          <span class="text-xs text-muted-foreground">
            演示坐标为杭州城区 → 钱江新城；底图为高德栅格瓦片，脚本随页面异步加载
          </span>
        </div>
        <div class="flex items-center gap-2">
          <ElButtonGroup>
            <ElButton :type="activeRoute === 1 ? 'primary' : ''" size="small" @click="activeRoute = 1">
              路线 1
            </ElButton>
            <ElButton :type="activeRoute === 2 ? 'primary' : ''" size="small" @click="activeRoute = 2">
              路线 2
            </ElButton>
          </ElButtonGroup>
          <ElRadioGroup v-model="mode" size="small">
            <ElRadioButton value="preview">静态示意</ElRadioButton>
            <ElRadioButton value="real">真实地图</ElRadioButton>
          </ElRadioGroup>
        </div>
      </div>

      <div class="relative overflow-hidden rounded-lg border border-border bg-card">
        <!-- 静态示意 -->
        <div v-show="mode === 'preview'" class="relative h-[520px] w-full">
          <svg
            :viewBox="`0 0 ${W} ${H}`"
            class="size-full"
            preserveAspectRatio="xMidYMid slice"
            role="img"
          >
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M40 0H0V40" fill="none" stroke="currentColor" stroke-opacity="0.08" />
              </pattern>
              <linearGradient id="routeGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#409eff" />
                <stop offset="100%" stop-color="#22c1a4" />
              </linearGradient>
            </defs>

            <rect width="100%" height="100%" class="text-foreground" fill="url(#grid)" />

            <!-- 模拟路网 -->
            <g class="text-muted-foreground" fill="none" stroke="currentColor" stroke-opacity="0.18">
              <path d="M0,120 C220,90 420,180 620,140 S880,80 1000,110" stroke-width="10" />
              <path d="M0,300 C180,260 380,340 560,300 S840,240 1000,280" stroke-width="14" />
              <path d="M0,440 C240,420 420,480 640,440 S880,400 1000,430" stroke-width="8" />
              <path d="M180,0 C160,140 220,300 200,520" stroke-width="8" />
              <path d="M520,0 C500,160 560,320 540,520" stroke-width="12" />
              <path d="M820,0 C800,150 860,330 840,520" stroke-width="8" />
            </g>

            <!-- 路线 -->
            <path
              :d="previewPath"
              fill="none"
              stroke="url(#routeGrad)"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="7"
              opacity="0.95"
            />
            <path
              :d="previewPath"
              fill="none"
              stroke="#ffffff"
              stroke-dasharray="2 22"
              stroke-linecap="round"
              stroke-width="2"
              opacity="0.65"
            />

            <!-- 起终点 -->
            <g>
              <circle :cx="endpoints.start[0]" :cy="endpoints.start[1]" fill="#22c1a4" r="9" />
              <circle :cx="endpoints.start[0]" :cy="endpoints.start[1]" fill="none" r="15" stroke="#22c1a4" stroke-opacity="0.45" stroke-width="3" />
              <circle :cx="endpoints.end[0]" :cy="endpoints.end[1]" fill="#409eff" r="9" />
              <circle :cx="endpoints.end[0]" :cy="endpoints.end[1]" fill="none" r="15" stroke="#409eff" stroke-opacity="0.45" stroke-width="3" />
            </g>

            <text :x="endpoints.start[0] + 18" :y="endpoints.start[1] - 12" class="text-foreground" fill="currentColor" font-size="13">起点</text>
            <text :x="endpoints.end[0] - 46" :y="endpoints.end[1] + 26" class="text-foreground" fill="currentColor" font-size="13">终点</text>
          </svg>

          <div class="pointer-events-none absolute bottom-3 left-3 flex items-center gap-3 rounded-md border border-border bg-card/85 px-3 py-1.5 backdrop-blur">
            <span class="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span class="h-1 w-5 rounded bg-[#409eff]" />巡查轨迹
            </span>
            <span class="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span class="size-2 rounded-full bg-[#22c1a4]" />起点
            </span>
            <span class="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span class="size-2 rounded-full bg-[#409eff]" />终点
            </span>
          </div>
        </div>

        <!-- 真实地图 -->
        <div v-show="mode === 'real'" class="relative h-[520px] w-full">
          <div ref="mapDom" class="h-full w-full" />
          <div
            v-if="status === 'loading'"
            class="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-card"
          >
            <span class="text-sm text-muted-foreground">{{ hint }}</span>
          </div>

          <div
            v-else-if="status === 'error'"
            class="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-card px-6"
          >
            <ElAlert :closable="false" show-icon :title="`高德地图加载失败：${hint}`" type="error" />
            <ElButton size="small" @click="initRealMap">重试</ElButton>
          </div>
        </div>
      </div>

      <ElAlert
        :closable="false"
        show-icon
        type="info"
        title="接入说明：高德脚本写在 apps/web-ui/index.html（静态标签 + 内置 Key，v1.4.15 栅格底图），地图页等 window.AMap 就绪后建图；静态示意用 SVG 绘制，断网时也能看。"
      />
    </div>
  </Page>
</template>
