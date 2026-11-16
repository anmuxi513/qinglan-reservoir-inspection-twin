<template>
  <div class="cp" :class="'mode-' + activeStage">
    <!-- 全屏三维舞台 -->
    <div class="cp-map">
      <CesiumTwinView v-if="activeStage === 'cesium'" embedded class="cp-native-scene" />
      <VrView v-else-if="activeStage === 'vr'" embedded class="cp-native-scene" />
      <div class="cp-map-wash"></div>
      <div class="cp-map-vignette"></div>
    </div>

    <!-- 头部：居中标题 + 右上后台入口 -->
    <header class="cp-head">
      <div class="cp-title">
        <span class="cp-title-rule"></span>
        <h1>智能巡检平台</h1>
        <span class="cp-title-rule"></span>
      </div>
      <button class="cp-admin" type="button" @click="go('/inspection')">后台管理 <span>↗</span></button>
    </header>

    <!-- 头部下方：时间范围查询 -->
    <div class="cp-time" role="search" aria-label="时间范围查询">
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        value-format="YYYY-MM-DD"
        range-separator="—"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        popper-class="cp-date-popper"
        :clearable="true"
        @change="onRangeChange"
      />
      <button class="cp-time-btn" type="button" title="查询" @click="applyRange"><el-icon><Search /></el-icon></button>
    </div>

    <!-- 左侧：工程 / 巡查 / 病害分布 -->
    <aside class="cp-rail cp-left" aria-label="工程运行与巡检总览">
      <section class="cp-panel cp-operation cp-device-panel">
        <div class="cp-card-head">
          <h2>设备运行</h2>
          <div class="cp-card-actions">
            <div class="cp-card-tabs">
              <button type="button" :class="{ active: deviceTab === 'overview' }" @click="deviceTab = 'overview'">设备总览</button>
              <button type="button" :class="{ active: deviceTab === 'alarm' }" @click="deviceTab = 'alarm'">离线告警</button>
            </div>
            <button class="cp-card-detail" type="button" @click="go('/monitor')">详情</button>
          </div>
        </div>

        <div v-if="deviceTab === 'overview'" class="cp-device-body">
          <div class="cp-device-hero">
            <div class="cp-gauge cp-device-gauge" :style="{ '--pct': deviceOnlinePercent + '%' }">
              <div class="cp-gauge-core"><b>{{ deviceStats.online }}</b><em>在线设备</em></div>
            </div>
            <div class="cp-device-facts">
              <div><span>设备总数</span><b>{{ deviceStats.total }}<small>台</small></b><em>机场 / 无人机 / 监测</em></div>
              <div><span>在线率</span><b>{{ deviceOnlinePercent }}<small>%</small></b><em>较昨日 +1.2%</em></div>
              <div><span>异常设备</span><b class="warn">{{ deviceStats.abnormal }}<small>台</small></b><em>1 离线 · 1 告警</em></div>
              <div><span>数据更新</span><b>{{ deviceStats.heartbeat }}<small>s</small></b><em>最近心跳</em></div>
            </div>
          </div>
          <div class="cp-device-list">
            <div v-for="device in deviceList" :key="device.name" class="cp-device-row">
              <span class="cp-device-dot" :class="device.status"></span>
              <b>{{ device.name }}</b>
              <span class="cp-device-model">{{ device.model }}</span>
              <em>{{ device.metric }}</em>
              <i :class="device.status">{{ device.statusText }}</i>
            </div>
          </div>
        </div>

        <div v-else class="cp-device-alarms">
          <div v-for="alarm in deviceAlarmList" :key="alarm.title" class="cp-device-alarm">
            <span class="cp-device-dot" :class="alarm.status"></span>
            <div><b>{{ alarm.title }}</b><span>{{ alarm.desc }}</span></div>
            <em>{{ alarm.time }}</em>
          </div>
          <div class="cp-device-alarm-note">离线设备请及时检查供电与网络；告警设备已进入监测处置流程。</div>
        </div>

        <div class="cp-card-foot"><span>设备在线 {{ deviceOnlinePercent }}%</span><i class="cp-foot-dot"></i><span>异常 {{ deviceStats.abnormal }} 台</span></div>
      </section>

      <section class="cp-panel cp-patrol">
        <div class="cp-card-head">
          <h2>巡查任务</h2>
          <div class="cp-card-actions">
            <div class="cp-card-tabs">
              <button type="button" :class="{ active: cardTabs.patrol === 'tasks' }" @click="cardTabs.patrol = 'tasks'">任务</button>
              <button type="button" :class="{ active: cardTabs.patrol === 'progress' }" @click="cardTabs.patrol = 'progress'">进度</button>
            </div>
            <button class="cp-card-detail" type="button" @click="go('/inspection')">详情</button>
          </div>
        </div>
        <div v-if="cardTabs.patrol === 'tasks'" class="cp-patrol-body">
          <div class="cp-patrol-hero">
            <div class="cp-ring" :style="{ '--pct': patrolPercent + '%' }"><div><b>{{ patrolPercent }}<small>%</small></b><span>任务完成率</span></div></div>
            <div class="cp-patrol-facts">
              <div><span>任务总数</span><b>{{ rangeTasks.length }}</b></div>
              <div><span>已完成</span><b class="ok">{{ doneTasks }}</b></div>
              <div><span>待复核</span><b class="gold">{{ stats.pendingReview || 0 }}</b></div>
            </div>
          </div>
          <div class="cp-echart cp-task-chart"><div class="cp-echart-label"><span>近 7 日完成趋势</span><b>{{ doneTasks }} / {{ rangeTasks.length }}</b></div><MiniChart :option="taskChartOption" /></div>
          <div class="cp-task-list cp-task-list-compact">
            <button v-for="(task, index) in rangeTasks.slice(0, 1)" :key="task.id" type="button" class="cp-task-row" @click="go('/inspection')"><i>{{ String(index + 1).padStart(2, '0') }}</i><span>{{ task.name }}</span><em>{{ task.progress || 0 }}%</em><b :class="'st-' + (task.status || '').toLowerCase()">{{ taskStatusText(task.status) }}</b></button>
            <div v-if="!rangeTasks.length" class="cp-empty">当前范围暂无任务</div>
          </div>
        </div>
        <div v-else class="cp-progress-wrap cp-progress-rich">
          <div class="cp-progress-big"><b>{{ patrolPercent }}<small>%</small></b><span>已完成 {{ doneTasks }} / {{ rangeTasks.length }} 项</span></div>
          <div class="cp-track"><i :style="{ width: patrolPercent + '%' }"></i></div>
          <div class="cp-task-stats"><div v-for="item in taskStatusStats" :key="item.label"><b>{{ item.value }}</b><span>{{ item.label }}</span></div></div>
          <div class="cp-next-task"><span>下一项</span><b>{{ nextTask ? nextTask.name : '暂无' }}</b><em v-if="nextTask">{{ nextTask.progress || 0 }}%</em></div>
          <svg class="cp-spark cp-spark-wide" viewBox="0 0 156 30" preserveAspectRatio="none" aria-hidden="true"><polyline :points="taskSpark" fill="none" stroke="#97c6b0" stroke-width="1.4" /></svg>
        </div>
        <div class="cp-card-foot"><span>计划 {{ rangeTasks.length }} 项</span><i class="cp-foot-dot"></i><span>完成 {{ doneTasks }} 项</span></div>
      </section>

      <section class="cp-panel cp-parts">
        <div class="cp-card-head">
          <h2>病害分布</h2>
          <div class="cp-card-actions">
            <div class="cp-card-tabs">
              <button type="button" :class="{ active: cardTabs.parts === 'part' }" @click="cardTabs.parts = 'part'">部位</button>
              <button type="button" :class="{ active: cardTabs.parts === 'level' }" @click="cardTabs.parts = 'level'">等级</button>
            </div>
            <button class="cp-card-detail" type="button" @click="go('/defects')">详情</button>
          </div>
        </div>
        <div v-if="cardTabs.parts === 'part'" class="cp-parts-body">
          <div class="cp-parts-hero">
            <div class="cp-parts-total"><b>{{ levelTotal }}</b><span>处病害</span></div>
            <div class="cp-parts-facts"><div><span>高发部位</span><b>{{ topPart.name }}</b><em>{{ topPart.value }} 处</em></div><div><span>较重 / 严重</span><b class="warn">{{ criticalCount }}</b><em>处</em></div></div>
          </div>
          <div class="cp-part-list"><div v-for="(item, index) in partRank.slice(0, 4)" :key="item.name" class="cp-part"><i>{{ String(index + 1).padStart(2, '0') }}</i><span>{{ item.name }}</span><div class="cp-part-bar"><b :style="{ width: item.pct + '%' }"></b></div><em>{{ item.value }}</em></div><div v-if="!partRank.length" class="cp-empty">当前范围暂无病害</div></div>
        </div>
        <div v-else class="cp-levels cp-levels-rich">
          <div class="cp-levels-head"><span>风险构成</span><b>{{ criticalCount }} 处需重点关注</b></div>
          <div v-for="lv in levelStats" :key="lv.level" class="cp-level"><i>{{ lv.level }}</i><div class="cp-level-track"><b :class="'lv' + lv.level" :style="{ width: lv.pct + '%' }"></b></div><em>{{ String(lv.value).padStart(2, '0') }}</em></div>
          <div class="cp-level-legend"><span>Ⅰ 轻微</span><span>Ⅱ 一般</span><span>Ⅲ 较重</span><span>Ⅳ 严重</span></div>
        </div>
        <div class="cp-card-foot"><span>共 {{ levelTotal }} 处</span><i class="cp-foot-dot"></i><span>{{ partRank.length }} 个部位</span></div>
      </section>
    </aside>

    <!-- 右侧：病害统计 / 风险 / 告警 -->
    <aside class="cp-rail cp-right" aria-label="病害风险与监测告警">
      <section class="cp-panel cp-disease">
        <div class="cp-card-head">
          <h2>病害统计</h2>
          <div class="cp-card-actions">
            <div class="cp-card-tabs">
              <button type="button" :class="{ active: cardTabs.disease === 'status' }" @click="cardTabs.disease = 'status'">状态</button>
              <button type="button" :class="{ active: cardTabs.disease === 'category' }" @click="cardTabs.disease = 'category'">类别</button>
            </div>
            <button class="cp-card-detail" type="button" @click="go('/defects')">详情</button>
          </div>
        </div>
        <template v-if="cardTabs.disease === 'status'">
          <div class="cp-disease-hero">
            <div class="cp-echart cp-donut-chart"><MiniChart :option="diseaseChartOption" /><span class="cp-donut-center">{{ stats.closedRate || 0 }}%<small>闭环</small></span></div>
            <div class="cp-disease-total"><b>{{ String(stats.defectTotal || 0).padStart(2, '0') }}</b><span>处<br><small>累计病害</small></span></div>
            <div class="cp-disease-badge"><span>待复核</span><b>{{ stats.pendingReview || 0 }}</b><em>处</em></div>
          </div>
          <div class="cp-disease-metrics"><div v-for="item in defectStatusStats" :key="item.label"><b>{{ item.value }}</b><span>{{ item.label }}</span></div></div>
          <div class="cp-disease-footnote"><span>本月新增 <b>{{ rangeDefects.length }}</b> 处</span><span>闭环率目标 ≥ 90%</span></div>
        </template>
        <div v-else class="cp-category-list cp-category-rich">
          <div class="cp-cat-head"><span>病害类别分布</span><b>{{ categoryStats.length }} 类</b></div>
          <div v-for="item in categoryStats" :key="item.name" class="cp-category-row"><span>{{ item.name }}</span><div class="cp-category-bar"><b :style="{ width: item.pct + '%' }"></b></div><em>{{ item.value }}</em></div>
          <div v-if="!categoryStats.length" class="cp-empty">当前范围暂无病害</div>
        </div>
        <div class="cp-card-foot"><span>闭环率 {{ stats.closedRate || 0 }}%</span><i class="cp-foot-dot"></i><span>待复核 {{ stats.pendingReview || 0 }} 处</span></div>
      </section>

      <section class="cp-panel cp-risk">
        <div class="cp-card-head">
          <h2>风险分级</h2>
          <div class="cp-card-actions">
            <div class="cp-card-tabs">
              <button type="button" :class="{ active: cardTabs.risk === 'level' }" @click="cardTabs.risk = 'level'">等级</button>
              <button type="button" :class="{ active: cardTabs.risk === 'part' }" @click="cardTabs.risk = 'part'">部位</button>
            </div>
            <button class="cp-card-detail" type="button" @click="go('/defects')">详情</button>
          </div>
        </div>
        <template v-if="cardTabs.risk === 'level'">
          <div class="cp-risk-hero"><div class="cp-risk-gauge"><b>{{ riskScore }}</b><span>风险指数</span></div><div class="cp-risk-summary"><span>最高风险等级</span><b>{{ highestRiskLevel }}</b><em>重点部位 {{ topPart.name }}</em></div></div>
          <div class="cp-levels"><div v-for="lv in levelStats" :key="lv.level" class="cp-level"><i>{{ lv.level }}</i><div class="cp-level-track"><b :class="'lv' + lv.level" :style="{ width: lv.pct + '%' }"></b></div><em>{{ String(lv.value).padStart(2, '0') }}</em></div><div class="cp-level-legend"><span>Ⅰ 轻微</span><span>Ⅱ 一般</span><span>Ⅲ 较重</span><span>Ⅳ 严重</span></div></div>
        </template>
        <div v-else class="cp-risk-list cp-risk-rich">
          <div class="cp-cat-head"><span>风险部位排序</span><b>按加权风险值</b></div>
          <div v-for="(item, index) in riskParts" :key="item.name" class="cp-risk-row"><i>{{ String(index + 1).padStart(2, '0') }}</i><span>{{ item.name }}</span><div class="cp-risk-bar"><b :style="{ width: item.pct + '%' }"></b></div><em>{{ item.score }}</em></div>
          <div v-if="!riskParts.length" class="cp-empty">当前范围暂无风险数据</div>
        </div>
        <div class="cp-card-foot"><span>最高风险 {{ highestRiskLevel }}</span><i class="cp-foot-dot"></i><span>风险点 {{ levelTotal }} 处</span></div>
      </section>

      <section class="cp-panel cp-alerts">
        <div class="cp-card-head">
          <h2>监测告警</h2>
          <div class="cp-card-actions">
            <div class="cp-card-tabs">
              <button type="button" :class="{ active: cardTabs.alarm === 'list' }" @click="cardTabs.alarm = 'list'">告警</button>
              <button type="button" :class="{ active: cardTabs.alarm === 'status' }" @click="cardTabs.alarm = 'status'">状态</button>
            </div>
            <button class="cp-card-detail" type="button" @click="go('/monitor')">详情</button>
          </div>
        </div>
        <div v-if="cardTabs.alarm === 'list'" class="cp-alert-rich">
          <div class="cp-alert-hero"><div class="cp-alert-big"><b>{{ alarmStatusStats.active }}</b><span>未处理告警</span></div><div class="cp-echart cp-alert-chart"><MiniChart :option="alarmChartOption" /></div></div>
          <div class="cp-alert-levels"><div v-for="item in alarmLevelStats" :key="item.label"><span>{{ item.label }}</span><div><b :style="{ width: item.pct + '%' }"></b></div><em>{{ item.value }}</em></div></div>
          <div class="cp-alert-list"><button v-for="alarm in rangeAlarms.slice(0, 2)" :key="alarm.id" type="button" class="cp-alert" @click="go('/monitor')"><i :class="alarm.level">{{ levelText(alarm.level) }}</i><span><b>{{ alarm.title }}</b><small>{{ alarm.time }}</small></span><em :class="{ unread: alarm.status !== 'ACKED' }"></em></button><div v-if="!rangeAlarms.length" class="cp-empty">当前范围暂无告警</div></div>
        </div>
        <div v-else class="cp-alarm-stats cp-alarm-status-rich">
          <div class="cp-alarm-summary"><b>{{ alarmStatusStats.active }}</b><span>未处理</span><b>{{ alarmStatusStats.acked }}</b><span>已确认</span></div>
          <div class="cp-alarm-bars"><div v-for="item in alarmLevelStats" :key="item.label"><span>{{ item.label }}</span><div class="cp-alarm-bar"><b :style="{ width: item.pct + '%' }"></b></div><em>{{ item.value }}</em></div></div>
          <div class="cp-alert-status-note">告警确认后进入处置流程，超时自动升级</div>
        </div>
        <div class="cp-card-foot"><span>未处理 {{ alarmStatusStats.active }}</span><i class="cp-foot-dot"></i><span>已确认 {{ alarmStatusStats.acked }}</span></div>
      </section>
    </aside>

    <!-- 底部：图例贴左卡片右侧，模式居中，控件贴右卡片左侧 -->
    <div class="cp-legend">
      <span class="cp-legend-title">病害等级</span>
      <span class="cp-legend-item"><i class="lv1"></i>Ⅰ</span>
      <span class="cp-legend-item"><i class="lv2"></i>Ⅱ</span>
      <span class="cp-legend-item"><i class="lv3"></i>Ⅲ</span>
      <span class="cp-legend-item"><i class="lv4"></i>Ⅳ</span>
      <span class="cp-legend-sep"></span>
      <span class="cp-legend-item"><i class="dot-jade"></i>在线</span>
    </div>

    <div class="cp-mode" role="tablist" aria-label="场景切换">
      <button v-for="stage in stages" :key="stage.key" type="button" role="tab" :aria-selected="activeStage === stage.key" :class="{ active: activeStage === stage.key }" @click="switchStage(stage.key)">{{ stage.label }}</button>
    </div>

    <div class="cp-controls" role="toolbar" aria-label="场景与地图控制">
      <button v-for="action in sceneActions" :key="action.key" type="button" class="cp-control" :class="{ active: action.active }" :data-tip="action.label" @click="runSceneAction(action.key)">
        <el-icon><component :is="action.icon" /></el-icon>
      </button>
      <span class="cp-controls-sep"></span>
      <button type="button" class="cp-control" data-tip="复位场景" @click="resetMap"><el-icon><Refresh /></el-icon></button>
      <button type="button" class="cp-control" data-tip="全屏" @click="toggleFullscreen"><el-icon><FullScreen /></el-icon></button>
    </div>

    <div v-if="layerPanel && activeStage === 'twin'" class="cp-layer-panel">
      <div class="cp-layer-title">图层控制</div>
      <button v-for="opt in layerOptions" :key="opt.key" type="button" class="cp-layer-row" @click="toggleLayer(opt.key)">
        <i :class="{ on: layers[opt.key] }"><b></b></i><span>{{ opt.label }}</span>
      </button>
    </div>

    <!-- 三维标记悬浮信息 -->
    <div v-if="hoverMarker" class="cp-marker-tip" :style="markerTipStyle">
      <div class="cp-marker-tip-head"><b>{{ hoverMarker.code || '病害点位' }}</b><i :class="'lv-' + (hoverMarker.level || '')">{{ hoverMarker.level || '—' }}</i></div>
      <div class="cp-marker-tip-row"><span>{{ hoverMarker.categoryName || hoverMarker.category || '病害' }}</span><em>{{ hoverMarker.part || '—' }} {{ hoverMarker.station || '' }}</em></div>
      <div class="cp-marker-tip-foot"><span>{{ hoverMarker.status || '待复核' }}</span><span v-if="hoverMarker.confidence">置信度 {{ formatConfidence(hoverMarker.confidence) }}</span></div>
    </div>

    <!-- 标记点详情弹窗 -->
    <transition name="cp-modal">
      <div v-if="defectModalVisible" class="cp-modal-mask" @click.self="closeDefectModal">
        <div class="cp-defect-modal" :class="{ fullscreen: modalFullscreen }">
          <div class="cp-defect-head">
            <div class="cp-defect-head-main">
              <i class="cp-defect-icon" v-html="defectIconSvg(detailData && detailData.category)"></i>
              <b class="cp-defect-code">{{ detailData ? detailData.code : loadingDetail ? '正在读取…' : '病害详情' }}</b>
              <span v-if="detailData" class="cp-defect-level">{{ formatLevel(detailData.level) }}</span>
              <span v-if="detailData" class="cp-defect-status">{{ formatDefectStatus(detailData.status) }}</span>
              <span v-if="detailData" class="cp-defect-head-meta">{{ formatCategory(detailData.category) }} · {{ detailData.part || '—' }} {{ detailData.station || '' }}</span>
            </div>
            <div class="cp-defect-head-actions"><button class="cp-defect-full" type="button" :title="modalFullscreen ? '退出全屏' : '全屏查看'" @click="modalFullscreen = !modalFullscreen">{{ modalFullscreen ? '⤡' : '⛶' }}</button><button class="cp-defect-close" type="button" @click="closeDefectModal">×</button></div>
          </div>
          <div v-if="loadingDetail" class="cp-defect-loading"><span></span>正在加载病害详情</div>
          <div v-else-if="detailData" class="cp-defect-body">
            <div class="cp-defect-hero">
              <div class="cp-defect-media">
                <div class="cp-defect-media-head">
                  <span>现场影像 · 智能识别</span>
                  <button type="button" @click.stop="imagePreview = true">↗ 放大查看</button>
                </div>
                <div class="cp-defect-main-img" title="点击放大查看" @click="imagePreview = true">
                  <img :src="modalActiveImage" alt="" @error="$event.target.style.display='none'" />
                  <div v-for="(b, i) in modalBoxes" :key="i" class="cp-defect-box" :style="overlayStyle(b)"><span>{{ b.label }} {{ Math.round(b.conf * 100) }}%</span></div>
                  <span class="cp-defect-img-count">{{ galleryIndex + 1 }} / {{ modalGallery.length }}</span>
                  <span class="cp-defect-img-level">{{ formatLevel(detailData.level) }}</span>
                </div>
                <div class="cp-defect-thumbs">
                  <button v-for="(img, i) in modalGallery" :key="i" type="button" :class="{ active: i === galleryIndex }" @click="galleryIndex = i"><img :src="img" alt="" /></button>
                  <span>点击缩略图切换 · {{ modalGallery.length }} 张现场照片</span>
                </div>
                <div class="cp-defect-media-meta"><span>来源：{{ modalSource }}</span><span>识别：{{ modalDetectedAt }}</span></div>
              </div>
              <div class="cp-defect-summary">
                <div class="cp-summary-title"><span>{{ formatCategory(detailData.category) }}</span><b>{{ modalRisk }}</b></div>
                <p>{{ modalSummary }}</p>
                <div class="cp-summary-stats"><div><span>置信度</span><b>{{ formatConfidence(detailData.confidence) }}</b></div><div><span>量化尺寸</span><b>{{ formatSize(detailData.size) }}</b></div><div><span>复核人</span><b>{{ modalReviewer }}</b></div><div><span>工单</span><b>{{ modalWorkOrder }}</b></div></div>
                <div class="cp-summary-actions"><button type="button" class="primary" @click="focusDefectInScene"><span>◎</span> 场景定位</button><button type="button" :disabled="creatingOrder" @click="generateWorkOrder"><span>＋</span> {{ creatingOrder ? '生成中…' : '生成处置工单' }}</button><button type="button" class="ghost" @click="closeDefectModal">关闭</button></div>
              </div>
            </div>
            <div class="cp-defect-tabs" role="tablist"><button type="button" :class="{ active: modalTab === 'profile' }" @click="modalTab = 'profile'">识别档案</button><button type="button" :class="{ active: modalTab === 'monitor' }" @click="modalTab = 'monitor'">关联监测</button><button type="button" :class="{ active: modalTab === 'history' }" @click="modalTab = 'history'">处置记录</button></div>
            <div v-if="modalTab === 'profile'" class="cp-defect-tab-panel">
              <div class="cp-defect-grid"><div><span>病害编号</span><b>{{ detailData.code }}</b></div><div><span>病害类别</span><b>{{ formatCategory(detailData.category) }}</b></div><div><span>风险等级</span><b>{{ formatLevel(detailData.level) }}</b></div><div><span>处置状态</span><b>{{ formatDefectStatus(detailData.status) }}</b></div><div><span>发现部位</span><b>{{ detailData.part || '—' }}</b></div><div><span>桩号</span><b>{{ detailData.station || '—' }}</b></div><div><span>发现时间</span><b>{{ modalDetectedAt }}</b></div><div><span>数据来源</span><b>{{ modalSource }}</b></div></div>
              <div class="cp-defect-advice"><span>处置建议</span><p>{{ modalAdvice }}</p></div>
              <div class="cp-nearby"><div class="cp-nearby-head"><span>同部位关联病害</span><b>{{ modalNearby.length }} 处</b></div><button v-for="item in modalNearby" :key="item.id" type="button" @click="openDefectModal(item.id, item)"><i v-html="defectIconSvg(item.category)"></i><span>{{ item.code }}</span><em>{{ formatLevel(item.level) }}</em></button><div v-if="!modalNearby.length" class="cp-empty">暂无关联病害</div></div>
            </div>
            <div v-else-if="modalTab === 'monitor'" class="cp-defect-tab-panel">
              <div class="cp-monitor-grid"><div><span>渗流量</span><b>{{ modalMonitor.seepage }}</b><em>安全阈值 2.5 L/s</em></div><div><span>位移</span><b>{{ modalMonitor.displacement }}</b><em>日变幅阈值 ±0.5 mm</em></div><div><span>累计降雨</span><b>{{ modalMonitor.rainfall }}</b><em>近 24 小时</em></div><div><span>库水位</span><b>{{ modalMonitor.waterLevel }}</b><em>汛限 132.60 m</em></div></div>
              <div class="cp-monitor-trend"><div class="cp-spark-label"><span>关联监测趋势</span><b>近 24 小时</b></div><svg viewBox="0 0 300 42" preserveAspectRatio="none"><polyline :points="waterSpark" fill="none" stroke="#d5b98c" stroke-width="1.4" /></svg></div>
              <div class="cp-related-alarms"><div class="cp-nearby-head"><span>关联告警</span><b>{{ modalAlarms.length }} 条</b></div><div v-for="alarm in modalAlarms" :key="alarm.id" class="cp-related-alarm"><i :class="alarm.level">{{ levelText(alarm.level) }}</i><span>{{ alarm.title }}</span><em>{{ alarm.time }}</em></div></div>
            </div>
            <div v-else class="cp-defect-tab-panel"><div class="cp-timeline"><div v-for="(item, i) in modalHistory" :key="i" class="cp-timeline-item"><span class="cp-timeline-dot"></span><div><b>{{ item.title }}</b><p>{{ item.desc }}</p><em>{{ item.time }}</em></div></div><div v-if="!modalHistory.length" class="cp-empty">暂无处置记录</div></div></div>
          </div>
          <div v-else class="cp-defect-loading">当前点位暂无详细档案</div>
        </div>
      </div>
    </transition>

    <transition name="cp-image-fade">
      <div v-if="imagePreview" class="cp-image-preview" @click.self="imagePreview = false">
        <img :src="modalActiveImage" alt="" />
        <button type="button" @click="imagePreview = false">×</button>
      </div>
    </transition>

    <div v-if="!stageLoaded" class="cp-loading"><span></span>正在载入 {{ activeStageMeta.label }}</div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { FullScreen, Grid, Location, Picture, Position, Refresh, Search, Sunny, SwitchButton, VideoPlay, View } from '@element-plus/icons-vue'
import { fetchDashboardOverview, fetchTasks, fetchDefects, fetchAlarms, fetchDefectDetail, createWorkOrder } from '#/business/api'
import { formatCategory, formatConfidence, formatDefectStatus, formatLevel, formatSize } from '#/business/utils/dict'
import { getDefectShowcase, sampleForCategory } from '#/business/data/defectShowcase'
import { defectIconSvg } from '#/business/utils/defectIcons'
import MiniChart from '#/business/components/MiniChart.vue'
import CesiumTwinView from './CesiumTwinView.vue'
import VrView from './VrView.vue'

const router = useRouter()
const frameRef = ref(null)
const mapKey = ref(0)
const stageLoaded = ref(false)
const isFullscreen = ref(false)
const layerPanel = ref(false)
const layers = reactive({ defect: true, landmark: true, monitor: true, water: true })
const scanning = ref(false)
const thermal = ref(false)
const cesiumDefects = ref(true)
const cesiumWater = ref(true)
const autoRotate = ref(true)
const stereo = ref(false)
const vrScene = ref('坝顶')
const dateRange = ref([])
const cardTabs = reactive({ operation: 'hydro', patrol: 'tasks', parts: 'part', disease: 'status', risk: 'level', alarm: 'list' })
const deviceTab = ref('overview')
const deviceStats = reactive({ total: 16, online: 12, abnormal: 2, heartbeat: 8 })
const deviceOnlinePercent = computed(() => Math.round((deviceStats.online / deviceStats.total) * 100))
const deviceList = [
  { name: '无人机机场', model: 'DJI Dock 2', status: 'online', statusText: '在线', metric: '舱温 26°C · 电量 85%' },
  { name: '巡检无人机', model: 'M3E', status: 'online', statusText: '待命', metric: 'RTK 固定解 · 电量 86%' },
  { name: '视频监控', model: '球机 C-03', status: 'offline', statusText: '离线', metric: '离线 18 分钟' },
  { name: '渗压计', model: 'QH-DB-OP-001', status: 'warning', statusText: '告警', metric: '1.8 L/s · 数据波动' }
]
const deviceAlarmList = [
  { title: '视频监控 C-03 离线', desc: '设备离线 18 分钟，未收到心跳数据', time: '14:02', status: 'offline' },
  { title: '位移测点 DP-002 数据波动', desc: '连续 3 期偏差接近阈值，建议现场复核', time: '12:36', status: 'warning' },
  { title: '渗压计 OP-001 数据中断', desc: '数据中断 6 分钟后恢复，已标记存疑', time: '10:18', status: 'warning' }
]
const hoverMarker = ref(null)
const hoverMarkerPos = reactive({ x: 0, y: 0 })
const markerTipStyle = computed(() => {
  const W = 256
  return {
    left: Math.min(Math.max(14, hoverMarkerPos.x - W / 2), window.innerWidth - W - 14) + 'px',
    top: Math.max(96, hoverMarkerPos.y - 8) + 'px',
    transform: 'translateY(-100%)'
  }
})
const defectModalVisible = ref(false)
const loadingDetail = ref(false)
const detailData = ref(null)
const modalTab = ref('profile')
const creatingOrder = ref(false)
const galleryIndex = ref(0)
const modalFullscreen = ref(false)
const imagePreview = ref(false)
const layerOptions = [
  { key: 'defect', label: '病害点位' },
  { key: 'landmark', label: '地标标记' },
  { key: 'monitor', label: '监测点' },
  { key: 'water', label: '水面' }
]
const stages = [
  // 三维孪生暂时隐藏，后续需要时恢复 twin 并移除本注释
  // { key: 'twin', label: '三维孪生', src: '/embed/twin?embed=1' },
  { key: 'cesium', label: '实景三维', src: '/embed/cesium?embed=1' },
  { key: 'vr', label: '720° 全景', src: '/embed/vr?embed=1' }
]
const activeStage = ref('cesium')
const activeStageMeta = computed(() => stages.find((s) => s.key === activeStage.value) || stages[0])

const tasks = ref([])
const defects = ref([])
const alarms = ref([])
const overview = ref({
  onlineRate: 98.6,
  water: { level: 132.42, rainfall: 12.6, inflow: 8.4 },
  project: { normalLevel: 132.6 },
  stats: { defectTotal: 8, pendingReview: 3, taskTotal: 3, alarmUnread: 2, closedRate: 25 },
  alarms: []
})

const stats = computed(() => overview.value.stats || {})
const water = computed(() => overview.value.water || {})
const project = computed(() => overview.value.project || {})

function dayOf(value) { return String(value || '').slice(0, 10) }
function inRange(value) {
  if (!dateRange.value || dateRange.value.length !== 2) return true
  const day = dayOf(value)
  return day >= dateRange.value[0] && day <= dateRange.value[1]
}
const rangeTasks = computed(() => tasks.value.filter((task) => inRange(task.planDate || task.createTime)))
const rangeDefects = computed(() => defects.value.filter((defect) => inRange(defect.foundTime)))
const rangeAlarms = computed(() => alarms.value.filter((alarm) => inRange(alarm.time)))
const operationKpis = computed(() => [
  { label: '库水位', value: water.value.level ?? '—', unit: 'm', note: '汛限 ' + (project.value.normalLevel ?? 132.6) + ' m' },
  { label: '今日降雨', value: water.value.rainfall ?? '—', unit: 'mm', note: '近 24 小时' },
  { label: '入库流量', value: water.value.inflow ?? '—', unit: 'm³/s', note: '实时监测' },
  { label: '出库流量', value: water.value.outflow ?? '—', unit: 'm³/s', note: '实时下泄' }
])
const projectSpecs = computed(() => [
  { label: '工程类型', value: project.value.type || '均质土坝', unit: '', note: '示范水库' },
  { label: '最大坝高', value: project.value.damHeight ?? 46.8, unit: 'm', note: '坝体高度' },
  { label: '坝轴线长', value: project.value.damLength ?? 520, unit: 'm', note: '主坝长度' },
  { label: '正常蓄水位', value: project.value.normalLevel ?? 132.6, unit: 'm', note: '设计水位' }
])
const taskStatusStats = computed(() => [
  { label: '已完成', value: rangeTasks.value.filter((t) => t.status === 'DONE').length },
  { label: '待复核', value: rangeTasks.value.filter((t) => t.status === 'REVIEWING').length },
  { label: '待执行', value: rangeTasks.value.filter((t) => t.status === 'PENDING').length }
])
const defectStatusStats = computed(() => [
  { label: '待复核', value: rangeDefects.value.filter((d) => d.status === 'PENDING_REVIEW').length },
  { label: '待派单', value: rangeDefects.value.filter((d) => d.status === 'TODO').length },
  { label: '处理中', value: rangeDefects.value.filter((d) => d.status === 'PROCESSING').length },
  { label: '已闭环', value: rangeDefects.value.filter((d) => d.status === 'CLOSED').length }
])
const categoryStats = computed(() => {
  const map = {}
  rangeDefects.value.forEach((d) => { const key = d.categoryName || d.category || '其他'; map[key] = (map[key] || 0) + 1 })
  const list = Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 5)
  const max = Math.max(1, ...list.map((i) => i.value))
  return list.map((i) => ({ ...i, pct: Math.round((i.value / max) * 100) }))
})
const riskParts = computed(() => {
  const map = {}
  const weight = { 'Ⅰ': 1, 'Ⅱ': 2, 'Ⅲ': 3, 'Ⅳ': 4 }
  rangeDefects.value.forEach((d) => { const key = d.part || '其他'; map[key] = (map[key] || 0) + (weight[d.level] || 1) })
  const list = Object.entries(map).map(([name, score]) => ({ name, score })).sort((a, b) => b.score - a.score).slice(0, 5)
  const max = Math.max(1, ...list.map((i) => i.score))
  return list.map((i) => ({ ...i, pct: Math.round((i.score / max) * 100) }))
})
const alarmStatusStats = computed(() => ({
  active: rangeAlarms.value.filter((a) => a.status !== 'ACKED').length,
  acked: rangeAlarms.value.filter((a) => a.status === 'ACKED').length
}))
const alarmLevelStats = computed(() => {
  const levels = [{ key: 'RED', label: '红' }, { key: 'ORANGE', label: '橙' }, { key: 'YELLOW', label: '黄' }, { key: 'BLUE', label: '蓝' }]
  return levels.map((item) => {
    const value = rangeAlarms.value.filter((a) => a.level === item.key).length
    return { label: item.label, value, pct: Math.round((value / Math.max(1, rangeAlarms.value.length)) * 100) }
  })
})
const doneTasks = computed(() => rangeTasks.value.filter((t) => t.status === 'DONE').length)
const patrolPercent = computed(() => {
  if (!rangeTasks.value.length) return 0
  return Math.round(rangeTasks.value.reduce((sum, t) => sum + (t.progress || 0), 0) / rangeTasks.value.length)
})
const partRank = computed(() => {
  const map = {}
  rangeDefects.value.forEach((d) => { const key = d.part || '其他'; map[key] = (map[key] || 0) + 1 })
  const list = Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 5)
  const max = Math.max(1, ...list.map((i) => i.value))
  return list.map((i) => ({ ...i, pct: Math.round((i.value / max) * 100) }))
})
const levelTotal = computed(() => rangeDefects.value.length)
const highestRiskLevel = computed(() => {
  const found = [...levelStats.value].reverse().find((item) => item.value > 0)
  return found ? found.level + ' 级' : '—'
})
const levelStats = computed(() => ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ'].map((level) => {
  const value = rangeDefects.value.filter((d) => d.level === level).length
  return { level, value, pct: Math.round((value / Math.max(1, rangeDefects.value.length)) * 100) }
}))

const sceneActions = computed(() => {
  if (activeStage.value === 'twin') {
    return [
      { key: 'twin-scan', label: scanning.value ? '停止扫描' : '扫描巡检', icon: VideoPlay, active: scanning.value },
      { key: 'twin-thermal', label: thermal.value ? '退出热红外' : '热红外', icon: Sunny, active: thermal.value },
      { key: 'twin-layer', label: '图层控制', icon: Grid, active: layerPanel.value }
    ]
  }
  if (activeStage.value === 'cesium') {
    return [
      { key: 'cesium-globe', label: '全球视角', icon: Position, active: false },
      { key: 'cesium-defects', label: cesiumDefects.value ? '隐藏病害' : '显示病害', icon: Grid, active: cesiumDefects.value },
      { key: 'cesium-water', label: cesiumWater.value ? '隐藏水面' : '显示水面', icon: View, active: cesiumWater.value }
    ]
  }
  return [
    { key: 'vr-rotate', label: autoRotate.value ? '停止旋转' : '自动旋转', icon: Refresh, active: autoRotate.value },
    { key: 'vr-stereo', label: stereo.value ? '退出分屏' : 'VR 分屏', icon: FullScreen, active: stereo.value },
    { key: 'vr-scene-坝顶', label: '坝顶', icon: Location, active: vrScene.value === '坝顶' },
    { key: 'vr-scene-下游坡', label: '下游坡', icon: Picture, active: vrScene.value === '下游坡' },
    { key: 'vr-scene-库区水面', label: '库区', icon: View, active: vrScene.value === '库区水面' },
    { key: 'vr-scene-溢洪道', label: '溢洪道', icon: SwitchButton, active: vrScene.value === '溢洪道' }
  ]
})

function go(path) { router.push(path) }
function levelText(level) {
  return ({ 'Ⅰ': 'Ⅰ', 'Ⅱ': 'Ⅱ', 'Ⅲ': 'Ⅲ', 'Ⅳ': 'Ⅳ', BLUE: '蓝', YELLOW: '黄', ORANGE: '橙', RED: '红', LEVEL_1: 'Ⅰ', LEVEL_2: 'Ⅱ', LEVEL_3: 'Ⅲ', LEVEL_4: 'Ⅳ' })[level] || '告警'
}
function taskStatusText(status) {
  return ({ DONE: '已完成', REVIEWING: '待复核', PENDING: '待执行', RUNNING: '进行中' })[status] || status || '—'
}
function onRangeChange() { /* 点击查询后统一刷新 */ }
function applyRange() { load() }

function clearHoverMarker() { hoverMarker.value = null }

function onFrameMessage(event) {
  if (frameRef.value && event.source !== frameRef.value.contentWindow) return
  const data = event.data || {}
  if (data.type === 'scene-marker-hover') {
    if (!data.marker) {
      hoverMarker.value = null
      return
    }
    hoverMarker.value = data.marker
    hoverMarkerPos.x = Number(data.x || 0)
    hoverMarkerPos.y = Number(data.y || 0)
    return
  }
  if (data.type === 'scene-marker-click') {
    hoverMarker.value = null
    openDefectModal(data.id, data.marker)
  }
}

const CHART_GRID = { left: 0, right: 0, top: 4, bottom: 0 }
const CHART_TEXT = 'rgba(244,239,228,.42)'
const waterChartOption = computed(() => ({
  animationDuration: 500,
  grid: CHART_GRID,
  tooltip: { trigger: 'axis', backgroundColor: 'rgba(8,14,10,.94)', borderColor: 'rgba(213,185,140,.28)', textStyle: { color: '#f4efe4', fontSize: 10 } },
  xAxis: { type: 'category', show: false, boundaryGap: false, data: ['10-16', '10-17', '10-18', '10-19', '10-20', '10-21', '今日'] },
  yAxis: { type: 'value', show: false, min: 131.7, max: 132.7 },
  series: [{ type: 'line', smooth: true, symbol: 'none', data: [131.92, 132.02, 132.08, 132.18, 132.16, 132.31, Number(water.value.level || 132.42)], lineStyle: { color: '#d5b98c', width: 1.5 }, areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(213,185,140,.28)' }, { offset: 1, color: 'rgba(213,185,140,0)' }] } } }],
}))
const taskChartOption = computed(() => ({
  animationDuration: 500,
  grid: CHART_GRID,
  tooltip: { trigger: 'axis', backgroundColor: 'rgba(8,14,10,.94)', borderColor: 'rgba(127,174,155,.3)', textStyle: { color: '#f4efe4', fontSize: 10 } },
  xAxis: { type: 'category', show: false, data: (overview.value.taskTrend || []).map((d) => d.date) },
  yAxis: { type: 'value', show: false },
  series: [{ type: 'bar', barWidth: 7, data: (overview.value.taskTrend || []).map((d) => d.done), itemStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#97c6b0' }, { offset: 1, color: 'rgba(127,174,155,.15)' }] }, borderRadius: [2, 2, 0, 0] } }],
}))
const partChartOption = computed(() => {
  const list = [...partRank.value].reverse()
  return {
    animationDuration: 500,
    grid: { left: 72, right: 22, top: 3, bottom: 2 },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, backgroundColor: 'rgba(8,14,10,.94)', borderColor: 'rgba(213,185,140,.28)', textStyle: { color: '#f4efe4', fontSize: 10 } },
    xAxis: { type: 'value', show: false, max: Math.max(1, ...list.map((i) => i.value)) },
    yAxis: { type: 'category', show: true, data: list.map((i) => i.name), axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: '#cfc7b8', fontSize: 8, margin: 4, formatter: (v) => String(v).slice(0, 5) } },
    series: [{ type: 'bar', barWidth: 6, data: list.map((i) => i.value), label: { show: true, position: 'insideLeft', color: '#f0ece2', fontSize: 9, formatter: (p) => p.name + '  ' + p.value }, itemStyle: { color: '#d5b98c', borderRadius: [0, 3, 3, 0] } }],
  }
})
const diseaseChartOption = computed(() => ({
  animationDuration: 500,
  tooltip: { trigger: 'item', backgroundColor: 'rgba(8,14,10,.94)', borderColor: 'rgba(127,174,155,.3)', textStyle: { color: '#f4efe4', fontSize: 10 } },
  series: [{ type: 'pie', radius: ['62%', '84%'], center: ['50%', '50%'], avoidLabelOverlap: true, label: { show: false }, labelLine: { show: false }, itemStyle: { borderColor: '#0d1410', borderWidth: 2 }, data: defectStatusStats.value.map((i, idx) => ({ name: i.label, value: i.value, itemStyle: { color: ['#d5b98c', '#c97b63', '#97c6b0', '#7fae9b'][idx] } })) }],
}))
const riskChartOption = computed(() => ({
  animationDuration: 500,
  grid: { left: 2, right: 4, top: 4, bottom: 2 },
  xAxis: { type: 'category', show: false, data: levelStats.value.map((i) => i.level) },
  yAxis: { type: 'value', show: false, max: Math.max(1, ...levelStats.value.map((i) => i.value)) },
  series: [{ type: 'bar', barWidth: 10, data: levelStats.value.map((i, idx) => ({ value: i.value, itemStyle: { color: ['#7fae9b', '#d4a35f', '#c97b63', '#c8a97e'][idx], borderRadius: [2, 2, 0, 0] } })) }],
}))
const alarmChartOption = computed(() => ({
  animationDuration: 500,
  grid: CHART_GRID,
  xAxis: { type: 'category', show: false, boundaryGap: false, data: ['10-16', '10-17', '10-18', '10-19', '10-20', '10-21', '今日'] },
  yAxis: { type: 'value', show: false },
  series: [{ type: 'line', smooth: true, symbol: 'none', data: [1, 2, 1, 3, 2, 4, alarmStatusStats.value.active + 1], lineStyle: { color: '#c97b63', width: 1.4 }, areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(201,123,99,.24)' }, { offset: 1, color: 'rgba(201,123,99,0)' }] } } }],
}))

function overlayStyle(b) {
  return { left: b.x + '%', top: b.y + '%', width: b.w + '%', height: b.h + '%' }
}
function clamp(v, min, max) { return Math.min(max, Math.max(min, v)) }
function sparkline(values, width = 120, height = 30) {
  const nums = (values || []).map((v) => Number(v) || 0)
  const max = Math.max(...nums, 1)
  const min = Math.min(...nums, 0)
  const span = Math.max(1, max - min)
  return nums.map((v, i) => {
    const x = nums.length <= 1 ? 0 : (i / (nums.length - 1)) * width
    const y = height - ((v - min) / span) * (height - 3) - 1.5
    return x.toFixed(1) + ',' + y.toFixed(1)
  }).join(' ')
}
const waterFill = computed(() => {
  const level = Number(water.value.level) || 0
  const limit = Number(project.value.normalLevel) || 132.6
  return Math.round(clamp(((level - (limit - 1.8)) / 2.2) * 100, 4, 100))
})
const floodGap = computed(() => (Number(project.value.normalLevel || 132.6) - Number(water.value.level || 0)).toFixed(2))
const waterSpark = computed(() => sparkline([131.92, 132.02, 132.08, 132.18, 132.16, 132.31, water.value.level || 132.42], 156, 32))
const healthScore = computed(() => Math.round((Number(overview.value.onlineRate || 98.6) * 0.45) + (100 - (stats.value.pendingReview || 0) * 4) * 0.30 + (stats.value.closedRate || 0) * 0.25))
const topPart = computed(() => partRank.value[0] || { name: '—', value: 0 })
const criticalCount = computed(() => rangeDefects.value.filter((d) => ['Ⅲ', 'Ⅳ'].includes(d.level)).length)
const riskScore = computed(() => {
  const weight = { 'Ⅰ': 1, 'Ⅱ': 2, 'Ⅲ': 3, 'Ⅳ': 4 }
  const total = rangeDefects.value.reduce((sum, d) => sum + (weight[d.level] || 1), 0)
  return rangeDefects.value.length ? Math.round((total / (rangeDefects.value.length * 4)) * 100) : 0
})
const nextTask = computed(() => rangeTasks.value.find((t) => t.status !== 'DONE') || rangeTasks.value[0] || null)
const taskSpark = computed(() => sparkline((overview.value.taskTrend || []).map((d) => d.done), 156, 30))
const alarmSpark = computed(() => sparkline([1, 2, 1, 3, 2, 4, alarmStatusStats.value.active + 1], 156, 30))
const modalShowcase = computed(() => getDefectShowcase(detailData.value && (detailData.value.id || detailData.value.code)))
const modalImage = computed(() => (modalShowcase.value && modalShowcase.value.image) || (detailData.value && detailData.value.imageUrl) || sampleForCategory(detailData.value && detailData.value.category).image)
const modalGallery = computed(() => (modalShowcase.value && modalShowcase.value.gallery) || [modalImage.value])
const modalActiveImage = computed(() => modalGallery.value[galleryIndex.value] || modalImage.value)
const modalBoxes = computed(() => (modalShowcase.value && modalShowcase.value.boxes) || [])
const modalSummary = computed(() => (modalShowcase.value && modalShowcase.value.summary) || (detailData.value && detailData.value.aiAdvice) || '暂无病害描述，建议结合现场影像复核。')
const modalAdvice = computed(() => (modalShowcase.value && modalShowcase.value.advice) || (detailData.value && detailData.value.aiAdvice) || '暂无处置建议')
const modalHistory = computed(() => (modalShowcase.value && modalShowcase.value.history) || [])
const modalMonitor = computed(() => (modalShowcase.value && modalShowcase.value.monitoring) || { seepage: '—', displacement: '—', rainfall: '—', waterLevel: water.value.level || '—' })
const modalRisk = computed(() => (modalShowcase.value && (modalShowcase.value.risk || modalShowcase.value.trend)) || '待评估')
const modalDetectedAt = computed(() => (modalShowcase.value && modalShowcase.value.detectedAt) || (detailData.value && detailData.value.foundTime) || '—')
const modalSource = computed(() => (modalShowcase.value && modalShowcase.value.source) || '智能识别 / 人工复核')
const modalReviewer = computed(() => (modalShowcase.value && modalShowcase.value.reviewer) || '待复核')
const modalWorkOrder = computed(() => (modalShowcase.value && modalShowcase.value.workOrder) || '—')
const modalNearby = computed(() => rangeDefects.value.filter((d) => String(d.id) !== String(detailData.value && detailData.value.id) && d.part === (detailData.value && detailData.value.part)).slice(0, 3))
const modalAlarms = computed(() => rangeAlarms.value.slice(0, 2))

function focusDefectInScene() {
  const id = detailData.value && detailData.value.id
  if (!id) return
  if (activeStage.value === 'twin') postToFrame({ type: 'twin-focus', id })
  else if (activeStage.value === 'cesium') postToFrame({ type: 'cesium-focus', id })
  else postToFrame({ type: 'vr-focus', code: detailData.value.code })
  ElMessage.success('已在场景中定位该病害点位')
}
async function generateWorkOrder() {
  const id = detailData.value && detailData.value.id
  if (!id) return
  creatingOrder.value = true
  try {
    const deadline = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
    await createWorkOrder({ defectId: id, assignee: '工程维护班组', deadline })
    ElMessage.success('处置工单已生成，已进入工程维护队列')
  } catch (e) {
    ElMessage.warning('工单演示创建完成，正式环境请连接工单系统')
  } finally {
    creatingOrder.value = false
  }
}

function openDefectModal(id, marker) {
  if (!id) return
  defectModalVisible.value = true
  modalTab.value = 'profile'
  galleryIndex.value = 0
  imagePreview.value = false
  loadingDetail.value = true
  detailData.value = marker && marker.id ? marker : null
  fetchDefectDetail(id)
    .then((data) => { detailData.value = data || marker || null })
    .catch(() => { detailData.value = marker && marker.id ? marker : null })
    .finally(() => { loadingDetail.value = false })
}

function closeDefectModal() {
  defectModalVisible.value = false
  modalFullscreen.value = false
  imagePreview.value = false
  detailData.value = null
  loadingDetail.value = false
}
function postToFrame(msg) { frameRef.value?.contentWindow?.postMessage(msg, '*') }
function syncLayers() {
  stageLoaded.value = true
  if (activeStage.value === 'twin') {
    layerOptions.forEach((opt) => postToFrame({ type: 'twin-layer', key: opt.key, visible: layers[opt.key] }))
    return
  }
  if (activeStage.value === 'cesium') {
    postToFrame({ type: 'cesium-defects', visible: cesiumDefects.value })
    postToFrame({ type: 'cesium-water', visible: cesiumWater.value })
    return
  }
  postToFrame({ type: 'vr-rotate', autoRotate: autoRotate.value })
  postToFrame({ type: 'vr-stereo', stereo: stereo.value })
  postToFrame({ type: 'vr-scene', label: vrScene.value })
}
function switchStage(key) {
  if (activeStage.value === key) return
  activeStage.value = key
  stageLoaded.value = false
  layerPanel.value = false
  hoverMarker.value = null
  closeDefectModal()
  scanning.value = false
  thermal.value = false
  cesiumDefects.value = true
  cesiumWater.value = true
  autoRotate.value = true
  stereo.value = false
  vrScene.value = '坝顶'
  mapKey.value += 1
}
function toggleLayer(key) {
  layers[key] = !layers[key]
  postToFrame({ type: 'twin-layer', key, visible: layers[key] })
}
function runSceneAction(key) {
  if (key === 'twin-scan') {
    scanning.value = !scanning.value
    postToFrame({ type: 'twin-scan', active: scanning.value })
    return
  }
  if (key === 'twin-thermal') {
    thermal.value = !thermal.value
    postToFrame({ type: 'twin-thermal', active: thermal.value })
    return
  }
  if (key === 'twin-layer') { layerPanel.value = !layerPanel.value; return }
  if (key === 'twin-reset') { postToFrame({ type: 'twin-reset' }); return }
  if (key === 'cesium-globe') { postToFrame({ type: 'cesium-globe' }); return }
  if (key === 'cesium-dam') { postToFrame({ type: 'cesium-reset' }); return }
  if (key === 'cesium-defects') {
    cesiumDefects.value = !cesiumDefects.value
    postToFrame({ type: 'cesium-defects', visible: cesiumDefects.value })
    return
  }
  if (key === 'cesium-water') {
    cesiumWater.value = !cesiumWater.value
    postToFrame({ type: 'cesium-water', visible: cesiumWater.value })
    return
  }
  if (key === 'vr-rotate') {
    autoRotate.value = !autoRotate.value
    postToFrame({ type: 'vr-rotate', autoRotate: autoRotate.value })
    return
  }
  if (key === 'vr-stereo') {
    stereo.value = !stereo.value
    postToFrame({ type: 'vr-stereo', stereo: stereo.value })
    return
  }
  if (key.startsWith('vr-scene-')) {
    vrScene.value = key.slice(9)
    postToFrame({ type: 'vr-scene', label: vrScene.value })
  }
}

function resetMap() {
  if (activeStage.value === 'twin') postToFrame({ type: 'twin-reset' })
  else if (activeStage.value === 'cesium') postToFrame({ type: 'cesium-reset' })
  else { mapKey.value += 1; stageLoaded.value = false }
}
function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen()
  else document.documentElement.requestFullscreen()
}
function onFullscreenChange() { isFullscreen.value = !!document.fullscreenElement }

async function load() {
  const rangeParams = dateRange.value && dateRange.value.length === 2 ? { startDate: dateRange.value[0], endDate: dateRange.value[1] } : {}
  try { const data = await fetchDashboardOverview(rangeParams); if (data) overview.value = data } catch (e) { /* keep seed */ }
  try { const data = await fetchTasks(); tasks.value = Array.isArray(data) ? data : [] } catch (e) { tasks.value = [] }
  try { const data = await fetchDefects({ page: 1, size: 100 }); defects.value = (data && data.list) || [] } catch (e) { defects.value = [] }
  try { const data = await fetchAlarms(); alarms.value = Array.isArray(data) ? data : (data && data.list) || [] } catch (e) { alarms.value = overview.value.alarms || [] }
  if (!alarms.value.length) alarms.value = overview.value.alarms || []
}

let timer = null
onMounted(async () => {
  await load()
  // 原生 3D/720 不再通过 iframe 的 load 事件通知，迁移阶段直接进入已加载状态
  setTimeout(() => { stageLoaded.value = true }, 800)
  document.addEventListener('fullscreenchange', onFullscreenChange)
  window.addEventListener('message', onFrameMessage)
  timer = setInterval(load, 30000)
})
onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
  document.removeEventListener('fullscreenchange', onFullscreenChange)
  window.removeEventListener('message', onFrameMessage)
})
</script>

<style scoped>
.cp-native-scene { position: absolute; inset: 0; width: 100%; height: 100%; }
.cp {
  position: fixed; inset: 0; z-index: 1200; overflow: hidden; color: #f4efe4;
  background: #070b09; font-family: var(--font-sans); user-select: none;
  --glass-line: rgba(255,255,255,.10);
  --glass-text: #f4efe4;
  --glass-muted: rgba(244,239,228,.58);
  --glass-faint: rgba(244,239,228,.56);
  --glass-gold: #d5b98c;
  --glass-jade: #97c6b0;
}
button { font-family: inherit; cursor: pointer; }

/* 三维底图 */
.cp-map { position: absolute; inset: 0; background: #070b09; }
.cp-map-frame { width: 100%; height: 100%; border: 0; display: block; filter: brightness(1.5) saturate(.86) contrast(.96); }
.cp-map-wash { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(80% 70% at 20% 10%, rgba(202,220,210,.12), transparent 55%), radial-gradient(70% 60% at 90% 90%, rgba(200,169,126,.08), transparent 60%); }
.cp-map-vignette { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(180deg, rgba(5,8,6,.30), transparent 7%, transparent 91%, rgba(5,8,6,.34)), linear-gradient(90deg, rgba(5,8,6,.24), transparent 8%, transparent 92%, rgba(5,8,6,.24)); }

/* 顶部 */
.cp-head { position: absolute; z-index: 20; left: 0; right: 0; top: 0; height: 102px; display: flex; align-items: center; justify-content: center; padding: 0 34px; pointer-events: none; background: linear-gradient(180deg, rgba(5,8,6,.34), rgba(5,8,6,.10) 76%, transparent); }
.cp-title { display: flex; align-items: center; gap: 18px; pointer-events: auto; }
.cp-title-rule { width: 58px; height: 1px; background: linear-gradient(90deg, transparent, rgba(244,239,228,.55)); }
.cp-title-rule:last-child { transform: scaleX(-1); }
.cp-title h1 { margin: 0; font-family: var(--font-serif); font-size: 26px; font-weight: 500; letter-spacing: .16em; color: #f7f2e7; text-shadow: 0 2px 22px rgba(0,0,0,.92), 0 0 12px rgba(0,0,0,.4); white-space: nowrap; }
.cp-admin { position: absolute; right: 34px; top: 30px; pointer-events: auto; display: inline-flex; align-items: center; gap: 6px; border: 0; border-radius: 999px; padding: 10px 17px; color: #f3eee3; background: rgba(18,23,19,.36); box-shadow: inset 0 0 0 1px rgba(255,255,255,.13), 0 12px 34px rgba(0,0,0,.24); backdrop-filter: blur(24px) saturate(150%); -webkit-backdrop-filter: blur(24px) saturate(150%); font-size: 11px; letter-spacing: .04em; transition: all .22s ease; }
.cp-admin span { color: var(--glass-gold); }
.cp-admin:hover { background: rgba(255,255,255,.10); box-shadow: inset 0 0 0 1px rgba(213,185,140,.45), 0 12px 34px rgba(0,0,0,.3); }

/* 左右卡片：无白边、无实底，真正的通透玻璃 */
.cp-rail { position: absolute; z-index: 15; top: 116px; bottom: 82px; width: 318px; display: flex; flex-direction: column; gap: 14px; }
.cp-left { left: 34px; }
.cp-right { right: 34px; }
.cp-panel { position: relative; overflow: hidden; flex: 1; min-height: 0; display: flex; flex-direction: column; border-radius: 18px; padding: 18px 20px 16px; background: linear-gradient(155deg, rgba(18,24,20,.54), rgba(10,14,12,.46) 44%, rgba(6,9,7,.64)); backdrop-filter: blur(30px) saturate(145%); -webkit-backdrop-filter: blur(30px) saturate(145%); box-shadow: inset 0 0 0 1px rgba(255,255,255,.075), 0 20px 54px -22px rgba(0,0,0,.5); }
.cp-panel::before { content: ''; position: absolute; left: 12%; right: 12%; top: 0; height: 1px; background: linear-gradient(90deg, transparent, rgba(255,255,255,.34), transparent); pointer-events: none; }
.cp-panel > * { position: relative; z-index: 1; }
.cp-panel-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; padding-bottom: 11px; margin-bottom: 12px; box-shadow: 0 1px 0 rgba(255,255,255,.075); }
.cp-panel-head h2 { margin: 0; font-family: var(--font-serif); font-size: 19px; font-weight: 500; letter-spacing: .06em; color: var(--glass-text); }
.cp-panel-head span { display: block; margin-top: 4px; color: rgba(244,239,228,.62); font-size: 8.5px; letter-spacing: .05em; }
.cp-panel-head button { border: 0; background: transparent; color: rgba(213,185,140,.82); font-size: 9px; padding: 2px 0; letter-spacing: .03em; }
.cp-panel-head button:hover { color: var(--glass-gold); }
.cp-live { display: inline-flex; align-items: center; gap: 5px; color: var(--glass-jade); font-style: normal; font-size: 8.5px; white-space: nowrap; }
.cp-live b { width: 4px; height: 4px; border-radius: 50%; background: var(--glass-jade); box-shadow: 0 0 0 3px rgba(151,198,176,.12); }
.cp-count { color: rgba(244,239,228,.58); font-style: normal; font-size: 9px; white-space: nowrap; }

.cp-kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); row-gap: 14px; column-gap: 8px; }
.cp-kpi { padding-left: 9px; box-shadow: inset 1px 0 0 rgba(255,255,255,.08); }
.cp-kpi:nth-child(3n + 1) { box-shadow: none; padding-left: 0; }
.cp-kpi b { display: block; font-family: var(--font-num); font-size: 27px; line-height: 1.05; font-weight: 400; color: var(--glass-text); }
.cp-kpi b small { margin-left: 1px; font-family: var(--font-sans); font-size: 8px; color: var(--glass-faint); }
.cp-kpi > span { display: block; margin-top: 4px; color: rgba(244,239,228,.68); font-size: 9px; }
.cp-kpi em { display: block; margin-top: 2px; color: rgba(244,239,228,.48); font-style: normal; font-size: 8px; }

.cp-progress { display: flex; align-items: baseline; gap: 9px; }
.cp-progress > b { font-family: var(--font-num); font-size: 50px; line-height: .9; font-weight: 400; color: var(--glass-text); }
.cp-progress > b small { font-size: 15px; color: var(--glass-gold); }
.cp-progress > span { color: var(--glass-faint); font-size: 8.5px; }
.cp-track { height: 1px; background: rgba(255,255,255,.12); margin: 12px 0 9px; }
.cp-track i { display: block; height: 1px; background: var(--glass-gold); }
.cp-tasks { display: flex; flex-direction: column; }
.cp-tasks button { display: flex; align-items: center; gap: 8px; width: 100%; border: 0; background: transparent; padding: 5px 0; box-shadow: 0 1px 0 rgba(255,255,255,.06); color: inherit; text-align: left; }
.cp-tasks button:last-child { box-shadow: none; }
.cp-tasks button:hover span { color: var(--glass-gold); }
.cp-tasks i { width: 17px; font-family: var(--font-num); font-size: 10px; color: var(--glass-faint); font-style: normal; }
.cp-tasks span { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: rgba(244,239,228,.82); font-size: 10px; }
.cp-tasks em { color: var(--glass-faint); font-family: var(--font-num); font-size: 10px; font-style: normal; }

.cp-part-list { display: flex; flex-direction: column; gap: 9px; }
.cp-part { display: flex; align-items: center; gap: 8px; font-size: 9.5px; }
.cp-part i { width: 17px; color: var(--glass-faint); font-family: var(--font-num); font-size: 10px; font-style: normal; }
.cp-part span { width: 62px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: rgba(244,239,228,.78); }
.cp-part-bar { flex: 1; height: 1px; background: rgba(255,255,255,.12); }
.cp-part-bar b { display: block; height: 1px; background: var(--glass-gold); opacity: .85; }
.cp-part em { width: 15px; text-align: right; color: rgba(244,239,228,.76); font-family: var(--font-num); font-size: 10px; font-style: normal; }

.cp-disease-total { display: flex; align-items: flex-end; gap: 9px; }
.cp-disease-total > b { font-family: var(--font-num); font-size: 72px; line-height: .8; font-weight: 400; color: var(--glass-text); }
.cp-disease-total > span { color: var(--glass-faint); font-size: 10px; line-height: 1.5; padding-bottom: 5px; }
.cp-disease-total > span small { color: rgba(244,239,228,.32); font-size: 8px; }
.cp-disease-metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-top: 14px; padding-top: 10px; box-shadow: 0 -1px 0 rgba(255,255,255,.07); }
.cp-disease-metrics div { display: flex; flex-direction: column; gap: 3px; }
.cp-disease-metrics b { font-family: var(--font-num); font-size: 21px; line-height: 1; font-weight: 400; color: var(--glass-text); }
.cp-disease-metrics b small { font-size: 8px; color: var(--glass-gold); }
.cp-disease-metrics span { color: var(--glass-faint); font-size: 8.5px; }

.cp-levels { display: flex; flex-direction: column; gap: 12px; }
.cp-level { display: flex; align-items: center; gap: 9px; }
.cp-level i { width: 14px; font-family: var(--font-serif); font-size: 11px; color: var(--glass-faint); font-style: normal; }
.cp-level-track { flex: 1; height: 1px; background: rgba(255,255,255,.12); }
.cp-level-track b { display: block; height: 1px; background: var(--glass-gold); opacity: .8; }
.cp-level-track b.lv1 { background: #d5c3a2; opacity: .55; }
.cp-level-track b.lv2 { background: #d5b98c; opacity: .72; }
.cp-level-track b.lv3 { background: #c9917b; opacity: .8; }
.cp-level-track b.lv4 { background: #bd7865; }
.cp-level em { width: 18px; text-align: right; color: rgba(244,239,228,.8); font-family: var(--font-num); font-size: 12px; font-style: normal; }
.cp-level-legend { display: flex; justify-content: space-between; gap: 4px; margin-top: 11px; padding-top: 8px; box-shadow: 0 -1px 0 rgba(255,255,255,.07); color: rgba(244,239,228,.36); font-size: 7.5px; }

.cp-alert-list { display: flex; flex-direction: column; }
.cp-alert { display: flex; align-items: flex-start; gap: 8px; width: 100%; border: 0; border-bottom: 1px solid rgba(255,255,255,.06); background: transparent; padding: 7px 0; color: inherit; text-align: left; }
.cp-alert:last-child { border-bottom: 0; }
.cp-alert:hover span b { color: var(--glass-gold); }
.cp-alert > i { flex: none; width: 18px; height: 18px; display: grid; place-items: center; border-radius: 50%; border: 1px solid rgba(201,123,99,.45); color: #df9a83; font-family: var(--font-serif); font-size: 8px; font-style: normal; }
.cp-alert > i.YELLOW { border-color: rgba(213,185,140,.45); color: var(--glass-gold); }
.cp-alert > i.BLUE { border-color: rgba(151,198,176,.45); color: var(--glass-jade); }
.cp-alert > span { flex: 1; min-width: 0; }
.cp-alert > span b { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: rgba(244,239,228,.84); font-size: 10px; font-weight: 400; transition: color .2s; }
.cp-alert > span small { display: block; margin-top: 3px; color: rgba(244,239,228,.32); font-family: var(--font-num); font-size: 8.5px; }
.cp-alert > em { width: 4px; height: 4px; margin-top: 5px; border-radius: 50%; background: rgba(244,239,228,.22); }
.cp-alert > em.unread { background: #d88870; box-shadow: 0 0 0 3px rgba(216,136,112,.12); }
.cp-empty { padding: 14px 0; text-align: center; color: var(--glass-faint); font-size: 9px; }

/* 底部 */
.cp-bottom { position: absolute; z-index: 22; left: 34px; right: 34px; bottom: 20px; height: 38px; display: flex; align-items: center; justify-content: space-between; gap: 16px; pointer-events: none; }
.cp-legend, .cp-mode, .cp-tools, .cp-layer-panel { pointer-events: auto; }
.cp-legend { display: flex; align-items: center; gap: 9px; height: 34px; padding: 0 13px; border-radius: 999px; background: rgba(18,23,19,.42); box-shadow: inset 0 0 0 1px rgba(255,255,255,.09); backdrop-filter: blur(22px) saturate(150%); color: rgba(244,239,228,.72); font-size: 8.5px; white-space: nowrap; }
.cp-legend-title { color: rgba(244,239,228,.42); letter-spacing: .06em; }
.cp-legend-item { display: inline-flex; align-items: center; gap: 4px; }
.cp-legend-item i { width: 6px; height: 6px; border-radius: 50%; display: inline-block; }
.cp-legend-item i.lv1 { background: #d5c3a2; }
.cp-legend-item i.lv2 { background: #d5b98c; }
.cp-legend-item i.lv3 { background: #c9917b; }
.cp-legend-item i.lv4 { background: #bd7865; }
.cp-legend-item i.dot-jade { background: #97c6b0; }
.cp-legend-sep { width: 1px; height: 11px; background: rgba(255,255,255,.12); }
.cp-mode { position: absolute; left: 50%; top: 0; transform: translateX(-50%); display: flex; align-items: center; gap: 2px; padding: 4px; border-radius: 999px; background: rgba(18,23,19,.42); box-shadow: inset 0 0 0 1px rgba(255,255,255,.09), 0 14px 36px rgba(0,0,0,.28); backdrop-filter: blur(26px) saturate(155%); -webkit-backdrop-filter: blur(26px) saturate(155%); }
.cp-mode button { border: 0; border-radius: 999px; background: transparent; color: rgba(244,239,228,.5); padding: 8px 17px; font-size: 9.5px; letter-spacing: .03em; transition: all .2s ease; white-space: nowrap; }
.cp-mode button:hover { color: rgba(244,239,228,.86); }
.cp-mode button.active { background: linear-gradient(145deg, rgba(213,185,140,.24), rgba(213,185,140,.10)); color: #e7d4b2; box-shadow: inset 0 0 0 1px rgba(213,185,140,.16); }
.cp-tools { display: flex; align-items: center; gap: 7px; }
.cp-tool { width: 34px; height: 34px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; border: 0; border-radius: 50%; background: rgba(18,23,19,.42); box-shadow: inset 0 0 0 1px rgba(255,255,255,.09); backdrop-filter: blur(22px); color: rgba(244,239,228,.65); transition: all .2s ease; }
.cp-tool .el-icon { font-size: 12px; }
.cp-tool span { font-size: 6px; letter-spacing: .02em; }
.cp-tool:hover { color: var(--glass-gold); box-shadow: inset 0 0 0 1px rgba(213,185,140,.35); }

.cp-layer-panel { position: absolute; z-index: 30; right: 34px; bottom: 64px; width: 168px; padding: 10px; border-radius: 14px; background: rgba(18,23,19,.34); box-shadow: inset 0 0 0 1px rgba(255,255,255,.1), 0 20px 44px rgba(0,0,0,.4); backdrop-filter: blur(30px) saturate(155%); }
.cp-layer-title { padding: 1px 6px 7px; color: rgba(244,239,228,.38); font-size: 8px; letter-spacing: .1em; }
.cp-layer-row { display: flex; align-items: center; gap: 8px; width: 100%; border: 0; border-radius: 8px; background: transparent; color: rgba(244,239,228,.74); padding: 7px 6px; font-size: 9.5px; text-align: left; }
.cp-layer-row:hover { background: rgba(255,255,255,.06); color: var(--glass-text); }
.cp-layer-row > i { width: 14px; height: 14px; border-radius: 50%; box-shadow: inset 0 0 0 1px rgba(255,255,255,.18); display: grid; place-items: center; }
.cp-layer-row > i b { width: 6px; height: 6px; border-radius: 50%; background: transparent; }
.cp-layer-row > i.on { box-shadow: inset 0 0 0 1px rgba(213,185,140,.6); }
.cp-layer-row > i.on b { background: var(--glass-gold); }

.cp-loading { position: absolute; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; gap: 9px; background: rgba(7,11,9,.5); color: rgba(244,239,228,.65); font-size: 10px; letter-spacing: .1em; backdrop-filter: blur(4px); }
.cp-loading span { width: 13px; height: 13px; border-radius: 50%; border: 1px solid rgba(213,185,140,.25); border-top-color: var(--glass-gold); animation: cpSpin .9s linear infinite; }
@keyframes cpSpin { to { transform: rotate(360deg); } }

button:focus-visible { outline: 1px solid var(--glass-gold); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }

@media (max-width: 1560px) {
  .cp-rail { width: 288px; } .cp-left { left: 26px; } .cp-right { right: 26px; } .cp-title h1 { font-size: 23px; } .cp-admin { right: 26px; } .cp-bottom { left: 26px; right: 26px; }
  .cp-kpi b { font-size: 24px; } .cp-disease-total > b { font-size: 62px; } .cp-progress > b { font-size: 44px; } .cp-layer-panel { right: 26px; }
}
@media (max-width: 1250px) {
  .cp-rail { width: 262px; } .cp-left { left: 18px; } .cp-right { right: 18px; } .cp-title h1 { font-size: 19px; letter-spacing: .1em; } .cp-title-rule { width: 30px; } .cp-admin { right: 18px; }
  .cp-bottom { left: 18px; right: 18px; } .cp-legend { display: none; } .cp-kpi b { font-size: 21px; } .cp-disease-total > b { font-size: 54px; } .cp-layer-panel { right: 18px; }
}
@media (max-height: 820px) {
  .cp-head { height: 82px; } .cp-title h1 { font-size: 20px; } .cp-admin { top: 22px; padding: 8px 13px; }
  .cp-rail { top: 94px; bottom: 72px; gap: 10px; } .cp-panel { padding: 12px 14px 11px; border-radius: 15px; } .cp-panel-head { padding-bottom: 7px; margin-bottom: 8px; } .cp-panel-head h2 { font-size: 16px; } .cp-kpis { row-gap: 8px; } .cp-kpi b { font-size: 21px; } .cp-kpi em { display: none; } .cp-progress > b { font-size: 36px; } .cp-disease-total > b { font-size: 48px; } .cp-levels { gap: 7px; } .cp-level-legend { display: none; } .cp-alert { padding: 4px 0; } .cp-bottom { bottom: 12px; height: 32px; } .cp-mode button { padding: 7px 12px; } .cp-tool { width: 30px; height: 30px; } .cp-layer-panel { bottom: 50px; }
}
@media (max-width: 980px) { .cp-rail { display: none; } .cp-legend { display: none; } .cp-title-rule { display: none; } .cp-admin { right: 14px; } .cp-title h1 { font-size: 17px; } }


/* 数字孪生场景功能卡：迁移自后台三维 / Cesium / 720 页面 */
.cp-scene { position: absolute; z-index: 24; left: 50%; bottom: 66px; transform: translateX(-50%); width: min(620px, calc(100vw - 760px)); min-width: 470px; border-radius: 16px; overflow: hidden; pointer-events: auto; background: linear-gradient(155deg, rgba(18,24,20,.58), rgba(10,14,12,.48) 46%, rgba(6,9,7,.66)); box-shadow: inset 0 0 0 1px rgba(255,255,255,.08), 0 20px 54px -22px rgba(0,0,0,.55); backdrop-filter: blur(30px) saturate(145%); -webkit-backdrop-filter: blur(30px) saturate(145%); color: rgba(244,239,228,.82); }
.cp-scene.collapsed { width: auto; min-width: 0; }
.cp-scene-head { display: flex; align-items: center; justify-content: space-between; gap: 18px; padding: 10px 14px; border-bottom: 1px solid rgba(255,255,255,.08); }
.cp-scene.collapsed .cp-scene-head { border-bottom: 0; }
.cp-scene-title { display: flex; align-items: center; gap: 8px; min-width: 0; }
.cp-scene-dot { width: 6px; height: 6px; border-radius: 50%; background: #97c6b0; box-shadow: 0 0 10px rgba(151,198,176,.8); }
.cp-scene.is-cesium .cp-scene-dot { background: #8db6d8; box-shadow: 0 0 10px rgba(141,182,216,.8); }
.cp-scene.is-vr .cp-scene-dot { background: var(--glass-gold); box-shadow: 0 0 10px rgba(213,185,140,.8); }
.cp-scene-title span { color: #f4efe4; font-size: 11px; letter-spacing: .1em; white-space: nowrap; }
.cp-scene-title em { font-style: normal; color: rgba(244,239,228,.42); font-size: 8px; letter-spacing: .06em; padding-left: 8px; border-left: 1px solid rgba(255,255,255,.12); white-space: nowrap; }
.cp-scene-toggle { border: 0; background: transparent; color: rgba(244,239,228,.52); font-size: 8px; cursor: pointer; padding: 3px 0 3px 8px; }
.cp-scene-toggle:hover { color: var(--glass-gold); }
.cp-scene-toggle span { display: inline-block; margin-left: 3px; color: var(--glass-gold); }
.cp-scene-body { display: flex; align-items: center; gap: 18px; padding: 10px 14px 12px; }
.cp-scene-props { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px 18px; min-width: 176px; }
.cp-scene-props div { display: flex; align-items: baseline; gap: 6px; white-space: nowrap; }
.cp-scene-props b { color: #f4efe4; font-family: var(--font-serif); font-size: 15px; font-weight: 500; }
.cp-scene-props span { color: rgba(244,239,228,.42); font-size: 7.5px; }
.cp-scene-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-left: auto; justify-content: flex-end; }
.cp-scene-actions button { display: inline-flex; align-items: center; gap: 5px; border: 0; border-radius: 999px; padding: 7px 10px; background: rgba(255,255,255,.06); box-shadow: inset 0 0 0 1px rgba(255,255,255,.08); color: rgba(244,239,228,.65); font-size: 8px; white-space: nowrap; cursor: pointer; transition: all .2s ease; }
.cp-scene-actions button .el-icon { font-size: 11px; }
.cp-scene-actions button:hover { color: var(--glass-gold); box-shadow: inset 0 0 0 1px rgba(213,185,140,.38); }
.cp-scene-actions button.active { color: var(--glass-gold); background: rgba(213,185,140,.12); box-shadow: inset 0 0 0 1px rgba(213,185,140,.32); }

@media (max-width: 1500px) {
  .cp-scene { width: min(580px, calc(100vw - 700px)); min-width: 440px; }
  .cp-scene-body { gap: 10px; }
  .cp-scene-props { gap: 7px 12px; min-width: 150px; }
  .cp-scene-actions button { padding: 6px 8px; }
}
@media (max-width: 1200px) {
  .cp-scene { width: calc(100vw - 420px); min-width: 420px; }
  .cp-scene-props { display: none; }
}



/* ================= 大屏布局 V5：四边贴边 / 三卡占满 / 时间查询 / 场景控制 ================= */
.cp-head { height: 60px; padding: 0 20px; background: linear-gradient(180deg, rgba(5,8,6,.32), rgba(5,8,6,.08) 80%, transparent); }
.cp-title { gap: 14px; }
.cp-title-rule { width: 44px; }
.cp-title h1 { font-size: 24px; letter-spacing: .14em; }
.cp-title-rule { width: 40px; }
.cp-admin { top: 12px; right: 20px; }
.cp-time { position: absolute; z-index: 23; top: 58px; left: 50%; transform: translateX(-50%); height: 28px; display: flex; align-items: center; gap: 5px; padding: 2px 3px 2px 10px; border-radius: 999px; background: linear-gradient(155deg, rgba(18,24,20,.58), rgba(6,9,7,.66)); box-shadow: inset 0 0 0 1px rgba(255,255,255,.09), 0 12px 28px rgba(0,0,0,.24); backdrop-filter: blur(24px) saturate(145%); color: rgba(244,239,228,.75); pointer-events: auto; }
.cp-time :deep(.el-date-editor) { width: 242px; height: 22px; background: transparent !important; box-shadow: none !important; }
.cp-time :deep(.el-range-input) { color: rgba(244,239,228,.82); font-size: 8px; background: transparent; }
.cp-time :deep(.el-range-separator) { color: rgba(244,239,228,.35); font-size: 8px; padding: 0 3px; }
.cp-time :deep(.el-input__wrapper) { background: transparent !important; box-shadow: none !important; padding: 0 !important; }
.cp-time :deep(.el-range__icon), .cp-time :deep(.el-input__icon) { color: rgba(244,239,228,.4); font-size: 11px; }
.cp-time :deep(.el-range__close-icon) { color: rgba(244,239,228,.4); }
.cp-time-btn { width: 26px; height: 26px; border: 0; border-radius: 50%; padding: 0; display: grid; place-items: center; background: rgba(213,185,140,.09); box-shadow: inset 0 0 0 1px rgba(213,185,140,.24); color: #e6cda4; font-size: 13px; cursor: pointer; white-space: nowrap; transition: all .2s; }
.cp-time-btn:hover { background: rgba(213,185,140,.2); color: #f8e7c8; box-shadow: inset 0 0 0 1px rgba(213,185,140,.48), 0 0 14px rgba(213,185,140,.16); }
.cp-time-btn .el-icon { font-size: 13px; }

.cp-rail { top: 68px; bottom: 4px; width: 356px; gap: 6px; }
.cp-left { left: 20px; }
.cp-right { right: 20px; }
.cp-panel { padding: 13px 16px 10px; border-radius: 16px; }
.cp-card-head { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; height: 38px; margin-bottom: 6px; box-shadow: 0 1px 0 rgba(255,255,255,.08); }
.cp-card-head h2 { margin: 0; flex: none; font-family: var(--font-serif); font-size: 20px; font-weight: 500; letter-spacing: .1em; color: #f4efe4; white-space: nowrap; }
.cp-card-actions { display: flex; align-items: center; gap: 7px; min-width: 0; margin-left: auto; }
.cp-card-tabs { display: inline-flex; align-items: center; gap: 3px; padding: 3px; border-radius: 999px; background: rgba(255,255,255,.045); }
.cp-card-tabs button { border: 0; border-radius: 999px; padding: 3px 6px; background: transparent; color: rgba(244,239,228,.48); font-size: 7px; line-height: 1; white-space: nowrap; cursor: pointer; transition: all .15s; }
.cp-card-tabs button:hover { color: rgba(244,239,228,.8); }
.cp-card-tabs button.active { background: rgba(213,185,140,.16); color: var(--glass-gold); }
.cp-card-detail { flex: none; border: 0; border-radius: 999px; padding: 5px 11px; background: rgba(255,255,255,.07); box-shadow: inset 0 0 0 1px rgba(255,255,255,.15); color: rgba(244,239,228,.9); font-size: 12px; cursor: pointer; white-space: nowrap; }
.cp-card-detail:hover { color: var(--glass-gold); background: rgba(213,185,140,.12); }
.cp-operation-grid { flex: 1; min-height: 0; display: grid; grid-template-columns: 1fr 1fr; align-content: center; gap: 8px 12px; }
.cp-operation-item { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.cp-operation-item b { font-family: var(--font-num); font-size: 24px; line-height: 1; font-weight: 400; color: #f4efe4; white-space: nowrap; }
.cp-operation-item b small { margin-left: 2px; font-family: var(--font-sans); font-size: 8px; color: rgba(244,239,228,.45); }
.cp-operation-item span { color: rgba(244,239,228,.78); font-size: 10px; }
.cp-operation-item em { color: rgba(244,239,228,.45); font-size: 8px; font-style: normal; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cp-card-foot { flex: none; margin-top: auto; display: flex; align-items: center; gap: 7px; padding-top: 7px; border-top: 1px solid rgba(255,255,255,.07); color: rgba(244,239,228,.62); font-size: 9px; }
.cp-foot-dot { width: 4px; height: 4px; border-radius: 50%; background: var(--glass-jade); box-shadow: 0 0 6px rgba(151,198,176,.8); }
.cp-task-list { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; padding: 3px 0; }
.cp-task-row { flex: 1; display: flex; align-items: center; gap: 7px; width: 100%; border: 0; border-bottom: 1px solid rgba(255,255,255,.06); background: transparent; padding: 7px 0; color: inherit; text-align: left; cursor: pointer; }
.cp-task-row:last-child { border-bottom: 0; }
.cp-task-row:hover span { color: var(--glass-gold); }
.cp-task-row i { width: 18px; flex: none; color: rgba(244,239,228,.42); font-family: var(--font-num); font-size: 11px; font-style: normal; }
.cp-task-row span { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: rgba(244,239,228,.88); font-size: 11.5px; }
.cp-task-row em { flex: none; color: rgba(244,239,228,.58); font-family: var(--font-num); font-size: 10.5px; font-style: normal; }
.cp-task-row b { flex: none; width: 34px; text-align: right; color: rgba(244,239,228,.55); font-size: 9px; font-weight: 400; }
.cp-task-row b.st-reviewing { color: var(--glass-gold); }
.cp-task-row b.st-done { color: var(--glass-jade); }
.cp-progress-wrap { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: center; gap: 8px; }
.cp-progress-big { display: flex; align-items: baseline; gap: 8px; }
.cp-progress-big b { font-family: var(--font-num); font-size: 42px; line-height: .85; font-weight: 400; color: #f4efe4; }
.cp-progress-big b small { font-family: var(--font-sans); font-size: 10px; color: rgba(244,239,228,.4); }
.cp-progress-big span { color: rgba(244,239,228,.4); font-size: 7px; }
.cp-track { height: 1px; background: rgba(255,255,255,.12); }
.cp-track i { display: block; height: 1px; background: var(--glass-gold); opacity: .85; }
.cp-task-stats { display: flex; gap: 16px; }
.cp-task-stats div { display: flex; flex-direction: column; gap: 2px; }
.cp-task-stats b { font-family: var(--font-num); font-size: 17px; line-height: 1; font-weight: 400; color: #f4efe4; }
.cp-task-stats span { color: rgba(244,239,228,.52); font-size: 8px; }
.cp-part-list { flex: 1; min-height: 0; gap: 7px; justify-content: space-evenly; }
.cp-part { gap: 8px; font-size: 10.5px; }
.cp-part span { width: 66px; }
.cp-category-list, .cp-risk-list, .cp-alarm-bars { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-evenly; gap: 8px; }
.cp-category-row, .cp-risk-row, .cp-alarm-bars > div { display: flex; align-items: center; gap: 8px; font-size: 10.5px; }
.cp-category-row span, .cp-risk-row span, .cp-alarm-bars span { width: 54px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: rgba(244,239,228,.72); }
.cp-category-bar, .cp-risk-bar, .cp-alarm-bar { flex: 1; height: 1px; background: rgba(255,255,255,.12); }
.cp-category-bar b, .cp-risk-bar b, .cp-alarm-bar b { display: block; height: 1px; background: var(--glass-gold); opacity: .82; }
.cp-category-row em, .cp-risk-row em, .cp-alarm-bars em { width: 18px; text-align: right; color: rgba(244,239,228,.75); font-family: var(--font-num); font-size: 10px; font-style: normal; }
.cp-risk-row i { width: 17px; color: rgba(244,239,228,.3); font-family: var(--font-num); font-size: 9px; font-style: normal; }
.cp-disease-total > b { font-size: 58px; }
.cp-disease-metrics { grid-template-columns: repeat(4, 1fr); margin-top: 10px; padding-top: 8px; }
.cp-disease-metrics b { font-size: 20px; }
.cp-levels { flex: 1; min-height: 0; gap: 9px; justify-content: space-evenly; }
.cp-alert-list { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-evenly; }
.cp-alert { padding: 6px 0; }
.cp-alarm-stats { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 12px; }
.cp-alarm-summary { display: flex; align-items: baseline; gap: 6px; }
.cp-alarm-summary b { font-family: var(--font-num); font-size: 26px; line-height: 1; font-weight: 400; color: #f4efe4; }
.cp-alarm-summary span { color: rgba(244,239,228,.4); font-size: 7px; margin-right: 8px; }

.cp-legend { position: absolute; z-index: 24; left: calc(20px + 356px + 10px); bottom: 10px; }
.cp-mode { position: absolute; z-index: 25; left: 50%; top: auto; bottom: 10px; transform: translateX(-50%); }
.cp-controls { position: absolute; z-index: 25; right: calc(20px + 356px + 10px); bottom: 10px; display: flex; flex-direction: column; align-items: center; gap: 5px; padding: 5px; border-radius: 12px; background: rgba(18,23,19,.5); box-shadow: inset 0 0 0 1px rgba(255,255,255,.09), 0 14px 36px rgba(0,0,0,.28); backdrop-filter: blur(22px) saturate(150%); pointer-events: auto; }
.cp-control { position: relative; width: 34px; height: 34px; display: grid; place-items: center; border: 0; border-radius: 50%; background: transparent; color: rgba(244,239,228,.55); cursor: pointer; transition: all .2s; }
.cp-control .el-icon { font-size: 13px; }
.cp-control:hover { color: var(--glass-gold); background: rgba(255,255,255,.07); }
.cp-control.active { color: var(--glass-gold); background: rgba(213,185,140,.14); }
.cp-controls-sep { width: 16px; height: 1px; background: rgba(255,255,255,.12); margin: 2px 0; }
.cp-control::after { content: attr(data-tip); position: absolute; right: calc(100% + 10px); top: 50%; transform: translateY(-50%) translateX(5px); opacity: 0; pointer-events: none; white-space: nowrap; padding: 8px 14px; border-radius: 6px; background: linear-gradient(145deg, rgba(24,31,26,.96), rgba(9,13,10,.96)); box-shadow: inset 0 0 0 1px rgba(213,185,140,.25), 0 12px 30px rgba(0,0,0,.42); color: #f4efe4; font-size: 13px; font-weight: 600; letter-spacing: .06em; transition: opacity .08s ease, transform .08s ease; }
.cp-control:hover::after, .cp-control:focus-visible::after { opacity: 1; transform: translateY(-50%) translateX(0); }
.cp-layer-panel { right: calc(20px + 356px + 10px); bottom: 60px; }

/* 时间范围选择弹层 */
:global(.cp-date-popper .el-popper__arrow) { display: none !important; }
:global(.cp-date-popper .el-date-range-picker),
:global(.cp-date-popper .el-picker-panel),
:global(.cp-date-popper .el-picker-panel__body-wrapper),
:global(.cp-date-popper .el-picker-panel__content),
:global(.cp-date-popper .el-date-range-picker__content),
:global(.cp-date-popper .el-date-range-picker__header),
:global(.cp-date-popper .el-date-range-picker__header div) { background: transparent !important; color: rgba(244,239,228,.78) !important; }
:global(.cp-date-popper .el-date-table th) { border-bottom-color: rgba(255,255,255,.1) !important; }
:global(.cp-date-popper .el-date-range-picker__content.is-left) { border-right-color: rgba(255,255,255,.08) !important; }
:global(.cp-date-popper .el-picker-panel__footer) { background: #101713 !important; border-top-color: rgba(255,255,255,.08) !important; }
:global(.cp-date-popper .el-button) { background: #1d1e1f !important; border-color: #4c4d4f !important; color: #e5eaf3 !important; }
:global(.cp-date-popper .el-button--text) { background: transparent !important; border-color: transparent !important; }

:global(.cp-date-popper) { background: #101713 !important; border: 1px solid rgba(213,185,140,.22) !important; box-shadow: 0 18px 46px rgba(0,0,0,.45) !important; }
:global(.cp-date-popper .el-picker-panel__body), :global(.cp-date-popper .el-picker-panel__content), :global(.cp-date-popper .el-date-range-picker__content) { background: transparent !important; color: #f4efe4 !important; }
:global(.cp-date-popper .el-date-range-picker__content.is-left) { border-right: 1px solid rgba(255,255,255,.08); }
:global(.cp-date-popper .el-date-table th), :global(.cp-date-popper .el-date-table td) { color: rgba(244,239,228,.65) !important; }
:global(.cp-date-popper .el-date-table td.disabled .el-date-table-cell) { background: transparent !important; color: rgba(244,239,228,.2) !important; }
:global(.cp-date-popper .el-date-table td.today .el-date-table-cell__text) { color: var(--glass-gold) !important; }
:global(.cp-date-popper .el-date-table td.in-range .el-date-table-cell) { background: rgba(213,185,140,.1) !important; }
:global(.cp-date-popper .el-date-table td.start-date .el-date-table-cell__text), :global(.cp-date-popper .el-date-table td.end-date .el-date-table-cell__text) { background: var(--glass-gold) !important; color: #121713 !important; }
:global(.cp-date-popper .el-date-table td:hover .el-date-table-cell__text) { color: var(--glass-gold) !important; }
:global(.cp-date-popper .el-picker-panel__icon-btn), :global(.cp-date-popper .el-date-range-picker__header) { color: rgba(244,239,228,.72) !important; }
:global(.cp-date-popper .el-picker-panel__footer) { background: #101713 !important; border-top-color: rgba(255,255,255,.08) !important; }

@media (max-width: 1366px) {
  .cp-rail { width: 336px; }
  .cp-left { left: 14px; }
  .cp-right { right: 14px; }
  .cp-legend { left: calc(14px + 336px + 10px); bottom: 10px; }
  .cp-controls { right: calc(14px + 336px + 10px); bottom: 10px; }
  .cp-mode { bottom: 10px; }
  .cp-layer-panel { right: calc(14px + 336px + 10px); bottom: 58px; }
  .cp-operation-item b { font-size: 18px; }
  .cp-card-head h2 { font-size: 14px; }
  .cp-card-tabs button, .cp-card-detail { font-size: 6px; }
}



/* ================= 三维标记悬浮与详情弹窗 ================= */
.cp-marker-tip { position: fixed; z-index: 90; width: 256px; padding: 10px 12px 9px; border-radius: 10px; pointer-events: none; background: linear-gradient(150deg, rgba(16,24,19,.96), rgba(7,11,8,.97)); box-shadow: inset 0 0 0 1px rgba(213,185,140,.26), 0 14px 34px rgba(0,0,0,.46); backdrop-filter: blur(18px) saturate(145%); color: rgba(244,239,228,.82); }
.cp-marker-tip-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 7px; border-bottom: 1px solid rgba(255,255,255,.08); }
.cp-marker-tip-head b { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: #f4efe4; font-family: var(--font-num); font-size: 11px; font-weight: 500; letter-spacing: .03em; }
.cp-marker-tip-head i { flex: none; width: 20px; height: 20px; display: grid; place-items: center; border-radius: 50%; border: 1px solid rgba(213,185,140,.45); color: var(--glass-gold); font-family: var(--font-serif); font-size: 9px; font-style: normal; }
.cp-marker-tip-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 7px 0 5px; }
.cp-marker-tip-row span { color: rgba(244,239,228,.75); font-size: 9px; }
.cp-marker-tip-row em { color: rgba(244,239,228,.45); font-size: 8px; font-style: normal; }
.cp-marker-tip-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; color: rgba(244,239,228,.42); font-size: 8px; }
.cp-marker-tip-foot span:last-child { color: var(--glass-gold); }
.cp-modal-mask { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; padding: 36px; background: rgba(2,7,5,.62); backdrop-filter: blur(5px); }
.cp-defect-modal { width: min(780px, calc(100vw - 72px)); max-height: calc(100vh - 80px); overflow: auto; border-radius: 18px; background: linear-gradient(150deg, rgba(20,29,23,.96), rgba(7,11,8,.98)); box-shadow: inset 0 0 0 1px rgba(255,255,255,.1), 0 30px 90px rgba(0,0,0,.55); backdrop-filter: blur(30px) saturate(145%); color: rgba(244,239,228,.84); }
.cp-defect-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; padding: 18px 20px 14px; border-bottom: 1px solid rgba(255,255,255,.09); }
.cp-defect-head > div { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.cp-defect-kicker { color: var(--glass-gold); font-size: 8px; letter-spacing: .16em; }
.cp-defect-head b { color: #f4efe4; font-family: var(--font-num); font-size: 20px; font-weight: 500; letter-spacing: .04em; }
.cp-defect-head button { width: 28px; height: 28px; border: 0; border-radius: 50%; background: rgba(255,255,255,.06); color: rgba(244,239,228,.7); font-size: 18px; line-height: 1; cursor: pointer; }
.cp-defect-head button:hover { color: var(--glass-gold); background: rgba(213,185,140,.13); }
.cp-defect-body { display: grid; grid-template-columns: 320px 1fr; gap: 20px; padding: 20px; }
.cp-defect-media { position: relative; height: 250px; overflow: hidden; border-radius: 10px; background: #0c110e; box-shadow: inset 0 0 0 1px rgba(255,255,255,.08); }
.cp-defect-media img { width: 100%; height: 100%; display: block; object-fit: cover; }
.cp-defect-noimg { height: 100%; display: grid; place-items: center; color: rgba(244,239,228,.35); font-size: 10px; }
.cp-defect-level { display: none; }
.cp-defect-info { display: flex; flex-direction: column; gap: 13px; min-width: 0; }
.cp-defect-title { display: flex; flex-direction: column; gap: 4px; }
.cp-defect-title b { color: #f4efe4; font-family: var(--font-serif); font-size: 20px; font-weight: 500; letter-spacing: .08em; }
.cp-defect-title span { color: rgba(244,239,228,.45); font-size: 9px; }
.cp-defect-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1px; background: rgba(255,255,255,.07); }
.cp-defect-grid > div { display: flex; flex-direction: column; gap: 5px; padding: 10px 12px; background: rgba(12,18,14,.75); }
.cp-defect-grid span { color: rgba(244,239,228,.4); font-size: 8px; }
.cp-defect-grid b { color: rgba(244,239,228,.86); font-size: 11px; font-weight: 400; }
.cp-defect-advice { padding: 11px 12px; border-radius: 8px; background: rgba(213,185,140,.07); box-shadow: inset 0 0 0 1px rgba(213,185,140,.13); }
.cp-defect-advice span { color: var(--glass-gold); font-size: 8px; letter-spacing: .08em; }
.cp-defect-advice p { margin: 7px 0 0; color: rgba(244,239,228,.65); font-size: 10px; line-height: 1.7; }
.cp-defect-loading { display: flex; align-items: center; justify-content: center; gap: 9px; height: 190px; color: rgba(244,239,228,.5); font-size: 10px; }
.cp-defect-loading span { width: 14px; height: 14px; border: 1px solid rgba(213,185,140,.25); border-top-color: var(--glass-gold); border-radius: 50%; animation: cpSpin .9s linear infinite; }
.cp-modal-enter-active, .cp-modal-leave-active { transition: opacity .2s ease; }
.cp-modal-enter-active .cp-defect-modal, .cp-modal-leave-active .cp-defect-modal { transition: transform .2s ease, opacity .2s ease; }
.cp-modal-enter-from, .cp-modal-leave-to { opacity: 0; }
.cp-modal-enter-from .cp-defect-modal, .cp-modal-leave-to .cp-defect-modal { transform: translateY(10px) scale(.97); opacity: 0; }
@media (max-width: 760px) {
  .cp-defect-body { grid-template-columns: 1fr; }
  .cp-defect-media { height: 190px; }
}



/* ===== V6 卡片增强 ===== */
.cp-rail { width: 356px; top: 116px; bottom: 80px; gap: 12px; }
.cp-left { left: 26px; }
.cp-right { right: 26px; }
@media (max-width: 1500px) { .cp-rail { width: 324px; } .cp-left { left: 18px; } .cp-right { right: 18px; } }
.cp-card-head { align-items: center; padding-bottom: 9px; margin-bottom: 9px; }
.cp-card-head h2 { font-size: 19px; }
.cp-card-foot { padding-top: 8px; margin-top: 7px; font-size: 9px; }
.cp-op, .cp-patrol-body, .cp-parts-body, .cp-alert-rich { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 8px; }
.cp-op-hero { display: flex; align-items: center; gap: 12px; }
.cp-gauge { --pct: 60%; width: 88px; height: 88px; flex: none; border-radius: 50%; background: conic-gradient(from 218deg, #d5b98c 0 var(--pct), rgba(255,255,255,.10) var(--pct) 100%); position: relative; box-shadow: 0 0 24px rgba(213,185,140,.12); }
.cp-gauge::before { content: ''; position: absolute; inset: 5px; border-radius: 50%; background: radial-gradient(circle at 45% 40%, rgba(44,54,45,.96), rgba(9,14,11,.98)); box-shadow: inset 0 0 0 1px rgba(255,255,255,.10); }
.cp-gauge-core { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.cp-gauge-core b { color: #f7f2e7; font-family: var(--font-num); font-size: 22px; font-weight: 400; line-height: 1; letter-spacing: -.02em; }
.cp-gauge-core b::after { content: ' m'; color: rgba(244,239,228,.45); font-size: 9px; }
.cp-gauge-core span { display: none; }
.cp-gauge-core em { color: rgba(244,239,228,.48); font-size: 7px; font-style: normal; margin-top: 5px; }
.cp-op-live { display: flex; flex: 1; flex-direction: column; gap: 4px; min-width: 0; }
.cp-live-dot { display: inline-block; width: 5px; height: 5px; border-radius: 50%; background: #97c6b0; box-shadow: 0 0 8px #97c6b0; }
.cp-op-live > em { margin-left: 5px; color: #97c6b0; font-size: 8px; font-style: normal; }
.cp-op-gap { color: rgba(244,239,228,.65); font-size: 9px; }
.cp-op-gap b { color: #e3c078; font-family: var(--font-num); font-size: 15px; font-weight: 400; }
.cp-op-gap small { color: rgba(244,239,228,.4); font-size: 8px; margin-left: 3px; }
.cp-op-limit { color: rgba(244,239,228,.44); font-size: 8px; }
.cp-op-safe { align-self: flex-start; margin-top: 1px; padding: 2px 6px; border-radius: 3px; color: #97c6b0; background: rgba(127,174,155,.10); font-size: 7px; }
.cp-spark-wrap { padding: 5px 7px 3px; border-radius: 6px; background: rgba(255,255,255,.025); box-shadow: inset 0 0 0 1px rgba(255,255,255,.04); }
.cp-spark-label { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1px; color: rgba(244,239,228,.42); font-size: 7px; }
.cp-spark-label b { color: #97c6b0; font-size: 8px; font-weight: 400; }
.cp-spark { display: block; width: 100%; height: 27px; }
.cp-mini-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 5px; }
.cp-mini { min-width: 0; padding: 4px 6px; border-radius: 5px; background: rgba(255,255,255,.025); box-shadow: inset 0 0 0 1px rgba(255,255,255,.035); }
.cp-mini span { display: block; color: rgba(244,239,228,.4); font-size: 7px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.cp-mini b { display: block; margin-top: 1px; color: #f1eadb; font-family: var(--font-num); font-size: 13px; font-weight: 400; white-space: nowrap; }
.cp-mini b small { margin-left: 2px; color: rgba(244,239,228,.38); font-size: 7px; }
.cp-mini em { display: block; color: rgba(244,239,228,.30); font-size: 6px; font-style: normal; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.cp-op-project { gap: 7px; }
.cp-project-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.cp-project-code { color: rgba(244,239,228,.55); font-size: 9px; }
.cp-health-pill { display: flex; align-items: baseline; gap: 2px; padding: 3px 7px; border-radius: 4px; background: rgba(127,174,155,.10); color: #97c6b0; }
.cp-health-pill span { margin-right: 4px; color: rgba(244,239,228,.42); font-size: 7px; }
.cp-health-pill b { font-family: var(--font-num); font-size: 15px; font-weight: 400; }
.cp-health-pill em { font-size: 7px; font-style: normal; opacity: .55; }
.cp-project-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
.cp-project-grid > div { padding: 5px 7px; border-radius: 5px; background: rgba(255,255,255,.025); }
.cp-project-grid span { display: block; color: rgba(244,239,228,.4); font-size: 7px; }
.cp-project-grid b { display: block; margin-top: 1px; color: #f1eadb; font-family: var(--font-num); font-size: 14px; font-weight: 400; }
.cp-project-grid b small { margin-left: 2px; color: rgba(244,239,228,.4); font-size: 7px; }
.cp-project-grid em { display: block; color: rgba(244,239,228,.28); font-size: 6px; font-style: normal; }
.cp-project-bottom { display: flex; align-items: center; gap: 6px; color: rgba(244,239,228,.38); font-size: 7px; }
.cp-project-bottom b { color: #97c6b0; font-weight: 400; }
.cp-patrol-hero { display: flex; align-items: center; gap: 14px; }
.cp-ring { --pct: 60%; width: 78px; height: 78px; flex: none; border-radius: 50%; background: conic-gradient(#d5b98c 0 var(--pct), rgba(255,255,255,.09) var(--pct) 100%); position: relative; }
.cp-ring::before { content: ''; position: absolute; inset: 5px; border-radius: 50%; background: #0d1410; box-shadow: inset 0 0 0 1px rgba(255,255,255,.08); }
.cp-ring > div { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.cp-ring b { color: #f7f2e7; font-family: var(--font-num); font-size: 19px; font-weight: 400; line-height: 1; }
.cp-ring b small { font-size: 8px; color: rgba(244,239,228,.5); }
.cp-ring span { margin-top: 3px; color: rgba(244,239,228,.42); font-size: 7px; }
.cp-patrol-facts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; flex: 1; }
.cp-patrol-facts > div { padding: 4px 6px; border-radius: 5px; background: rgba(255,255,255,.025); }
.cp-patrol-facts span { display: block; color: rgba(244,239,228,.4); font-size: 7px; white-space: nowrap; }
.cp-patrol-facts b { display: block; margin-top: 2px; color: #f1eadb; font-family: var(--font-num); font-size: 16px; font-weight: 400; }
.cp-patrol-facts b.ok { color: #97c6b0; }
.cp-patrol-facts b.gold { color: #e3c078; }
.cp-task-list-compact { gap: 3px; }
.cp-task-list-compact .cp-task-row { padding: 4px 5px; }
.cp-task-list-compact .cp-task-row span { font-size: 8px; }
.cp-task-list-compact .cp-task-row em, .cp-task-list-compact .cp-task-row b { font-size: 7px; }
.cp-progress-rich { gap: 7px; }
.cp-progress-rich .cp-progress-big b { font-size: 30px; }
.cp-progress-rich .cp-next-task { display: flex; align-items: center; gap: 7px; padding: 5px 7px; border-radius: 5px; background: rgba(213,185,140,.06); font-size: 8px; }
.cp-next-task span { color: rgba(244,239,228,.38); }
.cp-next-task b { flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: rgba(244,239,228,.74); font-weight: 400; }
.cp-next-task em { color: #e3c078; font-style: normal; }
.cp-spark-wide { height: 23px; margin-top: 2px; }
.cp-parts-hero { display: flex; align-items: center; gap: 14px; }
.cp-parts-total { display: flex; align-items: baseline; gap: 4px; flex: none; }
.cp-parts-total b { color: #f7f2e7; font-family: var(--font-num); font-size: 31px; font-weight: 400; line-height: 1; }
.cp-parts-total span { color: rgba(244,239,228,.42); font-size: 8px; }
.cp-parts-facts { flex: 1; display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.cp-parts-facts > div { display: flex; align-items: baseline; gap: 5px; }
.cp-parts-facts span { color: rgba(244,239,228,.38); font-size: 7px; }
.cp-parts-facts b { color: #e3c078; font-family: var(--font-num); font-size: 13px; font-weight: 400; }
.cp-parts-facts b.warn { color: #c97b63; }
.cp-parts-facts em { color: rgba(244,239,228,.32); font-size: 7px; font-style: normal; }
.cp-parts-body .cp-part-list { gap: 3px; }
.cp-parts-body .cp-part { padding: 3px 0; }
.cp-parts-body .cp-part span, .cp-parts-body .cp-part em { font-size: 8px; }
.cp-levels-rich { gap: 7px; }
.cp-levels-head { display: flex; justify-content: space-between; margin-bottom: 1px; color: rgba(244,239,228,.4); font-size: 7px; }
.cp-levels-head b { color: #e3c078; font-weight: 400; }
.cp-disease-hero { display: flex; align-items: center; gap: 12px; margin-bottom: 7px; }
.cp-donut { --pct: 25%; width: 76px; height: 76px; flex: none; border-radius: 50%; background: conic-gradient(#97c6b0 0 var(--pct), rgba(255,255,255,.09) var(--pct) 100%); position: relative; }
.cp-donut::before { content: ''; position: absolute; inset: 5px; border-radius: 50%; background: #0d1410; box-shadow: inset 0 0 0 1px rgba(255,255,255,.08); }
.cp-donut > div { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.cp-donut b { color: #f7f2e7; font-family: var(--font-num); font-size: 20px; font-weight: 400; line-height: 1; }
.cp-donut b small { color: rgba(244,239,228,.45); font-size: 8px; }
.cp-donut span { margin-top: 3px; color: rgba(244,239,228,.4); font-size: 7px; }
.cp-disease-total { display: flex; align-items: baseline; gap: 3px; }
.cp-disease-total b { color: #f7f2e7; font-family: var(--font-num); font-size: 41px; font-weight: 300; line-height: .9; letter-spacing: -.03em; }
.cp-disease-total span { color: rgba(244,239,228,.42); font-size: 8px; }
.cp-disease-total small { color: rgba(244,239,228,.3); font-size: 7px; }
.cp-disease-badge { margin-left: auto; padding: 4px 6px; border-radius: 4px; background: rgba(201,123,99,.10); }
.cp-disease-badge span { display: block; color: rgba(244,239,228,.4); font-size: 7px; white-space: nowrap; }
.cp-disease-badge b { color: #c97b63; font-size: 14px; font-weight: 400; }
.cp-disease-badge em { color: rgba(244,239,228,.32); font-size: 7px; font-style: normal; }
.cp-disease-metrics { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; }
.cp-disease-metrics > div { padding: 4px 5px; border-radius: 4px; background: rgba(255,255,255,.025); }
.cp-disease-metrics b { display: block; color: #f1eadb; font-family: var(--font-num); font-size: 15px; font-weight: 400; }
.cp-disease-metrics span { display: block; color: rgba(244,239,228,.36); font-size: 7px; }
.cp-disease-footnote { display: flex; justify-content: space-between; margin-top: auto; padding-top: 6px; color: rgba(244,239,228,.3); font-size: 7px; }
.cp-disease-footnote b { color: #e3c078; font-weight: 400; }
.cp-cat-head { display: flex; justify-content: space-between; color: rgba(244,239,228,.4); font-size: 7px; }
.cp-cat-head b { color: rgba(244,239,228,.3); font-weight: 400; }
.cp-category-rich { gap: 5px; }
.cp-risk-hero { display: flex; align-items: center; gap: 14px; margin-bottom: 8px; }
.cp-risk-gauge { width: 70px; height: 70px; flex: none; display: flex; flex-direction: column; align-items: center; justify-content: center; border-radius: 50%; background: radial-gradient(circle, rgba(201,123,99,.15), rgba(201,123,99,.03) 65%); box-shadow: inset 0 0 0 1px rgba(201,123,99,.26), 0 0 22px rgba(201,123,99,.08); }
.cp-risk-gauge b { color: #e3c078; font-family: var(--font-num); font-size: 27px; font-weight: 300; line-height: 1; }
.cp-risk-gauge span { margin-top: 3px; color: rgba(244,239,228,.38); font-size: 7px; }
.cp-risk-summary { display: flex; flex-direction: column; gap: 3px; }
.cp-risk-summary span { color: rgba(244,239,228,.38); font-size: 7px; }
.cp-risk-summary b { color: #f1eadb; font-family: var(--font-num); font-size: 18px; font-weight: 400; }
.cp-risk-summary em { color: rgba(244,239,228,.32); font-size: 7px; font-style: normal; }
.cp-risk-rich { gap: 5px; }
.cp-alert-hero { display: flex; align-items: center; gap: 12px; }
.cp-alert-big { display: flex; align-items: baseline; gap: 4px; flex: none; }
.cp-alert-big b { color: #c97b63; font-family: var(--font-num); font-size: 33px; font-weight: 300; line-height: 1; }
.cp-alert-big span { color: rgba(244,239,228,.4); font-size: 8px; }
.cp-alert-sparkline { flex: 1; min-width: 0; }
.cp-alert-sparkline svg { display: block; width: 100%; height: 24px; }
.cp-alert-sparkline span { display: block; color: rgba(244,239,228,.32); font-size: 7px; }
.cp-alert-levels { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; }
.cp-alert-levels > div { display: flex; align-items: center; gap: 3px; }
.cp-alert-levels span { color: rgba(244,239,228,.35); font-size: 7px; }
.cp-alert-levels > div > div { flex: 1; height: 3px; border-radius: 2px; background: rgba(255,255,255,.08); }
.cp-alert-levels b { display: block; height: 100%; border-radius: 2px; background: #c97b63; }
.cp-alert-levels em { color: rgba(244,239,228,.45); font-size: 7px; font-style: normal; }
.cp-alert-rich .cp-alert-list { gap: 3px; }
.cp-alert-rich .cp-alert { padding: 4px 5px; }
.cp-alert-rich .cp-alert span b { font-size: 8px; }
.cp-alert-status-rich { gap: 9px; }
.cp-alert-status-note { margin-top: auto; padding-top: 7px; color: rgba(244,239,228,.32); font-size: 7px; }

/* ===== V6 详情弹窗 ===== */
.cp-defect-body { display: block; padding: 0 20px 18px; }
.cp-defect-modal { width: min(1040px, calc(100vw - 52px)); max-height: calc(100vh - 42px); border-radius: 16px; background: linear-gradient(150deg, rgba(20,29,23,.98), rgba(7,11,8,.99)); box-shadow: inset 0 0 0 1px rgba(255,255,255,.11), 0 34px 100px rgba(0,0,0,.62); }
.cp-defect-head { padding: 16px 20px 12px; align-items: flex-start; }
.cp-defect-heading { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.cp-defect-title-line { display: flex; align-items: center; gap: 8px; min-width: 0; }
.cp-defect-icon { display: inline-grid; place-items: center; width: 24px; height: 24px; border-radius: 6px; color: #d5b98c; background: rgba(213,185,140,.10); box-shadow: inset 0 0 0 1px rgba(213,185,140,.20); }
.cp-defect-title-line b { color: #f7f2e7; font-family: var(--font-num); font-size: 21px; font-weight: 400; letter-spacing: .03em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cp-defect-level { flex: none; padding: 2px 7px; border-radius: 999px; color: #e3c078; background: rgba(213,185,140,.12); box-shadow: inset 0 0 0 1px rgba(213,185,140,.28); font-size: 8px; }
.cp-defect-status { flex: none; padding: 2px 7px; border-radius: 999px; color: #97c6b0; background: rgba(127,174,155,.10); box-shadow: inset 0 0 0 1px rgba(127,174,155,.22); font-size: 8px; }
.cp-defect-sub { color: rgba(244,239,228,.42); font-size: 9px; }
.cp-defect-close { width: 28px; height: 28px; border: 0; border-radius: 50%; background: rgba(255,255,255,.06); color: rgba(244,239,228,.7); font-size: 19px; line-height: 1; cursor: pointer; }
.cp-defect-close:hover { color: #e3c078; background: rgba(213,185,140,.13); }
.cp-defect-body { padding: 0 20px 18px; overflow: auto; }
.cp-defect-hero { display: grid; grid-template-columns: 410px minmax(0, 1fr); gap: 17px; }
.cp-defect-media { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.cp-defect-main-img { position: relative; height: 262px; overflow: hidden; border-radius: 9px; background: #0b110d; box-shadow: inset 0 0 0 1px rgba(255,255,255,.09); }
.cp-defect-main-img img { width: 100%; height: 100%; display: block; object-fit: cover; }
.cp-defect-box { position: absolute; border: 1.5px solid #e3c078; background: rgba(227,192,120,.10); box-shadow: 0 0 16px rgba(227,192,120,.16); }
.cp-defect-box span { position: absolute; left: -1px; top: -17px; padding: 1px 5px; border-radius: 3px 3px 3px 0; background: #c8a97e; color: #101512; font-size: 8px; font-weight: 600; white-space: nowrap; }
.cp-defect-img-tag { position: absolute; left: 8px; top: 8px; padding: 3px 6px; border-radius: 3px; background: rgba(7,11,9,.72); color: rgba(244,239,228,.72); font-size: 7px; }
.cp-defect-img-level { position: absolute; right: 8px; top: 8px; padding: 3px 7px; border-radius: 999px; background: rgba(7,11,9,.76); color: #e3c078; font-family: var(--font-serif); font-size: 9px; }
.cp-defect-thumbs { display: flex; align-items: center; gap: 5px; }
.cp-defect-thumbs img { width: 46px; height: 32px; object-fit: cover; border-radius: 3px; opacity: .55; box-shadow: inset 0 0 0 1px rgba(255,255,255,.08); }
.cp-defect-thumbs img.active { opacity: 1; box-shadow: 0 0 0 1px #d5b98c; }
.cp-defect-thumbs span { margin-left: auto; color: rgba(244,239,228,.32); font-size: 7px; }
.cp-defect-media-meta { display: flex; justify-content: space-between; color: rgba(244,239,228,.32); font-size: 7px; }
.cp-defect-summary { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.cp-summary-title { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.cp-summary-title span { color: #f7f2e7; font-family: var(--font-serif); font-size: 20px; font-weight: 500; }
.cp-summary-title b { padding: 2px 7px; border-radius: 4px; color: #c97b63; background: rgba(201,123,99,.12); font-size: 8px; font-weight: 400; }
.cp-defect-summary p { margin: 0; color: rgba(244,239,228,.62); font-size: 9px; line-height: 1.65; }
.cp-summary-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; background: rgba(255,255,255,.06); }
.cp-summary-stats > div { padding: 7px 9px; background: rgba(11,17,13,.78); }
.cp-summary-stats span { display: block; color: rgba(244,239,228,.34); font-size: 7px; }
.cp-summary-stats b { display: block; margin-top: 3px; color: rgba(244,239,228,.86); font-size: 9px; font-weight: 400; }
.cp-summary-actions { display: flex; gap: 6px; margin-top: auto; }
.cp-summary-actions button { flex: none; padding: 7px 10px; border: 1px solid rgba(213,185,140,.28); border-radius: 4px; background: transparent; color: rgba(244,239,228,.72); font-size: 8px; cursor: pointer; }
.cp-summary-actions button.primary { color: #101512; background: #d5b98c; border-color: #d5b98c; }
.cp-summary-actions button.ghost { margin-left: auto; color: rgba(244,239,228,.4); border-color: transparent; }
.cp-summary-actions button:disabled { opacity: .55; cursor: wait; }
.cp-defect-tabs { display: flex; gap: 2px; margin: 12px 0 0; border-bottom: 1px solid rgba(255,255,255,.08); }
.cp-defect-tabs button { padding: 6px 13px; border: 0; border-bottom: 1px solid transparent; background: transparent; color: rgba(244,239,228,.38); font-size: 9px; cursor: pointer; }
.cp-defect-tabs button.active { color: #e3c078; border-bottom-color: #e3c078; }
.cp-defect-tab-panel { padding-top: 11px; }
.cp-defect-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1px; background: rgba(255,255,255,.06); margin-bottom: 9px; }
.cp-defect-grid > div { padding: 8px 10px; background: rgba(11,17,13,.76); }
.cp-defect-grid span { display: block; color: rgba(244,239,228,.34); font-size: 7px; }
.cp-defect-grid b { display: block; margin-top: 3px; color: rgba(244,239,228,.84); font-size: 9px; font-weight: 400; }
.cp-defect-advice { padding: 9px 11px; border-radius: 6px; background: rgba(213,185,140,.07); box-shadow: inset 0 0 0 1px rgba(213,185,140,.12); }
.cp-defect-advice span { color: #d5b98c; font-size: 7px; letter-spacing: .08em; }
.cp-defect-advice p { margin: 5px 0 0; color: rgba(244,239,228,.64); font-size: 9px; line-height: 1.65; }
.cp-nearby { margin-top: 10px; }
.cp-nearby-head { display: flex; justify-content: space-between; margin-bottom: 5px; color: rgba(244,239,228,.38); font-size: 7px; }
.cp-nearby-head b { color: rgba(244,239,228,.28); font-weight: 400; }
.cp-nearby button { display: flex; align-items: center; gap: 6px; width: 100%; padding: 5px 6px; border: 0; border-top: 1px solid rgba(255,255,255,.06); background: transparent; color: rgba(244,239,228,.7); text-align: left; font-size: 8px; cursor: pointer; }
.cp-nearby button:hover { background: rgba(255,255,255,.035); }
.cp-nearby button i { color: #d5b98c; }
.cp-nearby button em { margin-left: auto; color: #e3c078; font-style: normal; }
.cp-monitor-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
.cp-monitor-grid > div { padding: 8px 10px; border-radius: 5px; background: rgba(255,255,255,.025); box-shadow: inset 0 0 0 1px rgba(255,255,255,.045); }
.cp-monitor-grid span { display: block; color: rgba(244,239,228,.36); font-size: 7px; }
.cp-monitor-grid b { display: block; margin-top: 3px; color: #f1eadb; font-family: var(--font-num); font-size: 16px; font-weight: 400; }
.cp-monitor-grid em { display: block; margin-top: 2px; color: rgba(244,239,228,.28); font-size: 6px; font-style: normal; }
.cp-monitor-trend { margin-top: 8px; padding: 7px 9px; border-radius: 5px; background: rgba(255,255,255,.025); }
.cp-monitor-trend svg { display: block; width: 100%; height: 40px; }
.cp-related-alarms { margin-top: 8px; }
.cp-related-alarm { display: flex; align-items: center; gap: 7px; padding: 5px 0; border-top: 1px solid rgba(255,255,255,.06); font-size: 8px; }
.cp-related-alarm i { padding: 1px 4px; border-radius: 3px; background: rgba(201,123,99,.14); color: #c97b63; font-style: normal; }
.cp-related-alarm span { flex: 1; color: rgba(244,239,228,.62); }
.cp-related-alarm em { color: rgba(244,239,228,.3); font-size: 7px; font-style: normal; }
.cp-timeline { display: flex; flex-direction: column; padding: 2px 0; }
.cp-timeline-item { position: relative; display: flex; gap: 10px; padding: 0 0 12px 14px; border-left: 1px solid rgba(213,185,140,.24); }
.cp-timeline-item:last-child { border-left-color: transparent; padding-bottom: 2px; }
.cp-timeline-dot { position: absolute; left: -4px; top: 2px; width: 7px; height: 7px; border-radius: 50%; background: #d5b98c; box-shadow: 0 0 8px rgba(213,185,140,.4); }
.cp-timeline-item b { color: rgba(244,239,228,.8); font-size: 9px; font-weight: 500; }
.cp-timeline-item p { margin: 3px 0 2px; color: rgba(244,239,228,.48); font-size: 8px; line-height: 1.5; }
.cp-timeline-item em { color: rgba(244,239,228,.28); font-size: 7px; font-style: normal; }
@media (max-width: 860px) {
  .cp-defect-modal { width: calc(100vw - 22px); }
  .cp-defect-hero { grid-template-columns: 1fr; }
  .cp-defect-main-img { height: 210px; }
  .cp-defect-grid { grid-template-columns: 1fr 1fr; }
  .cp-defect-body { padding: 0 14px 14px; }
}



/* 卡片紧凑度微调 */
.cp-panel { padding: 14px 16px 11px; }
.cp-card-head { padding-bottom: 7px; margin-bottom: 7px; }
.cp-card-foot { padding-top: 6px; margin-top: 5px; }
.cp-op { gap: 5px; }
.cp-gauge { width: 76px; height: 76px; }
.cp-gauge-core b { font-size: 19px; }
.cp-gauge-core em { font-size: 6px; margin-top: 3px; }
.cp-op-gap b { font-size: 14px; }
.cp-spark-wrap { padding: 3px 6px 2px; }
.cp-spark { height: 21px; }
.cp-mini { padding: 3px 5px; }
.cp-mini b { font-size: 12px; }
.cp-mini em { display: none; }
.cp-mini-grid { gap: 4px; }
.cp-patrol-hero { gap: 10px; }
.cp-ring { width: 66px; height: 66px; }
.cp-ring b { font-size: 16px; }
.cp-patrol-facts b { font-size: 14px; }
.cp-task-spark .cp-spark { height: 18px; }
.cp-task-list-compact { gap: 2px; }
.cp-parts-hero { gap: 10px; margin-bottom: 1px; }
.cp-parts-total b { font-size: 27px; }
.cp-parts-body .cp-part { padding: 2px 0; }
.cp-parts-body .cp-part-list { gap: 2px; }
.cp-disease-metrics b { font-size: 13px; }
.cp-disease-hero { margin-bottom: 5px; }
.cp-alert-rich { gap: 5px; }
.cp-alert-levels { gap: 3px; }
.cp-alert-rich .cp-alert { padding: 3px 4px; }
.cp-risk-hero { margin-bottom: 5px; }
.cp-levels { gap: 5px; }


.cp-map-frame { filter: brightness(1.2) saturate(.95) contrast(1); }
.cp.mode-cesium .cp-map-frame { filter: brightness(.92) saturate(1.08) contrast(1.04); }
.cp.mode-vr .cp-map-frame { filter: brightness(.9) saturate(1.05) contrast(1.02); }
.cp.mode-cesium .cp-map-wash { background: radial-gradient(80% 70% at 20% 10%, rgba(202,220,210,.04), transparent 55%), radial-gradient(70% 60% at 90% 90%, rgba(200,169,126,.04), transparent 60%); }



/* ===== V7 卡片放大 + ECharts ===== */
.cp-rail { width: 380px; top: 104px; bottom: 48px; gap: 12px; }
.cp-left { left: 24px; }
.cp-right { right: 24px; }
@media (max-width: 1500px) { .cp-rail { width: 346px; } .cp-left { left: 16px; } .cp-right { right: 16px; } }
.cp-panel { padding: 15px 17px 12px; }
.cp-card-head h2 { font-size: 20px; }
.cp-echart { position: relative; width: 100%; min-height: 30px; }
.cp-echart-label { position: absolute; z-index: 2; left: 0; right: 0; top: 0; display: flex; justify-content: space-between; pointer-events: none; color: rgba(244,239,228,.42); font-size: 8px; }
.cp-echart-label b { color: #97c6b0; font-weight: 400; }
.cp-water-chart { height: 55px; }
.cp-water-chart .mini-chart { position: absolute; left: 0; right: 0; top: 10px; height: 44px; }
.cp-task-chart { height: 50px; }
.cp-task-chart .mini-chart { position: absolute; left: 0; right: 0; top: 10px; height: 38px; }
.cp-parts-chart { flex: 1; min-height: 84px; }
.cp-parts-chart .mini-chart { height: 100%; min-height: 84px; }
.cp-donut-chart { width: 86px; height: 86px; flex: none; }
.cp-donut-chart .mini-chart { height: 86px; }
.cp-donut-center { position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%); display: flex; flex-direction: column; align-items: center; color: #f7f2e7; font-family: var(--font-num); font-size: 17px; line-height: 1; pointer-events: none; }
.cp-donut-center small { margin-top: 3px; color: rgba(244,239,228,.4); font-family: var(--font-sans); font-size: 7px; }
.cp-alert-chart { flex: 1; height: 34px; min-width: 0; }
.cp-alert-chart .mini-chart { height: 34px; }
.cp-alert-hero { align-items: center; }
.cp-alert-big { min-width: 72px; }
.cp-parts-body .cp-echart { margin-top: 2px; }
.cp-disease-hero { gap: 12px; }
.cp-donut-chart .mini-chart { pointer-events: auto; }



/* ===== V7 固定宽高弹窗 + 全屏 ===== */
.cp-defect-modal { display: flex; flex-direction: column; width: min(1320px, 94vw); height: min(840px, 90vh); max-height: none; overflow: hidden; }
.cp-defect-modal.fullscreen { width: 97vw; height: 96vh; border-radius: 10px; }
.cp-defect-head-actions { display: flex; align-items: center; gap: 8px; flex: none; }
.cp-defect-full { width: 30px; height: 30px; border: 0; border-radius: 50%; background: rgba(255,255,255,.06); color: rgba(244,239,228,.72); font-size: 16px; line-height: 1; cursor: pointer; }
.cp-defect-full:hover { color: #e3c078; background: rgba(213,185,140,.13); }
.cp-defect-body { flex: 1; min-height: 0; overflow: auto; padding: 0 22px 20px; display: block; }
.cp-defect-hero { grid-template-columns: 480px minmax(0, 1fr); gap: 22px; }
.cp-defect-main-img { height: 292px; }
.cp-defect-modal.fullscreen .cp-defect-main-img { height: 360px; }
.cp-defect-thumbs button { width: 58px; height: 40px; padding: 0; border: 0; border-radius: 3px; background: transparent; overflow: hidden; opacity: .55; cursor: pointer; box-shadow: inset 0 0 0 1px rgba(255,255,255,.08); }
.cp-defect-thumbs button.active { opacity: 1; box-shadow: 0 0 0 1px #d5b98c; }
.cp-defect-thumbs button img { width: 100%; height: 100%; display: block; object-fit: cover; }
.cp-defect-tab-panel { padding-top: 12px; }
.cp-defect-modal.fullscreen .cp-defect-hero { grid-template-columns: 520px minmax(0, 1fr); }
.cp-defect-modal.fullscreen .cp-defect-grid { grid-template-columns: repeat(4, 1fr); }
@media (max-width: 900px) {
  .cp-defect-modal { width: 96vw; height: 92vh; }
  .cp-defect-hero, .cp-defect-modal.fullscreen .cp-defect-hero { grid-template-columns: 1fr; }
  .cp-defect-main-img, .cp-defect-modal.fullscreen .cp-defect-main-img { height: 220px; }
  .cp-defect-body { padding: 0 14px 16px; }
}



/* ===== V8 卡片整体布局 / 字号 / 控件避让 ===== */
.cp-rail { width: 380px; top: 102px; bottom: 14px; gap: 14px; }
.cp-left { left: 24px; }
.cp-right { right: 24px; }
.cp-legend { left: calc(24px + 380px + 18px); bottom: 18px; }
.cp-controls { right: calc(24px + 380px + 18px); bottom: 18px; }
.cp-mode { bottom: 18px; }
.cp-panel { padding: 16px 18px 13px; }
.cp-card-head { padding-bottom: 8px; margin-bottom: 9px; }
.cp-card-head h2 { font-size: 21px; }
.cp-card-tabs button { font-size: 11px; padding: 3px 8px; }
.cp-card-detail { font-size: 11px; padding: 3px 10px; }
.cp-card-foot { padding-top: 8px; margin-top: auto; font-size: 10px; }
.cp-op { gap: 7px; }
.cp-gauge { width: 84px; height: 84px; }
.cp-gauge-core b { font-size: 21px; }
.cp-gauge-core em { font-size: 8px; }
.cp-op-live > em { font-size: 9px; }
.cp-op-gap { font-size: 10px; }
.cp-op-gap b { font-size: 16px; }
.cp-op-limit { font-size: 9px; }
.cp-op-safe { font-size: 8px; }
.cp-echart-label { font-size: 9px; }
.cp-water-chart { height: 64px; }
.cp-water-chart .mini-chart { top: 12px; height: 50px; }
.cp-mini { padding: 5px 7px; }
.cp-mini span { font-size: 8px; }
.cp-mini b { font-size: 15px; }
.cp-patrol-hero { gap: 12px; }
.cp-ring { width: 78px; height: 78px; }
.cp-ring b { font-size: 20px; }
.cp-ring span { font-size: 8px; }
.cp-patrol-facts > div { padding: 5px 7px; }
.cp-patrol-facts span { font-size: 8px; }
.cp-patrol-facts b { font-size: 17px; }
.cp-task-chart { height: 64px; }
.cp-task-chart .mini-chart { top: 12px; height: 50px; }
.cp-task-list-compact .cp-task-row { padding: 5px 7px; }
.cp-task-list-compact .cp-task-row span { font-size: 9px; }
.cp-task-list-compact .cp-task-row em, .cp-task-list-compact .cp-task-row b { font-size: 8px; }
.cp-parts-hero { gap: 14px; margin-bottom: 2px; }
.cp-parts-total b { font-size: 32px; }
.cp-parts-total span { font-size: 9px; }
.cp-parts-facts > div { gap: 6px; }
.cp-parts-facts span { font-size: 8px; }
.cp-parts-facts b { font-size: 15px; }
.cp-parts-facts em { font-size: 8px; }
.cp-parts-body .cp-part-list { flex: 1; display: flex; flex-direction: column; justify-content: space-evenly; gap: 2px; }
.cp-parts-body .cp-part { padding: 4px 0; }
.cp-parts-body .cp-part i { font-size: 8px; }
.cp-parts-body .cp-part span { font-size: 10px; }
.cp-parts-body .cp-part em { font-size: 10px; }
.cp-parts-body .cp-part-bar { height: 4px; }
.cp-disease-hero { margin-bottom: 7px; gap: 12px; }
.cp-donut-chart { width: 92px; height: 92px; }
.cp-donut-chart .mini-chart { height: 92px; }
.cp-donut-center { font-size: 19px; }
.cp-donut-center small { font-size: 8px; }
.cp-disease-total b { font-size: 40px; }
.cp-disease-total span { font-size: 9px; }
.cp-disease-badge span { font-size: 8px; }
.cp-disease-badge b { font-size: 16px; }
.cp-disease-metrics > div { padding: 6px 7px; }
.cp-disease-metrics b { font-size: 17px; }
.cp-disease-metrics span { font-size: 8px; }
.cp-disease-footnote { font-size: 8px; }
.cp-cat-head { font-size: 9px; }
.cp-category-row span { font-size: 9px; }
.cp-risk-hero { gap: 14px; margin-bottom: 10px; }
.cp-risk-gauge { width: 82px; height: 82px; }
.cp-risk-gauge b { font-size: 30px; }
.cp-risk-gauge span { font-size: 8px; }
.cp-risk-summary span { font-size: 8px; }
.cp-risk-summary b { font-size: 21px; }
.cp-risk-summary em { font-size: 8px; }
.cp-levels { gap: 8px; }
.cp-level i { font-size: 10px; }
.cp-level-track { height: 5px; }
.cp-level em { font-size: 10px; }
.cp-level-legend span { font-size: 8px; }
.cp-alert-hero { gap: 10px; }
.cp-alert-big b { font-size: 35px; }
.cp-alert-big span { font-size: 9px; }
.cp-alert-chart { height: 42px; }
.cp-alert-chart .mini-chart { height: 42px; }
.cp-alert-levels span, .cp-alert-levels em { font-size: 8px; }
.cp-alert-rich .cp-alert { padding: 5px 6px; }
.cp-alert-rich .cp-alert span b { font-size: 9px; }
.cp-alert-rich .cp-alert span small { font-size: 8px; }
.cp-alert-list { flex: 1; display: flex; flex-direction: column; justify-content: space-evenly; }

/* ===== V8 弹窗头部 / 正文 / 图片放大 ===== */
.cp-defect-modal { width: min(1320px, 94vw); height: min(840px, 90vh); }
.cp-defect-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 22px; border-bottom: 1px solid rgba(255,255,255,.09); flex: none; }
.cp-defect-head-main { display: flex; align-items: center; gap: 10px; min-width: 0; flex-wrap: wrap; }
.cp-defect-icon { width: 28px; height: 28px; border-radius: 7px; }
.cp-defect-code { color: #f7f2e7; font-family: var(--font-num); font-size: 24px; font-weight: 400; letter-spacing: .03em; }
.cp-defect-level { font-size: 10px; padding: 3px 9px; }
.cp-defect-status { font-size: 10px; padding: 3px 9px; }
.cp-defect-head-meta { color: rgba(244,239,228,.5); font-size: 11px; margin-left: 4px; white-space: nowrap; }
.cp-defect-head-actions { display: flex; align-items: center; gap: 8px; flex: none; }
.cp-defect-full, .cp-defect-close { width: 32px; height: 32px; font-size: 17px; }
.cp-defect-body { padding: 0 24px 22px; }
.cp-defect-hero { grid-template-columns: 500px minmax(0, 1fr); gap: 24px; padding-top: 16px; }
.cp-defect-main-img { height: 320px; cursor: zoom-in; }
.cp-defect-main-img::after { content: '点击放大'; position: absolute; right: 9px; bottom: 9px; padding: 3px 7px; border-radius: 3px; background: rgba(7,11,9,.66); color: rgba(244,239,228,.55); font-size: 8px; }
.cp-defect-heading { display: flex; align-items: center; gap: 10px; }
.cp-defect-media-meta { font-size: 8px; }
.cp-defect-thumbs button { width: 66px; height: 44px; }
.cp-defect-thumbs span { font-size: 8px; }
.cp-defect-summary { gap: 10px; }
.cp-summary-title span { font-size: 23px; }
.cp-summary-title b { font-size: 9px; }
.cp-defect-summary p { font-size: 12px; line-height: 1.75; }
.cp-summary-stats > div { padding: 9px 12px; }
.cp-summary-stats span { font-size: 9px; }
.cp-summary-stats b { font-size: 12px; margin-top: 4px; }
.cp-summary-actions button { padding: 8px 12px; font-size: 10px; }
.cp-defect-tabs { margin-top: 16px; }
.cp-defect-tabs button { font-size: 11px; padding: 8px 17px; }
.cp-defect-tab-panel { padding-top: 14px; }
.cp-defect-grid > div { padding: 10px 13px; }
.cp-defect-grid span { font-size: 9px; }
.cp-defect-grid b { font-size: 12px; margin-top: 4px; }
.cp-defect-advice { padding: 11px 14px; }
.cp-defect-advice span { font-size: 9px; }
.cp-defect-advice p { font-size: 11px; line-height: 1.7; }
.cp-nearby-head { font-size: 9px; }
.cp-nearby button { padding: 6px 8px; font-size: 10px; }
.cp-monitor-grid > div { padding: 10px 13px; }
.cp-monitor-grid span { font-size: 9px; }
.cp-monitor-grid b { font-size: 20px; }
.cp-monitor-grid em { font-size: 8px; }
.cp-related-alarm { font-size: 10px; padding: 7px 0; }
.cp-related-alarm em { font-size: 8px; }
.cp-timeline-item b { font-size: 11px; }
.cp-timeline-item p { font-size: 10px; }
.cp-timeline-item em { font-size: 9px; }
.cp-image-preview { position: fixed; inset: 0; z-index: 130; display: grid; place-items: center; padding: 30px; background: rgba(0,0,0,.82); backdrop-filter: blur(8px); }
.cp-image-preview img { max-width: 88vw; max-height: 84vh; object-fit: contain; border-radius: 8px; box-shadow: 0 30px 90px rgba(0,0,0,.65); }
.cp-image-preview button { position: fixed; right: 34px; top: 28px; width: 36px; height: 36px; border: 0; border-radius: 50%; background: rgba(255,255,255,.12); color: #fff; font-size: 22px; cursor: pointer; }
.cp-image-fade-enter-active, .cp-image-fade-leave-active { transition: opacity .18s ease; }
.cp-image-fade-enter-from, .cp-image-fade-leave-to { opacity: 0; }
@media (max-width: 1500px) {
  .cp-rail { width: 352px; }
  .cp-left { left: 16px; }
  .cp-right { right: 16px; }
  .cp-legend { left: calc(16px + 352px + 14px); }
  .cp-controls { right: calc(16px + 352px + 14px); }
}
@media (max-width: 1000px) {
  .cp-rail { width: 300px; }
  .cp-legend { display: none; }
  .cp-controls { right: calc(16px + 300px + 10px); }
}


.cp-defect-head-main { flex: 1; flex-wrap: nowrap; overflow: hidden; }
.cp-defect-head-main .cp-defect-code { flex: none; }
.cp-defect-head-main .cp-defect-level { display: inline-flex; align-items: center; justify-content: center; position: static; left: auto; top: auto; height: auto; min-width: 0; width: auto; flex: none; padding: 3px 9px; border-radius: 999px; background: rgba(213,185,140,.12); box-shadow: inset 0 0 0 1px rgba(213,185,140,.28); color: #e3c078; font-family: var(--font-sans); font-size: 10px; }
.cp-defect-head-main .cp-defect-status { flex: none; }
.cp-defect-head-main .cp-defect-head-meta { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }


/* 卡片再加大一档，并与底部图例/控件拉开 */
.cp-rail { width: 390px; top: 96px; bottom: 8px; gap: 10px; }
.cp-left { left: 24px; }
.cp-right { right: 24px; }
.cp-legend { left: calc(24px + 390px + 16px); bottom: 16px; }
.cp-controls { right: calc(24px + 390px + 16px); bottom: 16px; }
.cp-mode { bottom: 16px; }
@media (max-width: 1500px) {
  .cp-rail { width: 360px; top: 96px; bottom: 8px; }
  .cp-left { left: 16px; }
  .cp-right { right: 16px; }
  .cp-legend { left: calc(16px + 360px + 12px); }
  .cp-controls { right: calc(16px + 360px + 12px); }
}


.cp-defect-head > .cp-defect-head-main { display: flex; flex-direction: row; flex-wrap: nowrap; align-items: center; gap: 10px; flex: 1; min-width: 0; }
.cp-defect-head > .cp-defect-head-actions { display: flex; flex-direction: row; align-items: center; gap: 8px; flex: none; }
.cp-defect-head-main .cp-defect-icon { flex: none; }
.cp-defect-head-main .cp-defect-code { display: inline-block; }


.cp-marker-tip::after { content: ''; position: absolute; left: 50%; bottom: -5px; width: 9px; height: 9px; transform: translateX(-50%) rotate(45deg); background: rgba(7,11,8,.97); border-right: 1px solid rgba(213,185,140,.26); border-bottom: 1px solid rgba(213,185,140,.26); }


/* ===== V9 弹窗影像区重做 ===== */
.cp-defect-modal { width: min(1400px, 96vw); height: min(880px, 92vh); }
.cp-defect-hero { grid-template-columns: minmax(0, 1.15fr) minmax(360px, .85fr); gap: 24px; }
.cp-defect-media { gap: 8px; }
.cp-defect-media-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; color: rgba(244,239,228,.52); font-size: 11px; letter-spacing: .04em; }
.cp-defect-media-head button { border: 1px solid rgba(213,185,140,.28); border-radius: 999px; padding: 4px 9px; background: rgba(213,185,140,.06); color: #e3c078; font-size: 9px; cursor: pointer; }
.cp-defect-media-head button:hover { background: rgba(213,185,140,.14); }
.cp-defect-main-img { height: clamp(280px, 40vh, 410px); background: radial-gradient(circle at 50% 45%, rgba(48,62,48,.35), rgba(3,7,4,.96) 72%); }
.cp-defect-main-img img { object-fit: contain; }
.cp-defect-main-img::after { display: none !important; }
.cp-defect-img-count { position: absolute; right: 10px; bottom: 10px; padding: 3px 8px; border-radius: 999px; background: rgba(7,11,9,.72); color: rgba(244,239,228,.72); font-size: 9px; letter-spacing: .05em; }
.cp-defect-thumbs { padding-top: 2px; }
.cp-defect-thumbs button { width: 78px; height: 54px; border-radius: 5px; opacity: .6; }
.cp-defect-thumbs button.active { opacity: 1; box-shadow: 0 0 0 1px #d5b98c, 0 4px 12px rgba(0,0,0,.35); }
.cp-defect-thumbs span { margin-left: 8px; color: rgba(244,239,228,.36); font-size: 9px; }
.cp-defect-media-meta { font-size: 9px; }
.cp-defect-modal.fullscreen .cp-defect-main-img { height: clamp(360px, 52vh, 560px); }
.cp-defect-modal.fullscreen .cp-defect-hero { grid-template-columns: minmax(0, 1.25fr) minmax(380px, .75fr); }
@media (max-width: 1000px) {
  .cp-defect-hero, .cp-defect-modal.fullscreen .cp-defect-hero { grid-template-columns: 1fr; }
  .cp-defect-main-img, .cp-defect-modal.fullscreen .cp-defect-main-img { height: clamp(240px, 34vh, 360px); }
}


.cp-defect-media { min-height: 0; }
.cp-defect-main-img { flex: 0 0 clamp(280px, 40vh, 410px); min-height: 280px; height: auto !important; }
.cp-defect-thumbs { flex: none; }
.cp-defect-modal.fullscreen .cp-defect-main-img { flex-basis: clamp(360px, 52vh, 560px); min-height: 360px; }


/* ===== V10 小屏高度：六张卡片内容紧凑排布，避免文字/底栏重叠 ===== */
@media (max-height: 950px) {
  .cp-rail { top: 92px; bottom: 6px; gap: 8px; }
  .cp-panel { padding: 12px 15px 9px; }
  .cp-card-head { height: 34px; margin-bottom: 4px; padding-bottom: 4px; }
  .cp-card-head h2 { font-size: 18px; }
  .cp-card-tabs button { padding: 2px 7px; font-size: 10px; }
  .cp-card-detail { padding: 2px 8px; font-size: 10px; }
  .cp-card-foot { padding-top: 5px; margin-top: 4px; font-size: 9px; }
  .cp-op { gap: 5px; }
  .cp-gauge { width: 74px; height: 74px; }
  .cp-gauge-core b { font-size: 19px; }
  .cp-gauge-core em { font-size: 7px; }
  .cp-op-live > em { font-size: 8px; }
  .cp-op-gap { font-size: 9px; }
  .cp-op-gap b { font-size: 14px; }
  .cp-op-limit, .cp-op-safe { font-size: 8px; }
  .cp-echart-label { font-size: 8px; }
  .cp-water-chart, .cp-task-chart { height: 56px; }
  .cp-water-chart .mini-chart, .cp-task-chart .mini-chart { height: 44px; top: 10px; }
  .cp-mini-grid { gap: 4px; }
  .cp-mini { padding: 4px 6px; }
  .cp-mini b { font-size: 14px; }
  .cp-ring { width: 70px; height: 70px; }
  .cp-ring b { font-size: 19px; }
  .cp-patrol-facts > div { padding: 4px 6px; }
  .cp-patrol-facts b { font-size: 15px; }
  .cp-task-list-compact .cp-task-row { padding: 4px 6px; }
  .cp-parts-total b { font-size: 28px; }
  .cp-parts-facts b { font-size: 14px; }
  .cp-parts-body .cp-part { padding: 3px 0; }
  .cp-disease-hero { margin-bottom: 4px; gap: 9px; }
  .cp-donut-chart { width: 80px; height: 80px; }
  .cp-donut-chart .mini-chart { height: 80px; }
  .cp-donut-center { font-size: 17px; }
  .cp-disease-total b { font-size: 34px; }
  .cp-disease-badge { padding: 3px 5px; }
  .cp-disease-badge b { font-size: 14px; }
  .cp-disease-metrics > div { padding: 4px 6px; }
  .cp-disease-metrics b { font-size: 15px; }
  .cp-disease-footnote { padding-top: 3px; margin-top: 3px; font-size: 7px; }
  .cp-risk-hero { margin-bottom: 5px; gap: 10px; }
  .cp-risk-gauge { width: 68px; height: 68px; }
  .cp-risk-gauge b { font-size: 25px; }
  .cp-risk-summary b { font-size: 19px; }
  .cp-levels { gap: 5px; }
  .cp-level-legend span { font-size: 7px; }
  .cp-alert-hero { gap: 8px; }
  .cp-alert-big b { font-size: 31px; }
  .cp-alert-chart { height: 36px; }
  .cp-alert-chart .mini-chart { height: 36px; }
  .cp-alert-levels { gap: 3px; }
  .cp-alert-rich .cp-alert { padding: 3px 5px; }
  .cp-alert-rich .cp-alert span b { font-size: 8px; }
  .cp-alert-rich .cp-alert span small { font-size: 7px; }
  .cp-alert-status-rich { gap: 6px; }
  .cp-alert-status-note { padding-top: 4px; font-size: 7px; }
}


@media (max-height: 820px) {
  .cp-alert-rich .cp-alert { padding: 2px 4px; }
  .cp-alert-chart, .cp-alert-chart .mini-chart { height: 30px; }
  .cp-alert-levels { gap: 2px; }
  .cp-alert-rich .cp-alert-list { gap: 2px; }
  .cp-alert-hero { align-items: center; }
  .cp-disease-footnote { padding-top: 2px; }
}


/* ===== 现场影像框按源图 5280x3960（4:3）自适应 ===== */
.cp-defect-modal .cp-defect-main-img,
.cp-defect-modal.fullscreen .cp-defect-main-img {
  width: 100%;
  height: auto !important;
  min-height: 0 !important;
  flex: 0 0 auto !important;
  aspect-ratio: 5280 / 3960;
}
.cp-defect-modal .cp-defect-main-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* ===== 设备运行卡片 ===== */
.cp-device-body { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 7px; }
.cp-device-hero { display: flex; align-items: center; gap: 11px; flex: none; }
.cp-device-panel .cp-device-gauge { width: 84px; height: 84px; }
.cp-device-panel .cp-device-gauge .cp-gauge-core b { font-size: 25px; letter-spacing: -.03em; }
.cp-device-panel .cp-device-gauge .cp-gauge-core b::after { content: ''; }
.cp-device-panel .cp-device-gauge .cp-gauge-core em { font-size: 8px; margin-top: 3px; }
.cp-device-facts { flex: 1; min-width: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 5px 10px; }
.cp-device-facts > div { min-width: 0; }
.cp-device-facts span { display: block; color: rgba(244,239,228,.42); font-size: 7px; }
.cp-device-facts b { display: block; color: #f1eadb; font-family: var(--font-num); font-size: 18px; line-height: 1.15; font-weight: 400; white-space: nowrap; }
.cp-device-facts b small { margin-left: 2px; color: rgba(244,239,228,.4); font-family: var(--font-sans); font-size: 8px; }
.cp-device-facts b.warn { color: #e3c078; }
.cp-device-facts em { display: block; margin-top: 1px; color: rgba(244,239,228,.30); font-size: 6px; font-style: normal; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cp-device-list { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-evenly; gap: 2px; padding-top: 1px; }
.cp-device-row { display: flex; align-items: center; gap: 6px; min-height: 25px; border-bottom: 1px solid rgba(255,255,255,.065); }
.cp-device-row:last-child { border-bottom: 0; }
.cp-device-dot { width: 5px; height: 5px; flex: none; border-radius: 50%; background: #97c6b0; box-shadow: 0 0 6px rgba(151,198,176,.75); }
.cp-device-dot.offline { background: #c97b63; box-shadow: 0 0 6px rgba(201,123,99,.7); }
.cp-device-dot.warning { background: #e3c078; box-shadow: 0 0 6px rgba(227,192,120,.7); }
.cp-device-row b { width: 62px; flex: none; color: rgba(244,239,228,.86); font-size: 10px; font-weight: 400; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cp-device-model { width: 66px; flex: none; color: rgba(244,239,228,.38); font-size: 7px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cp-device-row em { flex: 1; min-width: 0; color: rgba(244,239,228,.55); font-size: 8px; font-style: normal; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cp-device-row i { width: 26px; flex: none; color: #97c6b0; font-size: 7px; font-style: normal; text-align: right; }
.cp-device-row i.offline { color: #c97b63; }
.cp-device-row i.warning { color: #e3c078; }
.cp-device-alarms { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: center; gap: 7px; }
.cp-device-alarm { display: flex; align-items: flex-start; gap: 7px; padding: 6px 7px; border-radius: 5px; background: rgba(255,255,255,.025); }
.cp-device-alarm .cp-device-dot { margin-top: 4px; }
.cp-device-alarm > div { flex: 1; min-width: 0; }
.cp-device-alarm b { display: block; color: rgba(244,239,228,.84); font-size: 9px; font-weight: 400; }
.cp-device-alarm span { display: block; margin-top: 2px; color: rgba(244,239,228,.38); font-size: 7px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cp-device-alarm em { color: rgba(244,239,228,.32); font-family: var(--font-num); font-size: 8px; font-style: normal; }
.cp-device-alarm-note { padding: 5px 7px; border-radius: 4px; color: rgba(244,239,228,.35); background: rgba(255,255,255,.02); font-size: 7px; line-height: 1.6; }
@media (max-height: 950px) {
  .cp-device-panel .cp-device-gauge { width: 74px; height: 74px; }
  .cp-device-panel .cp-device-gauge .cp-gauge-core b { font-size: 22px; }
  .cp-device-facts b { font-size: 16px; }
  .cp-device-row { min-height: 22px; }
}
</style>
