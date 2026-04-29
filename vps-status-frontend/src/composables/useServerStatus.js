/**
 * Composable for fetching VPS status data with polling.
 * Handles race conditions via AbortController.
 * Falls back to local sample data on fetch failure.
 */
import { ref, onUnmounted } from 'vue'

export function useServerStatus(apiUrl, refreshInterval) {
  const servers = ref([])
  const isLoading = ref(true)
  const error = ref(null)
  let intervalId = null
  let abortController = null

  async function fetchStatus() {
    // Cancel any in-flight request to prevent race conditions
    if (abortController) {
      abortController.abort()
    }
    abortController = new AbortController()

    error.value = null

    try {
      if (!apiUrl.value) {
        throw new Error('API URL is not configured.')
      }

      const response = await fetch(apiUrl.value, {
        signal: abortController.signal
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      servers.value = data
    } catch (fetchError) {
      // Ignore abort errors (cancelled by newer request)
      if (fetchError.name === 'AbortError') return

      console.error('Error fetching VPS status:', fetchError)

      // Fallback: try loading local sample data
      try {
        const sampleResponse = await fetch('/sample_output')
        if (!sampleResponse.ok) {
          throw new Error(`HTTP error! status: ${sampleResponse.status}`)
        }
        const sampleData = await sampleResponse.json()
        servers.value = sampleData
        error.value = `Failed to fetch live data (${fetchError.message}). Displaying sample data.`
      } catch (sampleError) {
        console.error('Error fetching sample data:', sampleError)
        error.value = `Failed to fetch live data AND sample data.`
        servers.value = []
      }
    } finally {
      isLoading.value = false
    }
  }

  function startPolling() {
    stopPolling()
    fetchStatus()
    intervalId = setInterval(fetchStatus, refreshInterval.value)
  }

  function stopPolling() {
    if (intervalId) {
      clearInterval(intervalId)
      intervalId = null
    }
    if (abortController) {
      abortController.abort()
      abortController = null
    }
  }

  // Manual refresh for user-triggered reloads
  function refresh() {
    isLoading.value = true
    fetchStatus()
  }

  onUnmounted(() => {
    stopPolling()
  })

  return { servers, isLoading, error, startPolling, stopPolling, refresh }
}
