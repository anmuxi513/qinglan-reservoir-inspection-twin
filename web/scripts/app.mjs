#!/usr/bin/env node
/**
 * 可替换前端应用槽位。
 * 业务脚本统一从这里读取 app.config.json，避免把 webapp / 包名写死在根脚本里。
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';

const command = process.argv[2];
const configPath = resolve(process.cwd(), 'app.config.json');
const config = JSON.parse(readFileSync(configPath, 'utf8'));
const app = config.app ?? {};

if (!command) {
  console.error('用法: node scripts/app.mjs <dev|build|preview|typecheck|build:analyze>');
  process.exit(1);
}

const appDir = resolve(process.cwd(), app.dir ?? 'webapp');

if (command === 'check:ui-rules') {
  if (!app.uiRules) {
    console.log('当前 app.config.json 未启用 UI 规则检查，跳过');
    process.exit(0);
  }
  const result = spawnSync(process.execPath, [resolve(process.cwd(), 'scripts/check-ui-rules.mjs')], { stdio: 'inherit' });
  process.exit(result.status ?? 1);
}

const script = app.scripts?.[command];
if (!script) {
  console.error(`app.config.json 未配置脚本: ${command}`);
  process.exit(1);
}
if (!existsSync(appDir)) {
  console.error(`前端应用目录不存在: ${appDir}`);
  process.exit(1);
}

const pnpm = process.env.npm_execpath;
const result = pnpm
  ? spawnSync(process.execPath, [pnpm, '--dir', appDir, 'run', script], { stdio: 'inherit' })
  : spawnSync('pnpm', ['--dir', appDir, 'run', script], {
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });
process.exit(result.status ?? 1);
