<template>
  <div class="hc-page hc-fade-in panorama-admin">
    <div class="hc-page-head">
      <div>
        <div class="hc-title">720° 全景</div>
        <div class="hc-sub">360° 沉浸式现场环视 · 病害热点 · VR 分屏（前端原型演示）</div>
      </div>
      <div class="hc-spacer"></div>
      <el-tag effect="plain" type="success">全景在线</el-tag>
      <el-button text @click="openFull"><el-icon><FullScreen /></el-icon><span>全屏查看</span></el-button>
      <el-button @click="openEmbed"><el-icon><TopRight /></el-icon><span>新窗口打开</span></el-button>
    </div>
    <div class="pano-shell">
      <iframe src="/embed/vr?embed=1" title="720° 全景" allow="xr-spatial-tracking; fullscreen" />
      <div class="pano-tip"><span>拖动环视</span><span>滚轮缩放</span><span>点击热点查看病害</span></div>
    </div>
  </div>
</template>

<script setup>
import { ElMessage } from 'element-plus'
import { FullScreen, TopRight } from '@element-plus/icons-vue'

function openFull() {
  const frame = document.querySelector('.pano-shell iframe')
  if (frame && frame.requestFullscreen) frame.requestFullscreen().catch(() => ElMessage.info('浏览器未允许全屏'))
}
function openEmbed() { window.open('/embed/vr?embed=1', '_blank', 'noopener') }
</script>

<style scoped>
.panorama-admin { display: flex; flex-direction: column; }
.pano-shell { position: relative; flex: 1; min-height: 560px; margin-top: 2px; overflow: hidden; border-radius: 10px; background: #080b09; border: 1px solid var(--el-border-color-lighter); box-shadow: 0 6px 24px rgba(10,25,40,.08); }
.pano-shell iframe { display: block; width: 100%; height: calc(100vh - 190px); min-height: 560px; border: 0; }
.pano-tip { position: absolute; left: 14px; bottom: 14px; display: flex; gap: 7px; pointer-events: none; }
.pano-tip span { padding: 4px 9px; border-radius: 99px; background: rgba(8,11,9,.62); color: rgba(255,255,255,.72); font-size: 11px; backdrop-filter: blur(4px); }
</style>
