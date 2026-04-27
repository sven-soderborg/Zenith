import { useState, useEffect } from 'react'
import { usePlaces } from '../../hooks/usePlaces'
import { useApp } from '../../context/AppContext'
import { api } from '../../api'
import { getRegion } from '../../utils/continents'
import Button from '../ui/Button'
import Input, { Textarea } from '../ui/Input'
import { Plus, X } from 'lucide-react'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export default function PlaceForm({ defaultLatLng, defaultName, defaultCountry, defaultCountryCode, geocoding, existingPlace, onSave }) {
  const { createPlace, updatePlace, selectPlace } = usePlaces()
  const { dispatch } = useApp()
  const [name, setName] = useState(existingPlace?.name ?? '')

  // Apply geocoded name once it arrives, but don't overwrite if user already typed something
  useEffect(() => {
    if (defaultName) setName((prev) => prev === '' ? defaultName : prev)
  }, [defaultName])

  const [description, setDescription] = useState(existingPlace?.description ?? '')
  const [bestMonths, setBestMonths] = useState(existingPlace?.best_months ?? [])
  const [bestTimeNotes, setBestTimeNotes] = useState(existingPlace?.best_time_notes ?? '')

  function toggleMonth(m) {
    setBestMonths((prev) => prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m].sort((a, b) => a - b))
  }
  const [lat, setLat] = useState(
    existingPlace?.latitude ?? defaultLatLng?.lat?.toFixed(6) ?? '',
  )
  const [lng, setLng] = useState(
    existingPlace?.longitude ?? defaultLatLng?.lng?.toFixed(6) ?? '',
  )
  const [downloadUrls, setDownloadUrls] = useState([''])
  const [articleUrls, setArticleUrls] = useState([''])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function addUrl() { setDownloadUrls((prev) => [...prev, '']) }
  function updateUrl(i, value) { setDownloadUrls((prev) => prev.map((u, idx) => idx === i ? value : u)) }
  function removeUrl(i) { setDownloadUrls((prev) => prev.filter((_, idx) => idx !== i)) }

  function addArticleUrl() { setArticleUrls((prev) => [...prev, '']) }
  function updateArticleUrl(i, value) { setArticleUrls((prev) => prev.map((u, idx) => idx === i ? value : u)) }
  function removeArticleUrl(i) { setArticleUrls((prev) => prev.filter((_, idx) => idx !== i)) }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) return setError('Name is required.')
    setSaving(true)
    setError('')
    try {
      const data = {
        name: name.trim(),
        description: description.trim() || null,
        latitude: parseFloat(lat),
        longitude: parseFloat(lng),
        country: existingPlace ? undefined : (defaultCountry ?? null),
        country_code: existingPlace ? undefined : (defaultCountryCode ?? null),
        best_months: bestMonths.length ? bestMonths : null,
        best_time_notes: bestTimeNotes.trim() || null,
      }

      if (existingPlace) {
        await updatePlace(existingPlace.id, data)
      } else {
        const place = await createPlace(data)
        // Fire downloads, track each job in context so the sidebar can show progress
        const urls = downloadUrls.map((u) => u.trim()).filter(Boolean)
        for (const url of urls) {
          try {
            const job = await api.media.download({ place_id: place.id, url })
            dispatch({ type: 'ADD_PENDING_JOB', payload: { ...job, place_id: place.id } })
          } catch {
            // ignore individual failures — the sidebar won't have a job entry for this URL
          }
        }
        // Fire article saves in background — sidebar will show them as they complete
        const aUrls = articleUrls.map((u) => u.trim()).filter(Boolean)
        aUrls.forEach((url) => {
          api.webpages.save({ place_id: place.id, url }).catch(() => {})
        })
        selectPlace(place.id)
      }
      onSave?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input
        label="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={geocoding ? 'Looking up location…' : 'Volcán de Fuego, Guatemala'}
        autoFocus
      />
      {!existingPlace && (defaultCountry || getRegion(defaultCountryCode)) && (
        <p className="text-xs text-gray-400 -mt-2">
          {[defaultCountry, getRegion(defaultCountryCode)].filter(Boolean).join(' · ')}
        </p>
      )}
      <Textarea
        label="Notes"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Details, tips, links…"
        rows={3}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Latitude"
          type="number"
          step="any"
          value={lat}
          onChange={(e) => setLat(e.target.value)}
          placeholder="14.4736"
        />
        <Input
          label="Longitude"
          type="number"
          step="any"
          value={lng}
          onChange={(e) => setLng(e.target.value)}
          placeholder="-90.8828"
        />
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-gray-400">Best time to visit</span>
        <div className="grid grid-cols-6 gap-1">
          {MONTHS.map((label, i) => {
            const m = i + 1
            const active = bestMonths.includes(m)
            return (
              <button
                key={m}
                type="button"
                onClick={() => toggleMonth(m)}
                className={`py-1 rounded text-xs font-medium transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                {label}
              </button>
            )
          })}
        </div>
        <input
          type="text"
          value={bestTimeNotes}
          onChange={(e) => setBestTimeNotes(e.target.value)}
          placeholder="e.g. Avoid monsoon season in Aug–Sep"
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      </div>

      {!existingPlace && (
        <>
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-400">Download media (optional)</span>
            <button
              type="button"
              onClick={addUrl}
              className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              <Plus size={13} /> Add URL
            </button>
          </div>
          {downloadUrls.map((url, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                type="url"
                value={url}
                onChange={(e) => updateUrl(i, e.target.value)}
                placeholder="https://www.instagram.com/reels/…"
                className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              {downloadUrls.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeUrl(i)}
                  className="text-gray-500 hover:text-red-400 transition-colors"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          ))}
          <p className="text-xs text-gray-600">Instagram, YouTube, TikTok, and more. Downloads run in the background — check the place details to track progress.</p>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-400">Save articles offline (optional)</span>
            <button
              type="button"
              onClick={addArticleUrl}
              className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              <Plus size={13} /> Add URL
            </button>
          </div>
          {articleUrls.map((url, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                type="url"
                value={url}
                onChange={(e) => updateArticleUrl(i, e.target.value)}
                placeholder="https://blog.example.com/article…"
                className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              {articleUrls.length > 1 && (
                <button type="button" onClick={() => removeArticleUrl(i)} className="text-gray-500 hover:text-red-400 transition-colors">
                  <X size={15} />
                </button>
              )}
            </div>
          ))}
          <p className="text-xs text-gray-600">Blog posts, articles, trail reports. Saved as readable HTML for offline viewing.</p>
        </div>
        </>
      )}

      {error && <p className="text-xs text-red-400">{error}</p>}
      <div className="flex justify-end gap-2 pt-1">
        <Button type="submit" disabled={saving || geocoding}>
          {geocoding ? 'Looking up location…' : saving ? 'Saving…' : existingPlace ? 'Save changes' : 'Add place'}
        </Button>
      </div>
    </form>
  )
}
