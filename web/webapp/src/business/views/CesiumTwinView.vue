<template>
  <div class="cesium-root" :class="{ 'is-embedded': embedded }">
    <!-- 顶部工具条 -->
    <div class="cz-toolbar">
      <div class="cz-brand">
        <span class="cz-dot"></span>
        <span class="cz-title">实景三维</span>
        <span class="cz-sub">示范水库 · 3D Tiles · 病害点位联动</span>
      </div>
      <div class="cz-hud">
        <span class="hud-item"><i>瓦片</i><b>{{ tilesetState }}</b></span>
        <span class="hud-item"><i>病害</i><b>{{ defects.length }}</b></span>
        <span class="hud-item"><i>三角形</i><b>{{ triangleText }}</b></span>
        <span class="hud-item"><i>FPS</i><b>{{ fps }}</b></span>
      </div>
      <div class="cz-spacer"></div>
      <div class="cz-actions">
        <el-button size="small" plain @click="flyToGlobe">全球视角</el-button>
        <el-button size="small" plain @click="resetView">定位坝区</el-button>
        <el-button size="small" :type="showDefects ? 'primary' : ''" plain @click="toggleDefects">
          {{ showDefects ? '隐藏病害' : '显示病害' }}
        </el-button>
        <el-button size="small" :type="showWater ? 'primary' : ''" plain @click="toggleWater">
          {{ showWater ? '隐藏水面' : '显示水面' }}
        </el-button>
        <el-button size="small" plain @click="toggleFullscreen">
          {{ isFullscreen ? '退出全屏' : '全屏' }}
        </el-button>
      </div>
    </div>

    <!-- Cesium 容器 -->
    <div ref="cesiumHost" class="cz-stage"></div>

    <!-- 状态叠层 -->
    <div class="cz-legend">
      <span class="legend-title">病害等级</span>
      <span v-for="lv in levelList" :key="lv" class="legend-item">
        <i :style="{ background: levelColor(lv) }"></i>{{ lv }}
      </span>
      <span class="legend-tip">左键旋转 · 右键缩放 · 中键平移 · 点击点位看详情</span>
    </div>

    <div class="cz-loading" v-if="loading">
      <el-icon class="is-loading"><Loading /></el-icon>
      <span>{{ loadingText }}</span>
    </div>

    <div class="cz-error" v-if="errorMsg">
      <el-icon><WarningFilled /></el-icon>
      <div>
        <b>三维场景加载失败</b>
        <p>{{ errorMsg }}</p>
        <p class="cz-error-tip">请确认浏览器已启用 WebGL2，并检查三维服务配置。</p>
      </div>
      <el-button size="small" @click="retry">重试</el-button>
    </div>


    <!-- 右侧病害详情卡 -->
    <transition name="cz-fade">
      <aside class="cz-panel" v-if="selectedDefect || detailLoading">
        <div class="panel-head">
          <div class="ph-l1">
            <b>{{ detail ? formatCategory(detail.category) : '病害详情' }}</b>
            <el-tag v-if="detail" size="small" :type="LEVEL_TAG[detail.level] || 'info'" effect="dark">{{ detail.level }}级</el-tag>
            <el-tag v-if="detail" size="small" :type="DEFECT_STATUS_TAG[detail.status] || 'info'" effect="plain">{{ formatDefectStatus(detail.status) }}</el-tag>
          </div>
          <div class="ph-code">{{ detail ? detail.code : (selectedDefect ? selectedDefect.code : '') }}</div>
          <el-button class="ph-close" text size="small" @click="closePanel">✕</el-button>
        </div>
        <div class="panel-body" v-if="detailLoading">
          <el-icon class="is-loading"><Loading /></el-icon> 正在读取病害详情…
        </div>
        <div class="panel-body" v-else-if="detail">
          <el-image :src="detailImage" fit="cover" class="cz-img">
            <template #error><div class="img-fallback">无人机影像（占位）</div></template>
          </el-image>
          <div class="kv-grid">
            <div class="kv"><i>部位</i><b>{{ detail.part || '—' }}</b></div>
            <div class="kv"><i>桩号</i><b>{{ detail.station || '—' }}</b></div>
            <div class="kv"><i>置信度</i><b>{{ formatConfidence(detail.confidence) }}</b></div>
            <div class="kv"><i>尺寸</i><b>{{ formatSize(detail.size) }}</b></div>
            <div class="kv"><i>发现时间</i><b>{{ detail.foundTime || '—' }}</b></div>
            <div class="kv"><i>落点高程</i><b>{{ detail.geo ? detail.geo.elev + ' m' : '—' }}</b></div>
          </div>
          <div class="cz-advice">
            <div class="advice-title"><el-icon><MagicStick /></el-icon> 处置建议</div>
            <p>{{ detail.aiAdvice }}</p>
          </div>
          <div class="panel-actions">
            <el-button size="small" type="primary" @click="flyToDefect">定位到点位</el-button>
            <el-button size="small" @click="resetView">复位视角</el-button>
          </div>
        </div>
      </aside>
    </transition>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount, shallowRef, nextTick } from 'vue'

const props = defineProps({ embedded: { type: Boolean, default: false } })
import * as Cesium from 'cesium'
import 'cesium/Build/Cesium/Widgets/widgets.css'
import { ElMessage } from 'element-plus'
import { Loading, MagicStick, WarningFilled } from '@element-plus/icons-vue'
import { fetchDefectsGeo, fetchDefectDetail } from '#/business/api'
import { getDefectShowcase } from '#/business/data/defectShowcase'
import { defectPinForLevel } from '#/business/utils/defectIcons'
import {
  CATEGORY_MAP, LEVEL_TAG, DEFECT_STATUS_TAG,
  formatCategory, formatDefectStatus, formatSize, formatConfidence,
} from '#/business/utils/dict'

// 示范水库工程原点（与 docs/03 一致的口径：CGCS2000 + 1985 高程）
// 演示环境无真实地形：模型贴合椭球面（elev=0）；生产环境应改为 1985 高程 + 本地地形服务
const ORIGIN = { lon: 118.64127, lat: 30.21386, elev: 0 }
const TILESET_URL = String(import.meta.env.VITE_TILESET_URL || '').trim()
const WATER_TILESET_URL = String(import.meta.env.VITE_WATER_TILESET_URL || '').trim()
const TILESET_NATIVE = String(import.meta.env.VITE_TILESET_NATIVE || '').toLowerCase() === 'true'
const MODEL_GLB_URL = String(import.meta.env.VITE_MODEL_GLB_URL || '').trim()
const MODEL_ORIGIN = {
  lon: Number(import.meta.env.VITE_MODEL_LON || 115.3410251909773),
  lat: Number(import.meta.env.VITE_MODEL_LAT || 28.057974781203473),
  // WebODM 模型局部最低点约 32.29m：整体下移，让模型底部贴合地面
  elev: Number(import.meta.env.VITE_MODEL_ELEV || 0) - 32.29426956176758 - 2.0,
}
const VIEW_OFFSET = { east: 120, north: -940, up: 260 }   // 下游正前方固定视角（ENU）
const VIEW_TARGET = { east: 0, north: 0, up: 22 }
const embeddedCesium = new URLSearchParams(window.location.search).has('embed')
const LEVEL_COLOR = { 'Ⅰ': '#c97b63', 'Ⅱ': '#d4a35f', 'Ⅲ': '#d9b877', 'Ⅳ': '#c8a97e' }

const cesiumHost = ref(null)
const viewer = shallowRef(null)
const enuFrame = shallowRef(null)
const damTileset = shallowRef(null)
const glbModel = shallowRef(null)
const waterTileset = shallowRef(null)
const defectEntities = []
const fps = ref(0)
const loading = ref(true)
const loadingText = ref('正在初始化 Cesium 场景…')
const tilesetState = ref('加载中')
const showDefects = ref(true)
const showWater = ref(true)
const isFullscreen = ref(false)
const errorMsg = ref('')
const defects = ref([])
const selectedDefect = ref(null)
const detail = ref(null)
const detailImage = computed(() => { const d = detail.value; return (d && (getDefectShowcase(d.id || d.code) || {}).image) || (d && d.imageUrl) || '' })
const detailLoading = ref(false)
const levelList = ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ']
const triangleText = ref('—')

let viewerRef = null
let clickHandler = null
let lastHoverDefectId = null
let resizeObserver = null
let fpsTimer = null
let frameCount = 0
let frameClock = 0
let destroyed = false

function levelColor(lv) {
  return LEVEL_COLOR[lv] || '#c8a97e'
}

function enuToCartesian(enu) {
  return Cesium.Matrix4.multiplyByPoint(
    enuFrame.value,
    new Cesium.Cartesian3(enu[0], enu[1], enu[2]),
    new Cesium.Cartesian3(),
  )
}

async function initViewer() {
  loading.value = true
  loadingText.value = '正在初始化 Cesium 场景…'
  try {
    window.CESIUM_BASE_URL = '/business/cesium/'
    const v = new Cesium.Viewer(cesiumHost.value, {
      animation: false,
      timeline: false,
      baseLayerPicker: false,
      geocoder: false,
      homeButton: false,
      sceneModePicker: false,
      navigationHelpButton: false,
      infoBox: false,
      selectionIndicator: false,
      fullscreenButton: false,
      skyBox: false,
      baseLayer: false,
      terrainProvider: new Cesium.EllipsoidTerrainProvider(),
      contextOptions: { webgl: { alpha: false, preserveDrawingBuffer: true } },
    })
    viewerRef = v
    viewer.value = v

    // 深色离线氛围（无在线影像时也能读出水面与坝体）
    v.scene.backgroundColor = Cesium.Color.fromCssColorString('#0a0d0b')
    v.scene.globe.baseColor = Cesium.Color.fromCssColorString('#121713')
    v.scene.globe.showGroundAtmosphere = true
    v.scene.globe.enableLighting = false
    v.scene.skyAtmosphere.show = true
    v.scene.skyAtmosphere.hueShift = -0.02
    v.scene.skyAtmosphere.saturationShift = -0.1
    v.scene.skyAtmosphere.brightnessShift = 0.06
    v.scene.fog.enabled = true
    v.scene.fog.density = 0.00012
    v.scene.screenSpaceCameraController.minimumZoomDistance = 12
    v.scene.screenSpaceCameraController.maximumZoomDistance = 25000000
    v.scene.screenSpaceCameraController.enableTranslate = true
    v.scene.screenSpaceCameraController.enableLook = true
    v.scene.screenSpaceCameraController.enableRotate = true
    v.scene.screenSpaceCameraController.enableTilt = true
    v.scene.screenSpaceCameraController.enableZoom = true
    v.scene.screenSpaceCameraController.enableCollisionDetection = false
    // 底图：优先天地图影像 + 注记；未配置 token 时回退 Cesium 离线 NaturalEarthII
    const tiandituToken = String(import.meta.env.VITE_TIANDITU_TOKEN || '').trim()
    try {
      const naturalEarth = await Cesium.TileMapServiceImageryProvider.fromUrl(
        Cesium.buildModuleUrl('Assets/Textures/NaturalEarthII'),
      )
      v.imageryLayers.addImageryProvider(naturalEarth)
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn('[cesium] 离线底图不可用:', e)
    }
    if (tiandituToken) {
      const tiandituCredit = new Cesium.Credit('天地图 · 国家地理信息公共服务平台')
      const makeTianditu = (service, layer) => new Cesium.WebMapTileServiceImageryProvider({
        url: 'https://t0.tianditu.gov.cn/' + service + '?tk=' + encodeURIComponent(tiandituToken),
        layer,
        style: 'default',
        format: 'tiles',
        tileMatrixSetID: 'w',
        tilingScheme: new Cesium.WebMercatorTilingScheme(),
        maximumLevel: 18,
        credit: tiandituCredit,
      })
      try {
        v.imageryLayers.addImageryProvider(makeTianditu('img_w/wmts', 'img'))
        v.imageryLayers.addImageryProvider(makeTianditu('cia_w/wmts', 'cia'))
      } catch (e) {
        // eslint-disable-next-line no-console
        console.warn('[cesium] 天地图加载失败，保留离线底图:', e)
      }
    } else {
      // eslint-disable-next-line no-console
      console.info('[cesium] 未配置 VITE_TIANDITU_TOKEN，使用离线低清底图')
    }
    v.scene.globe.baseColor = Cesium.Color.fromCssColorString('#171d18')
    v.scene.globe.show = true
    v.scene.postProcessStages.fxaa.enabled = true
    try { v.scene.postProcessStages.bloom.enabled = false } catch (e) { /* ignore */ }
    // 固定方向光，保证无在线影像/地形时 3D Tiles 也能读出明暗（避免夜间光照把场景压黑）
    const sunDir = Cesium.Matrix4.multiplyByPointAsVector(
      Cesium.Transforms.eastNorthUpToFixedFrame(Cesium.Cartesian3.fromDegrees(ORIGIN.lon, ORIGIN.lat, 0)),
      new Cesium.Cartesian3(-0.55, -0.62, 0.56),
      new Cesium.Cartesian3(),
    )
    Cesium.Cartesian3.normalize(sunDir, sunDir)
    v.scene.light = new Cesium.DirectionalLight({ direction: sunDir, intensity: 4.2 })
    v.scene.renderError.addEventListener((scene, err) => {
      errorMsg.value = 'WebGL 渲染异常：' + (err && err.message ? err.message : String(err))
    })

    enuFrame.value = Cesium.Transforms.eastNorthUpToFixedFrame(
      Cesium.Cartesian3.fromDegrees(ORIGIN.lon, ORIGIN.lat, ORIGIN.elev),
    )

    // 默认就是全球地球视角，地球位于画面正中心；不自动切换/复位
    v.camera.setView({
      destination: Cesium.Cartesian3.fromDegrees(ORIGIN.lon, ORIGIN.lat, 18000000),
      orientation: { heading: 0, pitch: -Math.PI / 2, roll: 0 },
    })

    clickHandler = new Cesium.ScreenSpaceEventHandler(v.scene.canvas)
    clickHandler.setInputAction((movement) => onPick(movement), Cesium.ScreenSpaceEventType.LEFT_CLICK)
    clickHandler.setInputAction((movement) => onHover(movement), Cesium.ScreenSpaceEventType.MOUSE_MOVE)

    resizeObserver = new ResizeObserver(() => { if (viewerRef && !destroyed) viewerRef.resize() })
    resizeObserver.observe(cesiumHost.value)

    fpsTimer = setInterval(() => {
      if (!viewerRef || destroyed) return
      const now = performance.now()
      if (frameClock > 0) {
        fps.value = Math.round((frameCount * 1000) / (now - frameClock))
      }
      frameCount = 0
      frameClock = now
      const tiles = damTileset.value
      if (tiles) {
        const stats = tiles.statistics || {}
        triangleText.value = stats.numberOfTrianglesSelected !== undefined
          ? String(stats.numberOfTrianglesSelected)
          : (tiles.tilesLoaded ? '已加载' : '加载中')
        tilesetState.value = tiles.tilesLoaded ? '就绪' : '流式加载'
      }
    }, 900)
    v.scene.postRender.addEventListener(() => { frameCount += 1 })

    loading.value = false
    if (MODEL_GLB_URL) {
      await loadGlbModel()
      loadDefects()
    } else {
      await loadTilesets()
      if (!TILESET_NATIVE) {
        loadExternalModels()
        loadDefects()
      }
    }
  } catch (e) {
    loading.value = false
    errorMsg.value = (e && e.message) ? e.message : String(e)
    // eslint-disable-next-line no-console
    console.error('[cesium] 初始化失败', e)
  }
}


function focusGlbModel(duration = 1.2) {
  if (!viewerRef) return
  const enu = Cesium.Transforms.eastNorthUpToFixedFrame(
    Cesium.Cartesian3.fromDegrees(MODEL_ORIGIN.lon, MODEL_ORIGIN.lat, MODEL_ORIGIN.elev),
  )
  const camEnu = new Cesium.Cartesian3(0, -900, 900)
  const targetEnu = new Cesium.Cartesian3(0, 0, 0)
  const camCart = Cesium.Matrix4.multiplyByPoint(enu, camEnu, new Cesium.Cartesian3())
  const targetCart = Cesium.Matrix4.multiplyByPoint(enu, targetEnu, new Cesium.Cartesian3())
  const direction = Cesium.Cartesian3.normalize(Cesium.Cartesian3.subtract(targetCart, camCart, new Cesium.Cartesian3()), new Cesium.Cartesian3())
  const up = Cesium.Matrix4.multiplyByPointAsVector(enu, new Cesium.Cartesian3(0, 0, 1), new Cesium.Cartesian3())
  viewerRef.camera.flyTo({
    destination: camCart,
    orientation: { direction, up },
    duration,
  })
}

async function loadGlbModel() {
  loading.value = true
  loadingText.value = '正在加载实景三维模型…'
  try {
    const enu = Cesium.Transforms.eastNorthUpToFixedFrame(
      Cesium.Cartesian3.fromDegrees(MODEL_ORIGIN.lon, MODEL_ORIGIN.lat, MODEL_ORIGIN.elev),
    )
    // CESIUM_RTC 中心就是模型局部原点，不能再用模型包围盒中心做二次平移
    const modelMatrix = enu
    const model = await Cesium.Model.fromGltfAsync({
      url: MODEL_GLB_URL,
      upAxis: Cesium.Axis.Z,
      forwardAxis: Cesium.Axis.X,
      modelMatrix,
      scale: 1.0,
      minimumPixelSize: 32,
    })
    if (destroyed || !viewerRef) return
    viewerRef.scene.primitives.add(model)
    glbModel.value = model
    tilesetState.value = '就绪'
    loading.value = false
    setTimeout(() => {
      if (!destroyed && viewerRef && glbModel.value) focusGlbModel(1.2)
    }, 500)
  } catch (e) {
    loading.value = false
    errorMsg.value = '三维模型加载失败：' + (e && e.message ? e.message : String(e))
    // eslint-disable-next-line no-console
    console.error('[cesium] GLB 加载失败', e)
  }
}

async function loadExternalModels() {
  if (MODEL_GLB_URL || TILESET_NATIVE || !viewerRef || !enuFrame.value) return;
  const specs = [
    { url: '/business/models/power-station.glb', x: -155, y: -95, z: 1, scale: 16, label: '坝后电站' },
    { url: '/business/models/hydraulic-a.glb', x: 255, y: -35, z: 1, scale: 10, label: '泄水闸室' },
    { url: '/business/models/hydraulic-d.glb', x: 145, y: -85, z: 1, scale: 10, label: '管理区建筑' },
  ];
  for (const spec of specs) {
    try {
      const model = await Cesium.Model.fromGltfAsync({ url: spec.url });
      if (destroyed || !viewerRef) return;
      const translation = Cesium.Matrix4.fromTranslation(new Cesium.Cartesian3(spec.x, spec.y, spec.z));
      model.modelMatrix = Cesium.Matrix4.multiply(enuFrame.value, translation, new Cesium.Matrix4());
      model.scale = spec.scale;
      model.minimumPixelSize = 18;
      viewerRef.scene.primitives.add(model);
    } catch (e) {
      // 单个 GLB 失败不阻塞主场景
    }
  }
}

function focusNativeModel(duration = 1.2) {
  const dam = damTileset.value
  if (!viewerRef || !dam || !dam.boundingSphere) return
  const sphere = dam.boundingSphere
  const radius = Math.max(sphere.radius || 100, 60)
  viewerRef.camera.flyToBoundingSphere(sphere, {
    duration,
    offset: new Cesium.HeadingPitchRange(
      Cesium.Math.toRadians(25),
      Cesium.Math.toRadians(-35),
      radius * 2.4,
    ),
  })
}

async function loadTilesets() {
  if (!TILESET_URL) {
    tilesetState.value = '未配置'
    return
  }
  loading.value = true
  loadingText.value = '正在加载 3D Tiles（坝体 / 溢洪道 / 库面）…'
  try {
    const dam = await Cesium.Cesium3DTileset.fromUrl(TILESET_URL, {
      maximumScreenSpaceError: 8,
      preferLeaves: true,
      dynamicScreenSpaceError: false,
    })
    if (!TILESET_NATIVE) dam.modelMatrix = enuFrame.value
    viewerRef.scene.primitives.add(dam)
    damTileset.value = dam
    // fromUrl 成功即坝体 tileset 已就绪；不依赖 allTilesLoaded
    tilesetState.value = '就绪'
    dam.allTilesLoaded.addEventListener(() => {
      tilesetState.value = '就绪'
    })

    if (TILESET_NATIVE) {
      // 原生 3D Tiles 自带 transform：直接用 Cesium 定位并飞到模型范围
      setTimeout(() => { if (!destroyed && viewerRef) focusNativeModel(1.2) }, 350)
    }

    // 水面 tileset 单独容错，不能影响坝体主场景
    if (!TILESET_NATIVE && WATER_TILESET_URL) try {
      const water = await Cesium.Cesium3DTileset.fromUrl(WATER_TILESET_URL, {
        maximumScreenSpaceError: 16,
      })
      water.modelMatrix = enuFrame.value
      water.style = new Cesium.Cesium3DTileStyle({ color: "color('rgba(24,92,128,0.55)')" })
      water.show = showWater.value
      viewerRef.scene.primitives.add(water)
      waterTileset.value = water
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn('[cesium] 水面 tileset 加载失败，保留坝体场景', e)
    }
  } catch (e) {
    errorMsg.value = '3D Tiles 加载失败：' + (e && e.message ? e.message : String(e))
  } finally {
    loading.value = false
  }
}

// 与 3D Tiles 同坐标系的演示点位（仅当接口返回空列表时启用，便于演示三维联动）
const DEMO_DEFECTS = [
  { id: 'demo-1', code: 'QC-2026-0102', category: 'CR', level: 'Ⅰ', status: 'PROCESSING', confidence: 0.941, part: '上游坝坡', station: '0+380', enu: [120, -79, 30], size: { lengthMm: 3200, widthMm: 5.8 } },
  { id: 'demo-2', code: 'QC-2026-0103', category: 'SP', level: 'Ⅰ', status: 'TODO', confidence: 0.902, part: '下游坝脚', station: '0+140', enu: [140, -98.2, 1.4], size: { lengthMm: 4200, widthMm: 900 } },
  { id: 'demo-3', code: 'QC-2026-0101', category: 'CR', level: 'Ⅱ', status: 'PENDING_REVIEW', confidence: 0.874, part: '上游坝坡', station: '0+120', enu: [-90, 66.4, 26], size: { lengthMm: 1860, widthMm: 3.4 } },
  { id: 'demo-4', code: 'QC-2026-0106', category: 'SL', level: 'Ⅱ', status: 'PROCESSING', confidence: 0.816, part: '下游坝坡', station: '0+200', enu: [-200, -79, 18], size: { lengthMm: 3100, widthMm: 1400 } },
  { id: 'demo-5', code: 'QC-2026-0105', category: 'CS', level: 'Ⅲ', status: 'TODO', confidence: 0.842, part: '溢洪道泄槽', station: 'Y0+035', enu: [345, -11, 39.4], size: { lengthMm: 680, widthMm: 420 } },
  { id: 'demo-6', code: 'QC-2026-0109', category: 'JT', level: 'Ⅲ', status: 'TODO', confidence: 0.744, part: '溢洪道底板', station: 'Y0+008', enu: [352, -22, 37.2], size: { lengthMm: 2200, widthMm: 60 } },
  { id: 'demo-7', code: 'QC-2026-0110', category: 'BI', level: 'Ⅳ', status: 'CLOSED', confidence: 0.912, part: '下游坝坡', station: '0+310', enu: [210, -106.5, 7], size: { lengthMm: 5000, widthMm: 2600 } },
  { id: 'demo-8', code: 'QC-2026-0111', category: 'DF', level: 'Ⅲ', status: 'TODO', confidence: 0, part: '坝顶', station: '0+240', enu: [40, 0, 47], size: { lengthMm: 6000, widthMm: 1200 } },
];

async function loadDefects() {
  try {
    const list = await fetchDefectsGeo()
    if (MODEL_GLB_URL) {
      // 当前实景模型为尾坑水库：只显示模型附近病害，避免把青岚演示点带到尾坑场景
      const nearby = (Array.isArray(list) ? list : []).filter((d) => (
        typeof d.lon === 'number' && typeof d.lat === 'number'
        && Math.abs(d.lon - MODEL_ORIGIN.lon) < 0.02
        && Math.abs(d.lat - MODEL_ORIGIN.lat) < 0.02
      ))
      defects.value = nearby
      renderDefectEntities()
      return
    }
    defects.value = (Array.isArray(list) && list.length) ? list : DEMO_DEFECTS
    renderDefectEntities()
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('[cesium] 病害点位加载失败', e)
    defects.value = MODEL_GLB_URL ? [] : DEMO_DEFECTS
    renderDefectEntities()
  }
}

function renderDefectEntities() {
  const v = viewerRef
  if (!v || !enuFrame.value) return
  defectEntities.forEach((en) => v.entities.remove(en))
  defectEntities.length = 0
  defects.value.forEach((d) => {
    let cart
    if (Array.isArray(d.enu) && d.enu.length === 3 && Math.abs(d.enu[0]) < 8000) {
      cart = enuToCartesian(d.enu)
    } else if (d.lon !== undefined && d.lat !== undefined) {
      const markerElev = (d.elev !== undefined ? Number(d.elev) : ORIGIN.elev) + (MODEL_GLB_URL ? Number(MODEL_ORIGIN.elev) : 0)
      cart = Cesium.Cartesian3.fromDegrees(d.lon, d.lat, markerElev)
    } else {
      return
    }
    const color = Cesium.Color.fromCssColorString(levelColor(d.level))
    const icon = defectPinForLevel(d.level)
    const entity = v.entities.add({
      id: 'defect-' + d.id,
      name: d.code || d.id,
      position: cart,
      billboard: {
        image: icon,
        width: 30,
        height: 42,
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
        pixelOffset: new Cesium.Cartesian2(0, 4),
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        scaleByDistance: new Cesium.NearFarScalar(300, 1.25, 4000, 0.7),
        scale: new Cesium.CallbackProperty(() => 1 + 0.10 * Math.sin(Date.now() / 420 + Number(d.id)), false),
      },
      properties: { defectId: d.id, code: d.code, level: d.level },
    })
    entity.show = showDefects.value
    defectEntities.push(entity)
  })
}

function markerPayload(d) {
  if (!d) return null;
  return {
    id: d.id, code: d.code, category: d.category, categoryName: d.categoryName,
    level: d.level, status: d.status, part: d.part, station: d.station,
    confidence: d.confidence, foundTime: d.foundTime, imageUrl: d.imageUrl,
    size: d.size ? { lengthMm: d.size.lengthMm, widthMm: d.size.widthMm } : null,
    aiAdvice: d.aiAdvice
  };
}

function postSceneMarker(type, payload) {
  if (window.parent && window.parent !== window) {
    window.parent.postMessage(JSON.parse(JSON.stringify(Object.assign({ type }, payload || {}))), '*')
  }
}

function defectFromPick(picked) {
  if (!Cesium.defined(picked) || !picked.id) return null;
  const raw = picked.id.id;
  if (typeof raw !== 'string' || raw.indexOf('defect-') !== 0) return null;
  const id = raw.slice('defect-'.length);
  return defects.value.find((d) => String(d.id) === String(id)) || { id, code: '' };
}

function onCesiumLeave() {
  lastHoverDefectId = null;
  postSceneMarker('scene-marker-hover', { marker: null });
}

function onHover(movement) {
  if (!viewerRef || !movement.endPosition) return;
  const picked = viewerRef.scene.pick(movement.endPosition);
  const defect = defectFromPick(picked);
  const id = defect ? defect.id : null;
  if (String(id) === String(lastHoverDefectId)) return;
  lastHoverDefectId = id;
  let x = movement.endPosition.x;
  let y = movement.endPosition.y;
  // 以 billboard 的实体锚点定位，避免跟随鼠标落点错位
  try {
    if (picked && picked.id && picked.id.position) {
      const cart = picked.id.position.getValue(viewerRef.clock.currentTime);
      const pixel = viewerRef.scene.cartesianToCanvasCoordinates(cart);
      if (pixel) {
        x = pixel.x;
        y = pixel.y - 44;
      }
    }
  } catch (e) { /* 回退到鼠标位置 */ }
  postSceneMarker('scene-marker-hover', {
    marker: markerPayload(defect),
    x,
    y,
  });
}

function onPick(movement) {
  if (!viewerRef) return
  const picked = viewerRef.scene.pick(movement.position)
  if (Cesium.defined(picked) && picked.id) {
    const id = picked.id.id
    if (typeof id === 'string' && id.indexOf('defect-') === 0) {
      const defId = id.slice('defect-'.length)
      postSceneMarker('scene-marker-click', { id: defId, marker: markerPayload(defectFromPick(picked)) })
      openDefect(defId)
      return
    }
  }
  postSceneMarker('scene-marker-hover', { marker: null })
  closePanel()
}

async function openDefect(id) {
  selectedDefect.value = defects.value.find((d) => String(d.id) === String(id)) || { id, code: '' }
  detailLoading.value = true
  detail.value = null
  try {
    const data = await fetchDefectDetail(id)
    detail.value = data
  } catch (e) {
    ElMessage.warning('病害详情加载失败：' + (e && e.message ? e.message : String(e)))
    detail.value = {
      id, code: selectedDefect.value.code, category: selectedDefect.value.category,
      level: selectedDefect.value.level, status: selectedDefect.value.status,
      confidence: selectedDefect.value.confidence, part: selectedDefect.value.part,
      station: selectedDefect.value.station, size: selectedDefect.value.size,
      foundTime: selectedDefect.value.foundTime, imageUrl: selectedDefect.value.imageUrl,
      aiAdvice: '详情接口不可用，请稍后重试。', geo: { elev: selectedDefect.value.elev },
    }
  } finally {
    detailLoading.value = false
  }
}

function closePanel() {
  selectedDefect.value = null
  detail.value = null
  detailLoading.value = false
}

function flyToDefect() {
  if (!viewerRef || !selectedDefect.value) return
  const d = selectedDefect.value
  let cart
  if (Array.isArray(d.enu) && d.enu.length === 3) cart = enuToCartesian(d.enu)
  else if (d.lon !== undefined) cart = Cesium.Cartesian3.fromDegrees(d.lon, d.lat, (d.elev || ORIGIN.elev) + 6)
  if (!cart) return
  viewerRef.camera.flyToBoundingSphere(new Cesium.BoundingSphere(cart, 60), {
    duration: 1.2,
    offset: new Cesium.HeadingPitchRange(Cesium.Math.toRadians(20), Cesium.Math.toRadians(-32), 130),
  })
}

function focusDefectById(id) {
  const d = defects.value.find((x) => String(x.id) === String(id))
  if (!d) return
  selectedDefect.value = d
  openDefect(d.id)
  setTimeout(() => { if (selectedDefect.value) flyToDefect() }, 220)
}

function flyToGlobe() {
  if (!viewerRef) return
  closePanel()
  let lon = MODEL_GLB_URL ? MODEL_ORIGIN.lon : ORIGIN.lon
  let lat = MODEL_GLB_URL ? MODEL_ORIGIN.lat : ORIGIN.lat
  if (!MODEL_GLB_URL && TILESET_NATIVE && damTileset.value && damTileset.value.boundingSphere) {
    const carto = Cesium.Cartographic.fromCartesian(damTileset.value.boundingSphere.center)
    lon = Cesium.Math.toDegrees(carto.longitude)
    lat = Cesium.Math.toDegrees(carto.latitude)
  }
  viewerRef.camera.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(lon, lat, 18000000),
    orientation: { heading: 0, pitch: -Math.PI / 2, roll: 0 },
    duration: 1.8,
  })
  ElMessage.success('已切换到全球视角，可继续滚轮缩放查看地球')
}

function resetView() {
  if (!viewerRef) return
  if (MODEL_GLB_URL && glbModel.value) {
    focusGlbModel(1.0)
    closePanel()
    return
  }
  if (TILESET_NATIVE && damTileset.value) {
    focusNativeModel(1.0)
    closePanel()
    return
  }
  if (!enuFrame.value) return
  const targetEnu = VIEW_TARGET
  const camEnu = [targetEnu.east + VIEW_OFFSET.east, targetEnu.north + VIEW_OFFSET.north, targetEnu.up + VIEW_OFFSET.up]
  const targetCart = enuToCartesian([targetEnu.east, targetEnu.north, targetEnu.up])
  const camCart = enuToCartesian(camEnu)
  const dirEnu = new Cesium.Cartesian3(targetEnu.east - camEnu[0], targetEnu.north - camEnu[1], targetEnu.up - camEnu[2])
  const dirWorld = Cesium.Matrix4.multiplyByPointAsVector(enuFrame.value, dirEnu, new Cesium.Cartesian3())
  const upWorld = Cesium.Matrix4.multiplyByPointAsVector(enuFrame.value, new Cesium.Cartesian3(0, 0, 1), new Cesium.Cartesian3())
  Cesium.Cartesian3.normalize(dirWorld, dirWorld)
  Cesium.Cartesian3.normalize(upWorld, upWorld)
  viewerRef.camera.flyTo({
    destination: camCart,
    orientation: { direction: dirWorld, up: upWorld },
    duration: 1.1,
    complete: () => {
      // 飞行结束后按目标包围球收敛一次，保证构图稳定
      viewerRef.camera.viewBoundingSphere(new Cesium.BoundingSphere(targetCart, 320), new Cesium.HeadingPitchRange(Cesium.Math.toRadians(-38), Cesium.Math.toRadians(-26), 720))
    },
  })
  closePanel()
}

function toggleDefects() {
  showDefects.value = !showDefects.value
  defectEntities.forEach((e) => { e.show = showDefects.value })
}

function toggleWater() {
  showWater.value = !showWater.value
  if (waterTileset.value) waterTileset.value.show = showWater.value
}

async function toggleFullscreen() {
  const el = document.querySelector('.cesium-root')
  if (!document.fullscreenElement) {
    if (el && el.requestFullscreen) await el.requestFullscreen()
    isFullscreen.value = true
  } else {
    if (document.exitFullscreen) await document.exitFullscreen()
    isFullscreen.value = false
  }
}

async function retry() {
  errorMsg.value = ''
  if (viewerRef) {
    try { viewerRef.destroy() } catch (e) { /* ignore */ }
    viewerRef = null
  }
  await nextTick()
  await initViewer()
}

function onEmbedMessage(event) {
  const data = event.data || {}
  if (data.type === 'cesium-globe') flyToGlobe()
  if (data.type === 'cesium-reset') resetView()
  if (data.type === 'cesium-defects' && showDefects.value !== !!data.visible) toggleDefects()
  if (data.type === 'cesium-water' && showWater.value !== !!data.visible) toggleWater()
  if (data.type === 'cesium-focus' && data.id != null) focusDefectById(data.id)
}

onMounted(() => {
  window.addEventListener('message', onEmbedMessage)
  if (cesiumHost.value) cesiumHost.value.addEventListener('pointerleave', onCesiumLeave)
  initViewer()
})

onBeforeUnmount(() => {
  window.removeEventListener('message', onEmbedMessage)
  if (cesiumHost.value) cesiumHost.value.removeEventListener('pointerleave', onCesiumLeave)
  destroyed = true
  if (fpsTimer) clearInterval(fpsTimer)
  if (resizeObserver) resizeObserver.disconnect()
  if (clickHandler) clickHandler.destroy()
  if (viewerRef) {
    try { viewerRef.destroy() } catch (e) { /* ignore */ }
    viewerRef = null
  }
})
</script>

<style scoped>
.cesium-root.is-embedded { min-height: 0; height: 100%; }
.cesium-root.is-embedded .cz-toolbar,
.cesium-root.is-embedded .cz-legend,
.cesium-root.is-embedded .cz-panel { display: none; }
.cesium-root {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-height: 520px;
  background: #0a0d0b;
  overflow: hidden;
}
.cz-toolbar {
  height: 50px;
  flex: none;
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 0 14px;
  background: linear-gradient(180deg, rgba(8, 32, 50, 0.97), rgba(5, 21, 35, 0.9));
  border-bottom: 1px solid rgba(200, 169, 126, 0.18);
  z-index: 5;
}
.cz-brand { display: flex; align-items: center; gap: 8px; white-space: nowrap; }
.cz-dot { width: 7px; height: 7px; border-radius: 50%; background: #c8a97e; box-shadow: 0 0 10px rgba(200, 169, 126, 0.9); }
.cz-title { font-size: 14.5px; font-weight: 600; letter-spacing: 0.8px; color: #f2fcff; }
.cz-sub { font-size: 10.5px; color: #6f7168; padding-left: 8px; border-left: 1px solid rgba(200, 169, 126, 0.16); }
.cz-hud { display: flex; gap: 14px; }
.hud-item { display: flex; flex-direction: column; line-height: 1.25; }
.hud-item i { font-style: normal; font-size: 9.5px; color: #6f7168; }
.hud-item b { font-size: 12px; color: #cdf3ff; font-variant-numeric: tabular-nums; }
.cz-spacer { flex: 1; }
.cz-actions { display: flex; gap: 8px; }
.cz-actions :deep(.el-button) { background: rgba(16, 21, 18,  0.7); border-color: rgba(200, 169, 126, 0.22); }
.cz-stage { position: relative; flex: 1; min-height: 0; }
.cz-stage :deep(.cesium-viewer) { position: absolute; inset: 0; }
.cz-stage :deep(.cesium-viewer-bottom) { left: 10px; bottom: 4px; }
.cz-stage :deep(.cesium-widget-credits) { font-size: 10px; opacity: 0.6; }
.cz-legend {
  position: absolute; left: 12px; bottom: 12px; z-index: 3;
  display: flex; align-items: center; gap: 10px; padding: 6px 10px;
  font-size: 10.5px; color: #b8b3a6;
  background: rgba(10, 13, 11, 0.74); border: 1px solid rgba(200, 169, 126, 0.16);
  border-radius: 6px; backdrop-filter: blur(6px);
}
.legend-title { color: #6d879c; }
.legend-item { display: inline-flex; align-items: center; gap: 4px; }
.legend-item i { width: 7px; height: 7px; border-radius: 50%; box-shadow: 0 0 6px currentColor; }
.legend-tip { color: #55707f; padding-left: 6px; border-left: 1px solid rgba(200, 169, 126, 0.14); }
.cz-loading {
  position: absolute; inset: 50px 0 0 0; z-index: 8;
  display: flex; align-items: center; justify-content: center; gap: 10px;
  font-size: 12px; color: #9fe2f2;
  background: radial-gradient(700px 460px at 50% 42%, rgba(12, 48, 70, 0.72), rgba(10, 13, 11, 0.97));
}
.cz-loading :deep(.el-icon) { font-size: 24px; color: #c8a97e; }
.cz-error {
  position: absolute; top: 72px; left: 50%; transform: translateX(-50%); z-index: 9;
  display: flex; align-items: flex-start; gap: 10px; max-width: 640px;
  padding: 12px 14px; font-size: 11.5px; color: #ffd9d9;
  background: rgba(52, 16, 16, 0.92); border: 1px solid rgba(201, 123, 99, 0.45); border-radius: 8px;
}
.cz-error b { display: block; margin-bottom: 3px; color: #ffb4b4; }
.cz-error p { margin: 2px 0; color: #f0b6b6; }
.cz-error-tip { color: #c98b8b !important; }
.cz-panel {
  position: absolute; top: 62px; right: 12px; width: 316px; z-index: 7;
  max-height: calc(100% - 84px); display: flex; flex-direction: column;
  background: linear-gradient(180deg, rgba(16, 21, 18, 0.96), rgba(5, 19, 31, 0.98));
  border: 1px solid rgba(200, 169, 126, 0.22); border-radius: 10px;
  box-shadow: 0 18px 46px rgba(0, 0, 0, 0.5); overflow: hidden;
}
.cz-fade-enter-active, .cz-fade-leave-active { transition: opacity 0.22s ease, transform 0.22s ease; }
.cz-fade-enter-from, .cz-fade-leave-to { opacity: 0; transform: translateX(10px); }
.panel-head { position: relative; padding: 10px 12px 8px; border-bottom: 1px solid rgba(200, 169, 126, 0.14); }
.ph-l1 { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.ph-l1 b { font-size: 13.5px; }
.ph-code { margin-top: 4px; font-size: 10px; color: #6f7168; letter-spacing: 0.5px; }
.ph-close { position: absolute; right: 6px; top: 6px; color: #7f98ab; }
.panel-body { padding: 10px 12px 14px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; }
.cz-img { width: 100%; height: 122px; border-radius: 8px; overflow: hidden; border: 1px solid rgba(200, 169, 126, 0.18); background: #061a2a; }
.cz-img :deep(img) { width: 100%; height: 100%; object-fit: cover; }
.img-fallback { height: 100%; display: flex; align-items: center; justify-content: center; font-size: 11px; color: #6f7168; background: linear-gradient(135deg, #0a2338, #06192a); }
.kv-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px 10px; }
.kv { display: flex; flex-direction: column; gap: 1px; padding: 6px 8px; border-radius: 6px; background: rgba(200, 169, 126, 0.04); border: 1px solid rgba(200, 169, 126, 0.08); }
.kv i { font-style: normal; font-size: 9.5px; color: #6f7168; }
.kv b { font-size: 11.5px; color: #f0ece2; word-break: break-all; }
.cz-advice { padding: 8px 9px; border-radius: 7px; border: 1px dashed rgba(200, 169, 126, 0.22); background: rgba(200, 169, 126, 0.04); }
.advice-title { display: flex; align-items: center; gap: 5px; font-size: 10.5px; color: #b7c9c4; margin-bottom: 4px; }
.cz-advice p { margin: 0; font-size: 10.5px; line-height: 1.75; color: #9fb6c9; }
.panel-actions { display: flex; gap: 6px; flex-wrap: wrap; }
</style>
