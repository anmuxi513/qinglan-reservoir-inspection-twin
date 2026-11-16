<script lang="ts" setup>
/**
 * 渲染一个 ECharts 官方示例。
 * 说明：官方示例是「编辑器内的脚本」，依赖 echarts / myChart / $ / ROOT_PATH 等全局变量，
 * 这里用一个受控沙箱（new Function）执行它们，并把数据请求代理到 /echarts-assets。
 */
import { echarts } from '@vben/plugins/echarts/full';

import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = withDefaults(
  defineProps<{
    code: string;
    height?: string;
    renderer?: 'canvas' | 'svg';
  }>(),
  { height: '220px', renderer: 'canvas' },
);

const el = ref<HTMLDivElement>();
const error = ref('');
let chart: any = null;
let observer: ResizeObserver | null = null;

const ROOT = '/echarts-assets';

function createJQueryShim() {
  const load = async (url: string) => {
    const target = /^https?:/.test(url) ? url : url.startsWith(ROOT) ? url : ROOT + url;
    const res = await fetch(target);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  };

  const get = (url: string, cb: (data: any) => void) => {
    void load(url).then(cb).catch(() => {});
  };

  const deferred = (p: Promise<any>) => {
    const d: any = p;
    d.done = (cb: any) => {
      void p.then(cb);
      return d;
    };
    d.fail = (cb: any) => {
      void p.catch(cb);
      return d;
    };
    d.always = (cb: any) => {
      void p.finally(cb);
      return d;
    };
    return d;
  };
  const when = (...args: any[]) =>
    deferred(Promise.all(args.map((a) => (typeof a === 'function' ? a() : a))));
  const getScript = (url: string, cb?: () => void) => {
    const script = document.createElement('script');
    script.src = /^https?:/.test(url) ? url : ROOT + url;
    script.onload = () => cb?.();
    script.onerror = () => cb?.();
    document.head.append(script);
    return deferred(Promise.resolve());
  };

  return {
    when,
    getScript,
    ajax: (options: any) => {
      const opts = typeof options === 'string' ? { url: options } : options;
      void load(opts.url)
        .then((data) => opts.success?.(data))
        .catch((err) => opts.error?.(err));
    },
    get,
    getJSON: get,
  };
}

function render() {
  if (!el.value || !props.code) return;
  error.value = '';
  chart?.dispose();
  chart = echarts.init(el.value, null, { renderer: props.renderer });

  try {
    const $ = createJQueryShim();
    const run = new Function(
      'echarts',
      'myChart',
      '$',
      'ROOT_PATH',
      'CDN_PATH',
      'dataTool',
      'ecStat',
      `${props.code}\n;return typeof option === 'undefined' ? null : option;`,
    );
    const option = run(echarts, chart, $, ROOT, ROOT, undefined, undefined);
    if (option) chart.setOption(option);
  } catch (err: any) {
    error.value = String(err?.message ?? err).slice(0, 120);
  }

  observer?.disconnect();
  observer = new ResizeObserver(() => chart?.resize());
  observer.observe(el.value);
}

watch(() => props.code, render);
onMounted(render);
onBeforeUnmount(() => {
  observer?.disconnect();
  observer = null;
  chart?.dispose();
  chart = null;
});
</script>

<template>
  <div class="relative w-full" :style="{ height }">
    <div ref="el" class="h-full w-full" />
    <div
      v-if="error"
      class="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-card/95 px-3 text-center"
    >
      <span class="text-xs text-muted-foreground">需要额外依赖或数据</span>
      <span class="text-[11px] text-muted-foreground/70">该示例未渲染</span>
    </div>
  </div>
</template>
