#!/usr/bin/env node
/**
 * UI 底座 / 业务代码边界检查
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import process from 'node:process';

const ROOT = process.cwd();
const errors = [];
const SKIP = new Set(['node_modules', 'dist']);

const BASE_DIRS = [
  'webapp/src/views/spec',
  'webapp/src/components/spec',
  'webapp/src/components/wlhu',
  'webapp/src/layouts',
  'webapp/src/router',
  'webapp/src/store',
  'webapp/src/views/_core',
];

const BUSINESS_DIR = 'webapp/src/business';
const BUSINESS_ROUTE_LOADER = 'webapp/src/router/routes/modules/business.ts';

async function walk(dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, out);
    else if (/\.(vue|ts|tsx|js|mjs)$/.test(entry.name)) out.push(full);
  }
  return out;
}

for (const dir of BASE_DIRS) {
  for (const file of await walk(join(ROOT, dir))) {
    const rel = relative(ROOT, file).replaceAll('\\', '/');
    if (rel === BUSINESS_ROUTE_LOADER) continue;
    let text = await readFile(file, 'utf8');
    // 业务顶栏入口是唯一固定扩展点：布局只允许引用这个组件。
    if (rel === 'webapp/src/layouts/basic.vue') {
      text = text.replace("import BusinessHeaderActions from '#/business/HeaderActions.vue';", '');
    }
    if (/#\/business|from ['\"]\.\.?\/.*business|\/business\//.test(text)) {
      errors.push(rel + ' 引用了业务代码，UI 底座不能依赖业务');
    }
  }
}

for (const file of await walk(join(ROOT, BUSINESS_DIR))) {
  const rel = relative(ROOT, file).replaceAll('\\', '/');
  const text = await readFile(file, 'utf8');
  if (/#\/views\/spec|#\/components\/spec|\/views\/spec|\/components\/spec/.test(text)) {
    errors.push(rel + ' 引用了 UI 规范页面，业务不能依赖 UI 规范内容');
  }
}

try {
  await readFile(join(ROOT, BUSINESS_ROUTE_LOADER), 'utf8');
} catch {
  errors.push(BUSINESS_ROUTE_LOADER + ' 不存在');
}

if (errors.length > 0) {
  console.error('✗ 边界检查失败\n');
  for (const error of errors) console.error('  - ' + error);
  process.exit(1);
}

console.log('✓ UI 底座 / 业务边界检查通过');
