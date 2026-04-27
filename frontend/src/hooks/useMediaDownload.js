import { useState, useRef, useCallback } from 'react'
import { api } from '../api'

const POLL_INTERVAL_MS = 2000

/**
 * Hook for managing a yt-dlp download job for a given place.
 *
 * Usage:
 *   const { startDownload, job, isDownloading } = useMediaDownload(placeId, onComplete)
 */
export function useMediaDownload(placeId, onComplete) {
  const [job, setJob] = useState(null)
  const pollRef = useRef(null)

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current)
      pollRef.current = null
    }
  }, [])

  const startDownload = useCallback(
    async (url) => {
      const newJob = await api.media.download({ place_id: placeId, url })
      setJob(newJob)

      pollRef.current = setInterval(async () => {
        try {
          const updated = await api.media.pollJob(newJob.job_id)
          setJob(updated)
          if (updated.status === 'completed' || updated.status === 'failed') {
            stopPolling()
            if (updated.status === 'completed') onComplete?.()
          }
        } catch {
          stopPolling()
        }
      }, POLL_INTERVAL_MS)
    },
    [placeId, onComplete, stopPolling],
  )

  const reset = useCallback(() => {
    stopPolling()
    setJob(null)
  }, [stopPolling])

  return {
    job,
    isDownloading: job?.status === 'downloading' || job?.status === 'queued',
    startDownload,
    reset,
  }
}
