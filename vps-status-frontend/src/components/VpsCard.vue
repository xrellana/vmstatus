<script setup>
import { computed } from 'vue'
import { formatBytes, formatSpeed, formatUptime, getProgressBarClass } from '../utils/format.js'

const props = defineProps({
  vps: {
    type: Object,
    required: true
  }
})

// --- Helpers ---

const isMetricsAvailable = computed(() => {
  return props.vps.isOnline && props.vps.metrics && !props.vps.metrics.error && !props.vps.metrics.info
})

const cpuUsage = computed(() =>
  isMetricsAvailable.value ? props.vps.metrics.cpu?.usagePercent?.toFixed(1) ?? 'N/A' : 'N/A'
)

const cpuCores = computed(() =>
  isMetricsAvailable.value ? props.vps.metrics.cpu?.count ?? 'N/A' : 'N/A'
)

const ramUsagePercent = computed(() =>
  isMetricsAvailable.value ? props.vps.metrics.memory?.usagePercent?.toFixed(1) ?? 'N/A' : 'N/A'
)
const ramUsed = computed(() =>
  isMetricsAvailable.value ? formatBytes(props.vps.metrics.memory?.usedBytes) : 'N/A'
)
const ramTotal = computed(() =>
  isMetricsAvailable.value ? formatBytes(props.vps.metrics.memory?.totalBytes) : 'N/A'
)

const swapUsagePercent = computed(() =>
  isMetricsAvailable.value ? props.vps.metrics.swap?.usagePercent?.toFixed(1) ?? 'N/A' : 'N/A'
)
const swapUsed = computed(() =>
  isMetricsAvailable.value ? formatBytes(props.vps.metrics.swap?.usedBytes) : 'N/A'
)
const swapTotal = computed(() =>
  isMetricsAvailable.value ? formatBytes(props.vps.metrics.swap?.totalBytes) : 'N/A'
)

const diskUsagePercent = computed(() =>
  isMetricsAvailable.value ? props.vps.metrics.disk?.usagePercent?.toFixed(1) ?? 'N/A' : 'N/A'
)
const diskUsed = computed(() =>
  isMetricsAvailable.value ? formatBytes(props.vps.metrics.disk?.usedBytes) : 'N/A'
)
const diskTotal = computed(() =>
  isMetricsAvailable.value ? formatBytes(props.vps.metrics.disk?.totalBytes) : 'N/A'
)

const networkRx = computed(() =>
  isMetricsAvailable.value ? formatSpeed(props.vps.metrics.network?.rxSpeedBps ?? 0) : 'N/A'
)
const networkTx = computed(() =>
  isMetricsAvailable.value ? formatSpeed(props.vps.metrics.network?.txSpeedBps ?? 0) : 'N/A'
)

const uptime = computed(() =>
  isMetricsAvailable.value ? formatUptime(props.vps.metrics.system?.uptimeSeconds) : 'N/A'
)

const lastCheckTime = computed(() => {
  try {
    return props.vps.lastCheck ? new Date(props.vps.lastCheck).toLocaleString() : 'N/A'
  } catch {
    return 'Invalid Date'
  }
})

const locationDisplay = computed(() => {
  const loc = props.vps.location
  if (!loc) return 'Unknown'
  const flag = loc.flag || ''
  const country = loc.country && loc.country !== 'N/A' ? loc.country : ''
  return `${flag} ${country}`.trim() || 'Unknown'
})

const isOnline = computed(() => props.vps.isOnline)

const statusLabel = computed(() => isOnline.value ? 'Online' : 'Offline')

// --- Progress Bar Helper ---
function progressBarStyle(percent) {
  return { width: (percent === 'N/A' ? 0 : percent) + '%' }
}
</script>

<template>
  <article
    class="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 border border-gray-200 dark:border-gray-700 flex flex-col justify-between min-h-[250px] hover:shadow-lg transition-shadow duration-200"
  >
    <!-- Header -->
    <div class="flex justify-between items-start mb-3">
      <div class="flex-1 mr-2 min-w-0">
        <h3 class="text-lg font-semibold text-gray-800 dark:text-gray-100 truncate" :title="vps.name">{{ vps.name }}</h3>
      </div>
      <div class="flex items-center space-x-2">
        <span class="text-lg" :title="vps.location?.country">{{ locationDisplay }}</span>
        <span
          class="w-3 h-3 rounded-full"
          :class="isOnline ? 'bg-green-500' : 'bg-red-500'"
          :aria-label="statusLabel"
          role="status"
        ></span>
      </div>
    </div>

    <!-- Metrics -->
    <div v-if="isMetricsAvailable" class="space-y-2 text-sm text-gray-700 dark:text-gray-300 flex-grow">
      <!-- CPU -->
      <div>
        <span class="font-medium">CPU ({{ cpuCores }} {{ cpuCores === 1 ? 'Core' : 'Cores' }}):</span> {{ cpuUsage }}%
        <div class="w-full bg-gray-200 rounded-full h-1.5 dark:bg-gray-700 mt-1" role="progressbar" :aria-valuenow="cpuUsage" aria-valuemin="0" aria-valuemax="100" :aria-label="`CPU usage ${cpuUsage}%`">
          <div class="h-1.5 rounded-full transition-all duration-500" :class="getProgressBarClass(cpuUsage)" :style="progressBarStyle(cpuUsage)"></div>
        </div>
      </div>

      <!-- RAM -->
      <div>
        <span class="font-medium">RAM:</span> {{ ramUsagePercent }}% ({{ ramUsed }} / {{ ramTotal }})
        <div class="w-full bg-gray-200 rounded-full h-1.5 dark:bg-gray-700 mt-1" role="progressbar" :aria-valuenow="ramUsagePercent" aria-valuemin="0" aria-valuemax="100" :aria-label="`RAM usage ${ramUsagePercent}%`">
          <div class="h-1.5 rounded-full transition-all duration-500" :class="getProgressBarClass(ramUsagePercent)" :style="progressBarStyle(ramUsagePercent)"></div>
        </div>
      </div>

      <!-- Swap -->
      <div v-if="swapTotal !== '0 Bytes' && swapUsagePercent !== 'N/A'">
        <span class="font-medium">Swap:</span> {{ swapUsagePercent }}% ({{ swapUsed }} / {{ swapTotal }})
        <div class="w-full bg-gray-200 rounded-full h-1.5 dark:bg-gray-700 mt-1" role="progressbar" :aria-valuenow="swapUsagePercent" aria-valuemin="0" aria-valuemax="100" :aria-label="`Swap usage ${swapUsagePercent}%`">
          <div class="h-1.5 rounded-full transition-all duration-500" :class="getProgressBarClass(swapUsagePercent)" :style="progressBarStyle(swapUsagePercent)"></div>
        </div>
      </div>

      <!-- Disk -->
      <div>
        <span class="font-medium">Disk:</span> {{ diskUsagePercent }}% ({{ diskUsed }} / {{ diskTotal }})
        <div class="w-full bg-gray-200 rounded-full h-1.5 dark:bg-gray-700 mt-1" role="progressbar" :aria-valuenow="diskUsagePercent" aria-valuemin="0" aria-valuemax="100" :aria-label="`Disk usage ${diskUsagePercent}%`">
          <div class="h-1.5 rounded-full transition-all duration-500" :class="getProgressBarClass(diskUsagePercent)" :style="progressBarStyle(diskUsagePercent)"></div>
        </div>
      </div>

      <!-- Network -->
      <div class="flex justify-between">
        <span><span class="font-medium">Net Rx:</span> {{ networkRx }}</span>
        <span><span class="font-medium">Tx:</span> {{ networkTx }}</span>
      </div>

      <!-- Uptime -->
      <div>
        <span class="font-medium">Uptime:</span> {{ uptime }}
      </div>
    </div>

    <!-- Offline / Error State -->
    <div v-else class="flex-grow flex items-center justify-center text-center text-gray-500 dark:text-gray-400">
      <div v-if="!isOnline">Server is Offline</div>
      <div v-else-if="vps.metrics?.error">Agent Error: {{ vps.metrics.error }}</div>
      <div v-else-if="vps.metrics?.info">{{ vps.metrics.info }}</div>
      <div v-else>Metrics unavailable</div>
    </div>

    <!-- Footer -->
    <div class="mt-3 pt-2 border-t border-gray-200 dark:border-gray-700 text-xs text-gray-400 dark:text-gray-500 text-right">
      Last Check: {{ lastCheckTime }}
    </div>
  </article>
</template>
