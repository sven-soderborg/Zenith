import { useState } from 'react'
import { Link2, Loader2 } from 'lucide-react'
import { usePlaces } from '../../hooks/usePlaces'
import { api } from '../../api'
import Input from '../ui/Input'
import Button from '../ui/Button'

export default function SaveArticleForm({ placeId }) {
  const [url, setUrl] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const { loadPlaces } = usePlaces()

  async function handleSubmit(e) {
    e.preventDefault()
    if (!url.trim()) return
    setSaving(true)
    setError('')
    try {
      await api.webpages.save({ place_id: placeId, url: url.trim() })
      await loadPlaces()
      setUrl('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="flex-1">
          <Input
            placeholder="Paste article or blog URL…"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={saving}
          />
        </div>
        <Button type="submit" disabled={saving || !url.trim()} size="md">
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Link2 size={14} />}
        </Button>
      </form>
      {saving && (
        <p className="text-xs text-gray-400 flex items-center gap-1.5">
          <Loader2 size={11} className="animate-spin" />
          Fetching article… this may take a few seconds
        </p>
      )}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}
