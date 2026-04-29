<script setup>
import { computed, onMounted } from 'vue'
import VpsCard from './components/VpsCard.vue'
import SkeletonCard from './components/SkeletonCard.vue'
import { useConfig } from './composables/useConfig.js'
import { useServerStatus } from './composables/useServerStatus.js'

// --- Config ---
const { apiUrl, refreshInterval, configLoaded, init: initConfig } = useConfig()

// --- Server Data ---
const { servers, isLoading, error, startPolling, refresh } = useServerStatus(apiUrl, refreshInterval)

onMounted(async () => {
  await initConfig()
  if (configLoaded.value) {
    startPolling()
  }
})

// --- Display State ---
// Single computed that drives the entire template
const displayState = computed(() => {
  if (isLoading.value) return 'loading'
  if (error.value && servers.value.length > 0) return 'data_with_error'
  if (error.value) return 'error'
  if (servers.value.length > 0) return 'data'
  return 'empty'
})

// --- Derived Counts ---
const totalServers = computed(() => servers.value.length)
const onlineServers = computed(() => servers.value.filter(s => s.isOnline).length)
const offlineServers = computed(() => totalServers.value - onlineServers.value)

// --- Computed props for status cards ---
const statusCards = computed(() => [
  { label: 'Total', value: totalServers.value, color: 'blue' },
  { label: 'Online', value: onlineServers.value, color: 'green' },
  { label: 'Offline', value: offlineServers.value, color: 'red' }
])
</script>

<template>
  <div class="min-h-screen flex flex-col bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
    <!-- Main Content -->
    <main class="flex-grow p-4 sm:p-6">
      <!-- Header Row -->
      <div class="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h1 class="text-2xl sm:text-3xl font-bold">阿坤精神状态</h1>

        <!-- Status Cards -->
        <div class="flex flex-wrap justify-center sm:justify-end gap-2 sm:gap-4">
          <div
            v-for="card in statusCards"
            :key="card.label"
            :class="[
              'rounded-lg px-3 py-1.5 text-center min-w-[80px] border',
              card.color === 'blue' && 'bg-blue-100 dark:bg-blue-900 border-blue-300 dark:border-blue-700',
              card.color === 'green' && 'bg-green-100 dark:bg-green-900 border-green-300 dark:border-green-700',
              card.color === 'red' && 'bg-red-100 dark:bg-red-900 border-red-300 dark:border-red-700'
            ]"
          >
            <div :class="[
              'text-xs font-medium',
              card.color === 'blue' && 'text-blue-600 dark:text-blue-300',
              card.color === 'green' && 'text-green-600 dark:text-green-300',
              card.color === 'red' && 'text-red-600 dark:text-red-300'
            ]">{{ card.label }}</div>
            <div :class="[
              'text-lg font-bold',
              card.color === 'blue' && 'text-blue-800 dark:text-blue-100',
              card.color === 'green' && 'text-green-800 dark:text-green-100',
              card.color === 'red' && 'text-red-800 dark:text-red-100'
            ]">{{ card.value }}</div>
          </div>
        </div>
      </div>

      <!-- Loading State: Skeleton Grid -->
      <div v-if="displayState === 'loading'" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <SkeletonCard v-for="i in 4" :key="i" />
      </div>

      <!-- Error State (no data at all) -->
      <div v-else-if="displayState === 'error'" class="text-center py-12">
        <div class="bg-yellow-100 dark:bg-yellow-900 border border-yellow-400 dark:border-yellow-600 rounded-lg p-4 max-w-lg mx-auto">
          <p class="text-yellow-700 dark:text-yellow-200 font-medium">Unable to load server data</p>
          <p class="text-yellow-600 dark:text-yellow-300 text-sm mt-1">{{ error }}</p>
          <button
            @click="refresh"
            class="mt-3 px-4 py-1.5 bg-yellow-200 dark:bg-yellow-800 text-yellow-800 dark:text-yellow-200 rounded-md hover:bg-yellow-300 dark:hover:bg-yellow-700 transition-colors text-sm font-medium"
          >
            Retry
          </button>
        </div>
      </div>

      <!-- Data with Error Banner (fallback data) -->
      <template v-else-if="displayState === 'data_with_error'">
        <div class="bg-yellow-100 dark:bg-yellow-900 border border-yellow-400 dark:border-yellow-600 rounded-lg p-3 mb-4 text-sm text-yellow-700 dark:text-yellow-200">
          <strong>Notice:</strong> {{ error }}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <VpsCard v-for="server in servers" :key="server.ip ?? server.name ?? Math.random()" :vps="server" />
        </div>
      </template>

      <!-- Data (clean) -->
      <div v-else-if="displayState === 'data'" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <VpsCard v-for="server in servers" :key="server.ip ?? server.name ?? Math.random()" :vps="server" />
      </div>

      <!-- Empty State -->
      <div v-else class="text-center text-gray-500 dark:text-gray-400 py-12">
        <p class="text-lg">No server data found.</p>
        <p class="text-sm mt-1">Check backend configuration or API response.</p>
      </div>
    </main>

    <!-- Footer -->
    <footer class="p-4 text-center text-gray-500 dark:text-gray-400 text-sm">
      &copy; 2025 meowoo.net |
      <a href="https://blog.meowoo.net" target="_blank" rel="noopener noreferrer" class="hover:underline">My Blog</a>
    </footer>
  </div>
</template>
