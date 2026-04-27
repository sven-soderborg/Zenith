import { useState } from 'react'
import { Link2, Loader2 } from 'lucide-react'
import { useMediaDownload } from '../../hooks/useMediaDownload'
import { usePlaces } from '../../hooks/usePlaces'
import Input from '../ui/Input'
import Button from '../ui/Button'

export default function DownloadForm({ placeId }) {
  const [url, setUrl] = useState('')
  const { loadPlaces } = usePlaces()

  function onComplete() {
    loadPlaces()  // refresh to pick up new media
    setUrl('')
  }

  const { startDownload, job, isDownloading, reset } = useMediaDownload(placeId, onComplete)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!url.trim()) return
    try {
      await startDownload(url.trim())
    } catch (err) {
      alert('Failed to start download: ' + err.message)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="flex-1">
          <Input
            placeholder="Paste Instagram, TikTok, or YouTube URL…"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={isDownloading}
          />
        </div>
        <Button type="submit" disabled={isDownloading || !url.trim()} size="md">
          <Link2 size={14} />
        </Button>
      </form>

      {job && (
        <div className="text-xs rounded-lg bg-gray-800 p-3">
          {job.status === 'queued' && (
            <span className="text-gray-400 flex items-center gap-1.5">
              <Loader2 size={12} className="animate-spin" /> Queued…
            </span>
          )}
          {job.status === 'downloading' && (
            <div className="flex flex-col gap-1.5">
              <span className="text-gray-300 flex items-center gap-1.5">
                <Loader2 size={12} className="animate-spin" />
                Downloading… {job.progress_pct.toFixed(0)}%
              </span>
              <div className="w-full bg-gray-700 rounded-full h-1.5">
                <div
                  className="bg-indigo-500 h-1.5 rounded-full transition-all"
                  style={{ width: `${job.progress_pct}%` }}
                />
              </div>
            </div>
          )}
          {job.status === 'completed' && (
            <span className="text-green-400">
              Downloaded: {job.title ?? 'media'}
            </span>
          )}
          {job.status === 'failed' && (
            <div className="flex items-center justify-between">
              <span className="text-red-400">Failed: {job.error}</span>
              <button onClick={reset} className="text-gray-500 hover:text-gray-300 text-xs">
                Dismiss
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
