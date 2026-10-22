<template>
  <div class="hc-page hc-fade-in">
    <el-result
      v-if="!canManage"
      icon="warning"
      title="无权限访问"
      sub-title="「用户与权限」仅超级管理员可访问，请联系系统管理员。"
    >
      <template #extra>
        <el-button type="primary" @click="goDashboard">返回大屏</el-button>
      </template>
    </el-result>
    <template v-else>
    <div class="hc-page-head">
      <div>
        <div class="hc-title">用户与权限</div>
        <div class="hc-sub">8 类角色 · RBAC + 数据范围 · 账号启停与操作留痕</div>
      </div>
      <div class="hc-spacer"></div>
      <el-button text :loading="loading" @click="loadUsers">
        <el-icon><Refresh /></el-icon>
        <span>刷新</span>
      </el-button>
    </div>

    <div class="user-stats">
      <div class="el-card user-stat">
        <div class="us-label">用户总数</div>
        <div class="us-value hc-cyan">{{ users.length }}<small>人</small></div>
      </div>
      <div class="el-card user-stat">
        <div class="us-label">启用账号</div>
        <div class="us-value hc-green">{{ enabledCount }}<small>人</small></div>
      </div>
      <div class="el-card user-stat">
        <div class="us-label">停用账号</div>
        <div class="us-value hc-orange">{{ users.length - enabledCount }}<small>人</small></div>
      </div>
      <div class="el-card user-stat">
        <div class="us-label">角色数量</div>
        <div class="us-value hc-cyan">{{ roleOptions.length }}<small>类</small></div>
      </div>
    </div>

    <el-card shadow="never">
      <div class="filter-row">
        <label class="filter-label">关键词</label>
        <el-input
          v-model="filters.keyword"
          placeholder="搜索姓名 / 账号 / 部门"
          clearable
          style="width: 240px"
          :prefix-icon="Search"
          @keyup.enter="applyFilter"
        />
        <label class="filter-label">角色</label>
        <el-select v-model="filters.role" placeholder="全部角色" clearable style="width: 190px" @change="applyFilter">
          <el-option v-for="item in roleOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <label class="filter-label">状态</label>
        <el-select v-model="filters.status" placeholder="全部状态" clearable style="width: 140px" @change="applyFilter">
          <el-option label="启用" :value="1" />
          <el-option label="停用" :value="0" />
        </el-select>
        <el-button type="primary" @click="applyFilter">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
        <div class="hc-spacer"></div>
        <span class="hc-muted">数据范围：ALL / UNIT / DEPT / SELF / PROJECT</span>
      </div>
    </el-card>

    <el-card shadow="never">
      <el-table v-loading="loading" :data="filteredUsers">
        <el-table-column label="姓名" width="150">
          <template #default="{ row }">
            <div class="user-cell">
              <div class="user-avatar">{{ row.name ? row.name.slice(0, 1) : '—' }}</div>
              <div>
                <div class="user-name">{{ row.name }}</div>
                <div class="user-account">{{ row.username }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="dept" label="部门" width="140" />
        <el-table-column label="角色" min-width="200">
          <template #default="{ row }">
            <el-tag size="small" :type="roleTag(row.role)" effect="plain">{{ row.roleName }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === 1 ? 'success' : 'info'" effect="dark">
              {{ row.status === 1 ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastLogin" label="最后登录" width="180" />
        <el-table-column label="操作" width="130" fixed="right">
          <template #default="{ row }">
            <el-button
              text
              :type="row.status === 1 ? 'danger' : 'success'"
              size="small"
              :loading="togglingId === row.id"
              @click="toggleStatus(row)"
            >
              {{ row.status === 1 ? '停用账号' : '启用账号' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh, Search } from '@element-plus/icons-vue'
import { fetchUsers, updateUserStatus } from '@/api'
import { useUserStore } from '@/stores/user'
import { can, PERMISSIONS } from '@/utils/permission'

const router = useRouter()
const userStore = useUserStore()
const canManage = computed(() => can(userStore.user, PERMISSIONS.USER_MANAGE))
const loading = ref(false)
const users = ref([])
const togglingId = ref(null)
const filters = reactive({ keyword: '', role: '', status: '' })

function goDashboard() {
  router.replace('/dashboard')
}

const ROLE_TAG = {
  admin: 'danger',
  unit: 'warning',
  manager: 'success',
  inspector: 'primary',
  duty: 'info',
  leader: 'warning',
  expert: 'info',
  algo: 'primary'
}

const roleOptions = computed(() => {
  const map = new Map()
  users.value.forEach((user) => {
    if (!map.has(user.role)) map.set(user.role, user.roleName)
  })
  return Array.from(map.entries()).map(([value, label]) => ({ value, label }))
})

const enabledCount = computed(() => users.value.filter((user) => user.status === 1).length)

const filteredUsers = computed(() =>
  users.value.filter((user) => {
    if (filters.role && user.role !== filters.role) return false
    if (filters.status !== '' && filters.status !== null && user.status !== filters.status) return false
    if (filters.keyword) {
      const keyword = filters.keyword.toLowerCase()
      const text = (user.name + user.username + user.dept).toLowerCase()
      if (text.indexOf(keyword) < 0) return false
    }
    return true
  })
)

function roleTag(role) {
  return ROLE_TAG[role] || 'info'
}

async function loadUsers() {
  loading.value = true
  try {
    const data = await fetchUsers()
    users.value = Array.isArray(data) ? data : data.list || []
  } catch (error) {
    ElMessage.error(error.message || '用户列表加载失败')
  } finally {
    loading.value = false
  }
}

function applyFilter() {
  // computed 即时过滤
}
function handleReset() {
  filters.keyword = ''
  filters.role = ''
  filters.status = ''
}

async function toggleStatus(row) {
  const nextStatus = row.status === 1 ? 0 : 1
  const actionText = nextStatus === 1 ? '启用' : '停用'
  try {
    await ElMessageBox.confirm(
      '确认' + actionText + '账号「' + row.name + '（' + row.username + '）」？' +
        (nextStatus === 1 ? '启用后可正常登录。' : '停用后立即无法登录，已有会话失效。'),
      actionText + '账号',
      { confirmButtonText: '确认' + actionText, cancelButtonText: '取消', type: 'warning' }
    )
  } catch (e) {
    return
  }
  togglingId.value = row.id
  try {
    const updated = await updateUserStatus(row.id, nextStatus)
    const index = users.value.findIndex((user) => user.id === row.id)
    if (index >= 0) {
      users.value[index] = Object.assign({}, users.value[index], updated, { status: nextStatus })
    }
    ElMessage.success('已' + actionText + '账号：' + row.username)
  } catch (error) {
    ElMessage.error(error.message || '账号状态更新失败')
  } finally {
    togglingId.value = null
  }
}

onMounted(() => {
  // 页面兜底：非超管不请求用户数据（路由守卫与菜单隐藏之外的第二道防线）
  if (canManage.value) {
    loadUsers()
  }
})
</script>

<style scoped>
.user-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}
.user-stat {
  padding: 14px 16px;
}
.us-label {
  font-size: 11.5px;
  color: #9a9a8e;
}
.us-value {
  margin-top: 6px;
  font-size: 26px;
  font-weight: 600;
  line-height: 1.15;
  font-variant-numeric: tabular-nums;
}
.us-value small {
  margin-left: 3px;
  font-size: 11px;
  font-weight: 400;
  color: #9a9a8e;
}
.filter-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.user-cell {
  display: flex;
  align-items: center;
  gap: 9px;
}
.user-avatar {
  width: 28px;
  height: 28px;
  flex: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 600;
  color: #d7fbff;
  border: 1px solid rgba(200, 169, 126, 0.3);
  background: linear-gradient(135deg, rgba(200, 169, 126, 0.26), rgba(14, 116, 144, 0.4));
}
.user-name {
  font-size: 12.5px;
  color: #eaf9ff;
}
.user-account {
  font-size: 10px;
  color: #6f7168;
}
</style>
