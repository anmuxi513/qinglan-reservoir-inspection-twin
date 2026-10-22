<template>
  <div class="login-page">
    <section class="login-left">
      <div class="brand-block">
        <h1>水利工程智能巡检与数字孪生平台</h1>
        <p class="brand-latin">WATER CONSERVANCY · DIGITAL TWIN</p>
      </div>

      <div class="hero">
        <span class="eyebrow"><i class="dot"></i>AI 病害识别 · 数字孪生一张图</span>
        <h2>让每一处病害<br /><em>被看见</em>、被定位、被闭环</h2>
        <p class="slogan">
          以「AI 病害识别 + 数字孪生一张图」为核心，让水利工程巡检从「人工看、纸质记」升级为「自动识、三维看、闭环管」。
        </p>
        <div class="flow">
          <span>无人机采集</span><em>→</em>
          <span>AI 识别</span><em>→</em>
          <span>三维落点</span><em>→</em>
          <span>人工复核</span><em>→</em>
          <span>工单闭环</span>
        </div>
      </div>

      <div class="metrics">
        <div class="metric">
          <div class="m-ico"><el-icon><Camera /></el-icon></div>
          <div class="m-val">92.4<small>%</small></div>
          <div class="m-lab">综合识别准确率（目标 ≥90%）</div>
          <div class="m-sub">裂缝召回 ≥90% · 单张 4K 推理 ≤2s</div>
        </div>
        <div class="metric">
          <div class="m-ico green"><el-icon><Aim /></el-icon></div>
          <div class="m-val">LOD300<small>BIM</small></div>
          <div class="m-lab">关键地标孪生精度</div>
          <div class="m-sub">倾斜摄影 3–5cm · 首屏 ≤5s · 30FPS</div>
        </div>
        <div class="metric">
          <div class="m-ico orange"><el-icon><Bell /></el-icon></div>
          <div class="m-val">≤1<small>s</small></div>
          <div class="m-lab">告警三维定位时延</div>
          <div class="m-sub">IoT 延迟 ≤5s · 12 个地标</div>
        </div>
      </div>

      <div class="left-foot">
        <span>私有化部署</span><i class="sep"></i>
        <span>等保二级</span><i class="sep"></i>
        <span>CGCS2000 / 1985 国家高程基准</span><i class="sep"></i>
        <span>系统 V1.0（演示）</span>
      </div>
    </section>

    <section class="login-right">
      <div class="right-top">
        <span class="live-pill"><i class="dot"></i>私有化部署 · 运行正常</span>
        <span class="clock">{{ clock }}</span>
      </div>

      <div class="login-card">
        <div class="card-head">
          <h2>账号登录</h2>
          <p>水利工程智能巡检与数字孪生平台</p>
        </div>

        <el-form ref="formRef" :model="form" :rules="rules" label-position="top" @submit.prevent>
          <el-form-item label="账号" prop="username">
            <el-input
              v-model="form.username"
              size="large"
              placeholder="请输入账号（演示账号见下方）"
              :prefix-icon="User"
              autocomplete="username"
              @keyup.enter="handleLogin"
            />
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input
              v-model="form.password"
              size="large"
              type="password"
              show-password
              placeholder="请输入密码"
              :prefix-icon="Lock"
              autocomplete="current-password"
              @keyup.enter="handleLogin"
            />
          </el-form-item>
          <el-form-item label="图形验证码" prop="captcha">
            <div class="captcha-row">
              <el-input
                v-model="form.captcha"
                size="large"
                maxlength="4"
                placeholder="请输入验证码"
                :prefix-icon="Key"
                @keyup.enter="handleLogin"
              />
              <canvas ref="captchaCanvas" class="captcha-canvas" width="120" height="40" title="点击刷新验证码" @click="refreshCaptcha"></canvas>
            </div>
          </el-form-item>
        </el-form>

        <el-button class="login-btn" type="primary" size="large" :loading="loading" @click="handleLogin">
          {{ loading ? '登录中…' : '登 录' }}
        </el-button>

        <div class="demo-title">演示账号 · 点击自动填充</div>
        <div class="demo-grid">
          <div
            v-for="account in demoAccounts"
            :key="account.username"
            class="demo-card"
            :class="{ picked: form.username === account.username }"
            @click="fillDemo(account)"
          >
            <div class="d-role"><i class="dot" :style="{ background: account.color }"></i>{{ account.roleName }}</div>
            <div class="d-acc">{{ account.username }} / {{ account.password }}</div>
            <div class="d-desc">{{ account.desc }}</div>
          </div>
        </div>

        <div class="card-foot">
          演示环境：数据为模拟数据，登录为演示流程 · 系统名称与 LOGO 待定，暂不设置品牌标识
        </div>
      </div>

      <div class="right-foot">水利工程智能巡检与数字孪生平台 · 青岚水库首期示范 · 2026-10-21 ｜ 演示数据</div>
    </section>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Aim, Bell, Camera, Key, Lock, User } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { homePathForRole } from '@/utils/permission'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const formRef = ref(null)
const captchaCanvas = ref(null)
const loading = ref(false)
const captchaCode = ref('')
const clock = ref('')
let clockTimer = null

const form = reactive({
  username: '',
  password: '',
  captcha: ''
})

const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  captcha: [{ required: true, message: '请输入图形验证码', trigger: 'blur' }]
}

const demoAccounts = [
  { username: 'admin', password: 'admin123', roleName: '超级管理员', desc: '全部权限 · 系统配置', color: '#c8a97e', home: '/dashboard' },
  { username: 'manager', password: 'demo123', roleName: '工程管理员（技术负责人）', desc: '巡检 · 复核 · 派单', color: '#d4a35f', home: '/inspection' },
  { username: 'inspector', password: 'demo123', roleName: '巡检员（含飞手）', desc: '任务执行 · 影像采集', color: '#7fae9b', home: '/inspection' },
  { username: 'duty', password: 'demo123', roleName: '值班调度员', desc: '监测值守 · 告警处置', color: '#8aa9b8', home: '/monitor' },
  { username: 'leader', password: 'demo123', roleName: '单位领导', desc: '大屏 · 报表决策', color: '#a99ec4', home: '/dashboard' },
  { username: 'expert', password: 'demo123', roleName: '只读专家 / 访客', desc: '只读 · 三维孪生', color: '#9a9a8e', home: '/inspection' }
]

function drawCaptcha() {
  const canvas = captchaCanvas.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 4; i += 1) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  captchaCode.value = code
  const width = canvas.width
  const height = canvas.height
  const gradient = ctx.createLinearGradient(0, 0, width, height)
  gradient.addColorStop(0, '#07202f')
  gradient.addColorStop(1, '#0b2b3e')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)
  for (let i = 0; i < 6; i += 1) {
    ctx.strokeStyle = 'rgba(200, 169, 126, ' + (0.08 + Math.random() * 0.12).toFixed(2) + ')'
    ctx.beginPath()
    const x1 = Math.random() * width
    const y1 = Math.random() * height
    ctx.moveTo(x1, y1)
    ctx.lineTo(x1 + (Math.random() - 0.5) * 60, y1 + (Math.random() - 0.5) * 30)
    ctx.stroke()
  }
  for (let j = 0; j < 24; j += 1) {
    ctx.fillStyle = 'rgba(143,166,188,' + (0.15 + Math.random() * 0.2).toFixed(2) + ')'
    ctx.fillRect(Math.random() * width, Math.random() * height, 1.6, 1.6)
  }
  const colors = ['#9ff6ff', '#9bc4b4', '#b7c9c4', '#b6fdff']
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let k = 0; k < code.length; k += 1) {
    ctx.save()
    const x = width * (0.16 + k * 0.225) + (Math.random() - 0.5) * 4
    const y = height * 0.54 + (Math.random() - 0.5) * 6
    ctx.translate(x, y)
    ctx.rotate((Math.random() - 0.5) * 0.32)
    ctx.font = 'bold ' + (19 + Math.floor(Math.random() * 3)) + 'px "Microsoft YaHei", sans-serif'
    ctx.fillStyle = colors[k % colors.length]
    ctx.shadowColor = 'rgba(200, 169, 126, .6)'
    ctx.shadowBlur = 6
    ctx.fillText(code.charAt(k), 0, 0)
    ctx.shadowBlur = 0
    ctx.restore()
  }
}

function refreshCaptcha() {
  form.captcha = ''
  drawCaptcha()
}

function fillDemo(account) {
  form.username = account.username
  form.password = account.password
  refreshCaptcha()
  ElMessage.info('已填充演示账号：' + account.roleName + '（' + account.username + ' / ' + account.password + '）')
}

// 登录后按角色跳转（规则不变：超管/领导→大屏，工程管理员/巡检员→智能巡检，值班→监测预警，专家→三维孪生）
function homeByRole(user) {
  return homePathForRole(user)
}

async function handleLogin() {
  if (loading.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  if (String(form.captcha).toUpperCase() !== captchaCode.value) {
    ElMessage.error('图形验证码错误，请重新输入')
    refreshCaptcha()
    return
  }
  loading.value = true
  try {
    const data = await userStore.login({ username: form.username, password: form.password })
    ElMessage.success('登录成功：' + (data.user.roleName || '') + ' ' + (data.user.name || ''))
    const redirect = route.query.redirect
    const target = redirect && redirect !== '/login' ? String(redirect) : homeByRole(data.user)
    router.replace(target)
  } catch (error) {
    ElMessage.error(error.message || '登录失败，请检查账号密码')
    refreshCaptcha()
  } finally {
    loading.value = false
  }
}

function updateClock() {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  clock.value = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()) + ' ' + pad(now.getHours()) + ':' + pad(now.getMinutes()) + ':' + pad(now.getSeconds())
}

onMounted(() => {
  drawCaptcha()
  updateClock()
  clockTimer = setInterval(updateClock, 1000)
})

onBeforeUnmount(() => {
  if (clockTimer) clearInterval(clockTimer)
})
</script>

<style scoped>
.login-page {
  display: flex;
  width: 100%;
  height: 100vh;
  overflow: hidden;
}
.login-left {
  width: 56%;
  flex: none;
  position: relative;
  padding: 48px 64px 36px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-right: 1px solid rgba(200, 169, 126, 0.16);
  background:
    radial-gradient(900px 620px at 24% 18%, rgba(21, 78, 110, 0.4), transparent 62%),
    radial-gradient(800px 520px at 82% 96%, rgba(12, 64, 88, 0.3), transparent 66%),
    linear-gradient(180deg, #0a0d0b 0%, #061a2b 55%, #0a0d0b 100%);
}
.login-left::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(rgba(200, 169, 126, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(200, 169, 126, 0.05) 1px, transparent 1px);
  background-size: 72px 72px;
  mask-image: radial-gradient(circle at 42% 46%, #000 0%, transparent 78%);
}
.brand-block {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.brand-block h1 {
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #f0ece2;
  line-height: 1.3;
}
.brand-latin {
  margin: 0;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 3.6px;
  color: rgba(200, 169, 126, 0.9);
}
.hero {
  position: relative;
  z-index: 1;
  margin-top: 88px;
  max-width: 660px;
}
.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 26px;
  padding: 0 12px;
  border: 1px solid rgba(200, 169, 126, 0.35);
  border-radius: 999px;
  background: rgba(200, 169, 126, 0.08);
  font-size: 11px;
  color: #a9f0fb;
  letter-spacing: 1.4px;
}
.eyebrow .dot,
.live-pill .dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #7fae9b;
  box-shadow: 0 0 8px #7fae9b;
}
.hero h2 {
  margin: 20px 0 0;
  font-size: 42px;
  font-weight: 700;
  letter-spacing: 1.6px;
  line-height: 1.36;
  color: #f4fdff;
}
.hero h2 em {
  font-style: normal;
  color: #c8a97e;
  text-shadow: 0 0 30px rgba(200, 169, 126, 0.45);
}
.slogan {
  margin: 16px 0 0;
  font-size: 14px;
  line-height: 1.9;
  color: #c3d9e8;
  letter-spacing: 0.6px;
}
.flow {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 22px;
  font-size: 12px;
  color: #9a9a8e;
}
.flow span {
  padding: 5px 13px;
  border: 1px solid rgba(200, 169, 126, 0.22);
  border-radius: 5px;
  background: rgba(16, 21, 18, 0.55);
  color: #cfeff8;
}
.flow em {
  font-style: normal;
  color: rgba(200, 169, 126, 0.7);
}
.metrics {
  position: relative;
  z-index: 1;
  margin-top: auto;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}
.metric {
  padding: 14px 16px;
  border: 1px solid rgba(200, 169, 126, 0.16);
  border-radius: 10px;
  background: linear-gradient(150deg, rgba(16, 21, 18, 0.78), rgba(10, 13, 11, 0.42));
  backdrop-filter: blur(6px);
}
.m-ico {
  width: 26px;
  height: 26px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: #c8a97e;
  background: rgba(200, 169, 126, 0.1);
  border: 1px solid rgba(200, 169, 126, 0.24);
}
.m-ico.green {
  color: #7fae9b;
  background: rgba(127, 174, 155, 0.1);
  border-color: rgba(127, 174, 155, 0.26);
}
.m-ico.orange {
  color: #d4a35f;
  background: rgba(212, 163, 95, 0.1);
  border-color: rgba(212, 163, 95, 0.26);
}
.m-val {
  margin-top: 10px;
  font-size: 24px;
  font-weight: 600;
  color: #f2fdff;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}
.m-val small {
  font-size: 11px;
  color: #9a9a8e;
  font-weight: 400;
  margin-left: 3px;
}
.m-lab {
  margin-top: 5px;
  font-size: 11.5px;
  color: #9a9a8e;
}
.m-sub {
  margin-top: 4px;
  font-size: 10px;
  color: #6f7168;
}
.left-foot {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 22px;
  font-size: 10.5px;
  color: #6f7168;
  letter-spacing: 0.5px;
}
.left-foot .sep {
  width: 1px;
  height: 10px;
  background: rgba(143, 166, 188, 0.28);
}

/* ---------- 右侧登录卡 ---------- */
.login-right {
  flex: 1;
  min-width: 0;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 44px 56px;
  background:
    radial-gradient(720px 520px at 70% 18%, rgba(17, 66, 92, 0.42), transparent 65%),
    linear-gradient(180deg, #0a0d0b 0%, #051725 55%, #0a0d0b 100%);
}
.login-right::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(rgba(200, 169, 126, 0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(200, 169, 126, 0.045) 1px, transparent 1px);
  background-size: 72px 72px;
  mask-image: radial-gradient(circle at 50% 46%, #000 0%, transparent 74%);
}
.right-top {
  position: absolute;
  top: 28px;
  right: 40px;
  display: flex;
  align-items: center;
  gap: 18px;
  z-index: 2;
}
.live-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 26px;
  padding: 0 12px;
  border: 1px solid rgba(127, 174, 155, 0.35);
  border-radius: 999px;
  background: rgba(127, 174, 155, 0.08);
  font-size: 10.5px;
  color: #9cf7d8;
}
.clock {
  font-size: 11px;
  color: #9a9a8e;
  font-variant-numeric: tabular-nums;
}
.login-card {
  position: relative;
  z-index: 2;
  width: 560px;
  max-width: 100%;
  padding: 30px 38px 24px;
  border: 1px solid rgba(200, 169, 126, 0.22);
  border-radius: 14px;
  background: linear-gradient(180deg, rgba(9, 34, 54, 0.94) 0%, rgba(5, 20, 32, 0.96) 100%);
  box-shadow: 0 34px 90px rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(10px);
}
.card-head h2 {
  margin: 0;
  font-size: 23px;
  font-weight: 600;
  letter-spacing: 2px;
  color: #f2fcff;
}
.card-head p {
  margin: 6px 0 16px;
  font-size: 11.5px;
  color: #9a9a8e;
}
.captcha-row {
  display: flex;
  gap: 10px;
  width: 100%;
}
.captcha-row .el-input {
  flex: 1;
}
.captcha-canvas {
  width: 120px;
  height: 40px;
  flex: none;
  border: 1px solid rgba(200, 169, 126, 0.26);
  border-radius: 6px;
  background: #07202f;
  cursor: pointer;
}
.login-btn {
  width: 100%;
  height: 44px;
  margin-top: 4px;
  font-size: 15px;
  letter-spacing: 4px;
}
.demo-title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 18px 0 10px;
  font-size: 10px;
  letter-spacing: 2px;
  color: #6f7168;
}
.demo-title::before,
.demo-title::after {
  content: "";
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(200, 169, 126, 0.2), transparent);
}
.demo-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.demo-card {
  position: relative;
  padding: 8px 10px;
  border: 1px solid rgba(200, 169, 126, 0.14);
  border-radius: 7px;
  background: rgba(10, 13, 11, 0.42);
  cursor: pointer;
  transition: 0.18s;
  overflow: hidden;
}
.demo-card:hover {
  border-color: rgba(200, 169, 126, 0.48);
  background: rgba(200, 169, 126, 0.07);
}
.demo-card.picked {
  border-color: rgba(200, 169, 126, 0.62);
  background: rgba(200, 169, 126, 0.11);
}
.d-role {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  color: #e8f8ff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.d-role .dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  flex: none;
}
.d-acc {
  margin-top: 3px;
  font-size: 10px;
  color: #8debfa;
  font-variant-numeric: tabular-nums;
}
.d-desc {
  margin-top: 1px;
  font-size: 9.5px;
  color: #6f7168;
}
.card-foot {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid rgba(200, 169, 126, 0.1);
  font-size: 10px;
  color: #6f7168;
  line-height: 1.7;
}
.right-foot {
  position: absolute;
  bottom: 22px;
  left: 0;
  right: 0;
  text-align: center;
  font-size: 10px;
  color: #6f7168;
  letter-spacing: 0.8px;
  z-index: 2;
}
</style>
