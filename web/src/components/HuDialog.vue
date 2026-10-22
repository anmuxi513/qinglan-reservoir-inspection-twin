<template>
  <el-dialog
    v-model="dialogVisible"
    class="hu-dialog-inner"
    v-bind="$attrs"
    :width="dialogWidth"
    :fullscreen="isFullscreen"
    :transition="transition"
    :draggable="!isFullscreen"
    :show-close="false"
    align-center
    append-to-body
    destroy-on-close
    @open="handleOpen"
    @close="emit('close')"
    @closed="emit('closed')"
  >
    <template #header>
      <div class="hu-dialog__header" :class="{ 'is-fullscreen': isFullscreen }">
        <span class="hu-dialog__title">{{ title }}</span>
        <div class="hu-dialog__header-actions">
          <el-icon class="hu-dialog__icon-btn" @click="toggleFullscreen">
            <component :is="isFullscreen ? ScaleToOriginal : FullScreen" />
          </el-icon>
          <el-icon class="hu-dialog__icon-btn hu-dialog__icon-btn--close" @click="closeDialog">
            <CloseBold />
          </el-icon>
        </div>
      </div>
    </template>

    <div class="hu-dialog__content" :style="contentStyle">
      <slot />
    </div>

    <template v-if="$slots.footer" #footer>
      <slot name="footer" />
    </template>
  </el-dialog>
</template>

<script setup>
import { CloseBold, FullScreen, ScaleToOriginal } from '@element-plus/icons-vue'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

defineOptions({ name: 'HuDialog', inheritAttrs: false })

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  title: { type: String, default: '' },
  width: { type: [String, Number], default: '520px' },
  height: { type: [String, Number], default: '' },
  heightRatio: { type: [String, Number], default: null },
  transition: { type: [String, Object], default: 'dialog-bounce' }
})
const emit = defineEmits(['update:modelValue', 'open', 'close', 'closed'])

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})
const viewportWidth = ref(window.innerWidth)
const viewportHeight = ref(window.innerHeight)
const isFullscreen = ref(false)

const dialogWidth = computed(() => {
  if (props.width !== '' && props.width !== null && props.width !== undefined) {
    if (typeof props.width === 'number') return props.width + 'px'
    return props.width
  }
  return '60%'
})

const toPixels = (value, size) => {
  if (typeof value === 'string' && value.endsWith('px')) return parseFloat(value)
  if (typeof value === 'string' && value.endsWith('%')) return (size * parseFloat(value)) / 100
  const number = Number(value)
  if (!Number.isFinite(number)) return null
  return number <= 1 ? size * number : number <= 100 ? (size * number) / 100 : number
}

const contentStyle = computed(() => {
  if (isFullscreen.value) return { height: 'calc(100vh - 160px)', overflow: 'auto' }
  if (props.height !== '' && props.height !== null && props.height !== undefined) {
    const value = typeof props.height === 'number' ? props.height + 'px' : props.height
    return { height: value, overflow: 'auto' }
  }
  if (props.heightRatio !== null && props.heightRatio !== undefined) {
    const pixels = toPixels(props.heightRatio, viewportHeight.value)
    if (pixels) return { height: Math.min(pixels, viewportHeight.value - 180) + 'px', overflow: 'auto' }
  }
  return { maxHeight: 'calc(100vh - 220px)', overflow: 'auto' }
})

function updateViewport() {
  viewportWidth.value = window.innerWidth
  viewportHeight.value = window.innerHeight
}
function handleOpen() {
  emit('open')
}
function closeDialog() {
  dialogVisible.value = false
}
function toggleFullscreen() {
  isFullscreen.value = !isFullscreen.value
}
onMounted(() => window.addEventListener('resize', updateViewport))
onBeforeUnmount(() => window.removeEventListener('resize', updateViewport))
defineExpose({ closeDialog, toggleFullscreen })
</script>

<style scoped>
.hu-dialog__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--el-border-color-lighter, #ebeef5);
  background: var(--hu-dialog-header-bg, #f8fafc);
  border-radius: 12px 12px 0 0;
  cursor: move;
  user-select: none;
}
.hu-dialog__header.is-fullscreen { cursor: default; }
.hu-dialog__title {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: .02em;
  color: var(--hu-dialog-title-color, #6b7280);
  font-family: 'SF Pro Rounded', 'Segoe UI Rounded', 'PingFang SC', 'Hiragino Sans GB', 'Avenir Next', 'Nunito', sans-serif;
}
.hu-dialog__header-actions { display: flex; align-items: center; gap: 8px; }
.hu-dialog__icon-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 19px;
  color: var(--hu-dialog-title-color, #6b7280);
  transition: all .2s ease;
}
.hu-dialog__icon-btn:hover { background-color: var(--el-fill-color-light, #eef2f7); color: var(--el-text-color-primary, #374151); }
.hu-dialog__icon-btn--close { font-size: 22px; }
.hu-dialog__content { box-sizing: border-box; }
</style>

<style>
.el-dialog.hu-dialog-inner {
  --el-dialog-padding-primary: 0 !important;
  padding: 0 !important;
  overflow: hidden;
  border-radius: 12px;
}
.el-dialog.hu-dialog-inner .el-dialog__header {
  margin: 0 !important;
  padding: 0 !important;
  border-bottom: 1px solid var(--el-border-color-lighter, #e5e7eb);
  border-radius: 12px 12px 0 0;
  background: transparent;
  overflow: hidden;
}
.el-dialog.hu-dialog-inner .el-dialog__body { padding: 16px !important; }
.el-dialog.hu-dialog-inner .el-dialog__footer {
  padding: 12px 16px 16px !important;
  border-top: 1px solid var(--el-border-color-lighter, #ebeef5);
  box-sizing: border-box;
}
html.dark .el-dialog.hu-dialog-inner .el-dialog__header { border-bottom-color: var(--el-border-color); }
html.dark .el-dialog.hu-dialog-inner .hu-dialog__header {
  background: var(--hu-dialog-header-bg, color-mix(in srgb, var(--el-color-primary) 55%, #1a1a1a));
  border-bottom-color: rgba(255,255,255,.08);
}
html.dark .el-dialog.hu-dialog-inner .hu-dialog__title { color: var(--hu-dialog-title-color, rgba(255,255,255,.92)); }
html.dark .el-dialog.hu-dialog-inner .hu-dialog__icon-btn { color: var(--hu-dialog-title-color, rgba(255,255,255,.78)); }
html.dark .el-dialog.hu-dialog-inner .hu-dialog__icon-btn:hover { background-color: rgba(255,255,255,.12); color: #fff; }
.dialog-bounce-enter-active, .dialog-bounce-leave-active,
.dialog-bounce-enter-active .el-dialog, .dialog-bounce-leave-active .el-dialog { transition: all .24s cubic-bezier(.22,.78,.2,1); }
.dialog-bounce-enter-from, .dialog-bounce-leave-to { opacity: 0; }
.dialog-bounce-enter-from .el-dialog, .dialog-bounce-leave-to .el-dialog { transform: scale(.92) translateY(-12px); opacity: 0; }
</style>
