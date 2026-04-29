/**
 * Composable for loading runtime configuration from /config.json.
 * Caches the fetch promise so it only runs once.
 * Falls back to default values if fetch or parse fails.
 */
import { ref } from 'vue'

const defaultConfig = {
  apiUrl: '/api/vps-status',
  refreshInterval: 30000
}

let configPromise = null

function loadConfigOnce() {
  if (!configPromise) {
    configPromise = fetch('/config.json')
      .then(response => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        return response.json()
      })
      .then(runtimeConfig => {
        const final = { ...defaultConfig, ...runtimeConfig }
        console.log('Configuration loaded:', final)
        return final
      })
      .catch(error => {
        console.warn('Could not load /config.json, using defaults:', error.message)
        return defaultConfig
      })
  }
  return configPromise
}

export function useConfig() {
  const apiUrl = ref('')
  const refreshInterval = ref(30000)
  const configLoaded = ref(false)
  const error = ref(null)

  async function init() {
    try {
      const config = await loadConfigOnce()
      apiUrl.value = config.apiUrl
      refreshInterval.value = config.refreshInterval
      configLoaded.value = true
    } catch (e) {
      error.value = e.message
      // Fall back to defaults
      apiUrl.value = defaultConfig.apiUrl
      refreshInterval.value = defaultConfig.refreshInterval
      configLoaded.value = true
    }
  }

  return { apiUrl, refreshInterval, configLoaded, error, init }
}
