#!/usr/bin/env node
/**
 * Web UI 规范自检（rules 的可执行版本）
 *
 * 用法：pnpm check:ui-rules        # 全量扫描
 *      node scripts/check-ui-rules.mjs
 *
 * 规则与项目根目录 rules/README.md、skill/ 一一对应：
 *   UI-01 页面必须以 <Page> 开头（页面容器统一）
 *   UI-02 views 下禁止 <style> 块（只用 Tailwind 语义类 + 既有组件）
 *   UI-03 禁止白名单外的硬编码色值
 *   UI-04 views 下禁止 echarts.init（必须用 @vben/plugins/echarts）
 *   UI-05 禁止页面内 new AMap.Map / 动态注入高德脚本
 *   UI-06 禁止行内 style 写 padding / margin
 *   UI-07 仓库根 / 应用根不得有散落杂物（截图/日志/临时脚本），应放 docs/
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import process from 'node:process';

const REPO = resolve(process.cwd());
const CONFIG = JSON.parse(await readFile(join(REPO, 'app.config.json'), 'utf8'));
const APP_DIR = CONFIG.app?.dir ?? 'webapp';
const VIEWS = join(REPO, APP_DIR, 'src/views');
const SRC = join(REPO, APP_DIR, 'src');
const SKIP_DIRS = new Set(['node_modules', 'dist', '.turbo']);
/** 组件示例目录：是页面内的演示片段，不是独立页面，跳过 UI-01 */
const SKIP_VIEWS_DIRS = new Set(['demos']);

/** 既定的图表色板 + 地图轨迹配色（唯一允许出现的色值） */
const ALLOWED_COLORS = new Set([
  '#006be6', '#57d188', '#efbd48', '#ff4d4f', '#909399',
  '#dc4446', '#ffffff', '#fff',
]);

const violations = [];
const add = (rule, file, line, message) =>
  violations.push({ rule, file: relative(REPO, file), line, message });

async function walk(dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, out);
    else out.push(full);
  }
  return out;
}

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

function checkVue(file, text) {
  const isFrameworkPage = /[\\/]views[\\/]_core[\\/]/.test(file);
  if (isFrameworkPage) return;

  // 组件示例目录只做样式检查，不要求页面容器
  const isDemoFile = /[\\/]views[\\/]spec[\\/]components[\\/]demos[\\/]/.test(file);
  const isDesignSpec = /[\\/]views[\\/]spec[\\/]design[\\/]/.test(file);

  // UI-01 页面容器
  const templateMatch = text.match(/<template>([\s\S]*?)<\/template>/);
  if (isDemoFile) {
    // 仍检查禁用 style 块与硬编码色（由后续规则处理）
  } else
  if (!templateMatch) {
    add('UI-01', file, 1, '缺少 <template>');
  } else {
    const body = templateMatch[1]
      .replace(/<!--[\s\S]*?-->/g, '')
      .trimStart();
    if (!body.startsWith('<Page')) {
      add('UI-01', file, lineOf(text, templateMatch.index ?? 0), '页面必须用 <Page> 作为根容器');
    }
  }

  // UI-08 Page 禁止页面级标题/说明
  const pageTitle = text.match(/<Page[\s\S]*?\b(title|description)\s*=/);
  if (pageTitle) {
    add('UI-08', file, lineOf(text, pageTitle.index ?? 0), '<Page> 禁止 title / description，页面名称由菜单和标签页展示');
  }

  // UI-02 禁止 <style> 块
  const styleMatch = text.match(/<style[\s>]/);
  if (styleMatch) {
    add('UI-02', file, lineOf(text, styleMatch.index ?? 0), 'views 下禁止写 <style>，统一用 Tailwind 语义类');
  }

  // UI-03 硬编码色值（设计规范页允许展示真实色号）
  if (!isDesignSpec) for (const m of text.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
    const color = m[0].toLowerCase();
    if (ALLOWED_COLORS.has(color)) continue;
    add('UI-03', file, lineOf(text, m.index ?? 0), `硬编码色值 ${m[0]}（只允许图表色板 / 地图轨迹配色）`);
  }

  // UI-04 禁止 echarts.init
  const initMatch = text.match(/echarts\.init\s*\(/);
  if (initMatch) {
    add('UI-04', file, lineOf(text, initMatch.index ?? 0), '请用 @vben/plugins/echarts 的 EchartsUI + useEcharts');
  }

  // UI-05 地图初始化 / 动态脚本
  const mapNew = text.match(/new\s+AMap\.Map\s*\(/);
  if (mapNew) {
    add('UI-05', file, lineOf(text, mapNew.index ?? 0), '高德脚本已在 index.html 加载，页面内不要 new AMap.Map');
  }
  const amapUrl = text.match(/(?:src|url|href)\s*[=:]\s*["'`][^"'`]*webapi\.amap\.com/);
  if (amapUrl) {
    add('UI-05', file, lineOf(text, amapUrl.index ?? 0), '高德脚本只能在 应用 index.html 用静态标签引入');
  }

  // UI-06 行内 padding / margin
  for (const m of text.matchAll(/style="([^"]*)"/g)) {
    if (/\b(padding|margin)[a-z-]*\s*:/i.test(m[1])) {
      add('UI-06', file, lineOf(text, m.index ?? 0), '行内 style 不要写 padding / margin，用 Tailwind 间距类');
    }
  }
}

const views = await walk(VIEWS);
for (const file of views) {
  if (!file.endsWith('.vue')) continue;
  checkVue(file, await readFile(file, 'utf8'));
}

// UI-05（跨文件）：src 下任何地方都不应出现高德脚本地址
for (const file of await walk(SRC)) {
  if (file.includes(`${'views'}`)) continue;
  if (file.endsWith('index.html') || file.includes('node_modules')) continue;
  if (!/\.(vue|ts|tsx|js|mjs|json)$/.test(file)) continue;
  const text = await readFile(file, 'utf8');
  const m = text.match(/webapi\.amap\.com/);
  if (m) add('UI-05', file, lineOf(text, m.index ?? 0), '高德脚本只能在 应用 index.html 用静态标签引入');
}

// UI-07：根目录与 应用根不得有 AI 生成杂物（规则 R9）
const STRAY_PATTERNS = [/^_/, /\.(png|jpe?g|gif|webp|log|zip)$/i, /^(smoke|probe|tmp)-.*\.(mjs|js|ps1)$/i];
const STRAY_ALLOW = new Set(['dist.zip']);
for (const dir of [REPO, join(REPO, APP_DIR)]) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (!entry.isFile() || STRAY_ALLOW.has(entry.name)) continue;
    if (STRAY_PATTERNS.some((re) => re.test(entry.name))) {
      add('UI-07', join(dir, entry.name), 1, '杂物请放 docs/（reports | assets | scripts | _tmp）');
    }
  }
}

violations.sort((a, b) => (a.file + a.line).localeCompare(b.file + b.line));

if (violations.length === 0) {
  console.log(`✓ UI 规范检查通过（扫了 ${views.filter((f) => f.endsWith('.vue')).length} 个页面）`);
  process.exit(0);
}

console.error(`✗ 发现 ${violations.length} 处规范问题：\n`);
for (const v of violations) {
  console.error(`  [${v.rule}] ${v.file}:${v.line}\n        ${v.message}`);
}
console.error('\n规则说明：rules/README.md');
process.exit(1);
