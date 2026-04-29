/**
 * Utility formatting functions for VPS metrics display.
 */

// Format Bytes (e.g., 1024 -> "1 KB")
export function formatBytes(bytes, decimals = 2) {
  if (!+bytes) return '0 Bytes'
  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`
}

// Format Network Speed (Bps -> Mbps/Kbps, uses base 1000)
export function formatSpeed(bps, decimals = 2) {
  if (!+bps) return '0 Bps'
  const k = 1000
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ['Bps', 'Kbps', 'Mbps', 'Gbps', 'Tbps']
  const i = Math.floor(Math.log(bps) / Math.log(k))
  if (i === 0) return `${bps} ${sizes[i]}`
  return `${parseFloat((bps / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`
}

// Format Uptime (seconds -> "1 day, 3 hours, 15 minutes")
export function formatUptime(seconds) {
  if (!+seconds) return 'N/A'
  const secs = Number(seconds)
  const d = Math.floor(secs / (3600 * 24))
  const h = Math.floor((secs % (3600 * 24)) / 3600)
  const m = Math.floor((secs % 3600) / 60)

  const parts = []
  if (d > 0) parts.push(d + (d === 1 ? ' day' : ' days'))
  if (h > 0) parts.push(h + (h === 1 ? ' hour' : ' hours'))
  if (m > 0) parts.push(m + (m === 1 ? ' minute' : ' minutes'))

  return parts.length === 0 ? 'Less than a minute' : parts.join(', ')
}

// Get progress bar color class based on percentage
export function getProgressBarClass(percent) {
  const p = parseFloat(percent)
  if (isNaN(p)) return 'bg-gray-400'
  if (p > 90) return 'bg-red-600'
  if (p > 75) return 'bg-yellow-500'
  return 'bg-blue-600'
}
