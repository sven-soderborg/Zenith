import { useState, useEffect, useCallback } from 'react'
import { X, ChevronLeft, ChevronRight, MapPin, CheckCircle, Circle, Check } from 'lucide-react'
import { usePlaces } from '../../hooks/usePlaces'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function MonthPicker({ value, onChange }) {
  function toggle(m) {
    onChange(value.includes(m) ? value.filter((x) => x !== m) : [...value, m].sort((a, b) => a - b))
  }
  return (
    <div className="grid grid-cols-6 gap-1.5">
      {MONTHS.map((label, i) => {
        const m = i + 1
        const active = value.includes(m)
        return (
          <button
            key={m}
            type="button"
            onClick={() => toggle(m)}
            className={`py-1.5 rounded-lg text-sm font-medium transition-colors ${
              active ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}

export default function PlaceCarousel({ places, initialUnfilledOnly = true, onClose }) {
  const { updatePlace } = usePlaces()

  const [unfilledOnly, setUnfilledOnly] = useState(initialUnfilledOnly)
  const [saved, setSaved] = useState(false)

  const queue = unfilledOnly
    ? places.filter((p) => !p.best_months?.length && !p.best_time_notes)
    : places

  const [index, setIndex] = useState(0)
  const place = queue[Math.min(index, queue.length - 1)]

  const [months, setMonths] = useState([])
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (!place) return
    setMonths(place.best_months ?? [])
    setNotes(place.best_time_notes ?? '')
    setSaved(false)
  }, [place?.id])

  const handleSave = useCallback(async () => {
    if (!place) return
    await updatePlace(place.id, {
      best_months: months.length ? months : null,
      best_time_notes: notes.trim() || null,
    })
    setSaved(true)
  }, [place, months, notes, updatePlace])

  useEffect(() => {
    function onKey(e) {
      if (e.target.closest('input, textarea, select, [contenteditable]')) return
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); goNext() }
      if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   { e.preventDefault(); goPrev() }
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, queue.length, onClose])

  function goNext() { setIndex((i) => Math.min(i + 1, queue.length - 1)) }
  function goPrev() { setIndex((i) => Math.max(i - 1, 0)) }

  if (!queue.length) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
        <div className="bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl p-10 flex flex-col items-center gap-4 max-w-sm mx-4">
          <div className="w-14 h-14 rounded-2xl bg-green-600/20 border border-green-500/30 flex items-center justify-center">
            <Check size={26} className="text-green-400" />
          </div>
          <p className="text-gray-100 font-semibold text-center">All places filled in!</p>
          <p className="text-sm text-gray-400 text-center">Every place already has a best time to visit.</p>
          <button onClick={onClose} className="mt-2 px-5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white transition-colors">
            Done
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div
        className="relative bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-lg mx-4 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-gray-800">
          <div>
            <h2 className="font-semibold text-gray-100">Best time to visit</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {index + 1} / {queue.length}
              {unfilledOnly && <span className="ml-1">· unfilled</span>}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 text-xs text-gray-400 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={unfilledOnly}
                onChange={(e) => { setUnfilledOnly(e.target.checked); setIndex(0) }}
                className="accent-indigo-500"
              />
              Unfilled only
            </label>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-200 transition-colors">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Place info */}
        <div className="px-6 pt-4 pb-2">
          <h3 className="font-semibold text-gray-100 text-lg truncate">{place.name}</h3>
          {place.country && (
            <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
              <MapPin size={11} /> {place.country}
            </p>
          )}
          <span className={`inline-flex items-center gap-1 text-xs mt-1.5 ${place.visited ? 'text-green-400' : 'text-gray-500'}`}>
            {place.visited ? <CheckCircle size={11} /> : <Circle size={11} />}
            {place.visited ? 'Visited' : 'Wishlist'}
          </span>
          {place.description && (
            <p className="text-sm text-gray-400 mt-2 line-clamp-2">{place.description}</p>
          )}
        </div>

        {/* Editor */}
        <div className="px-6 py-4 flex flex-col gap-3 border-t border-gray-800">
          <MonthPicker value={months} onChange={setMonths} />
          <input
            type="text"
            value={notes}
            onChange={(e) => { setNotes(e.target.value); setSaved(false) }}
            placeholder="e.g. Avoid monsoon season in Aug–Sep"
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <button
            onClick={handleSave}
            className={`self-start px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              saved ? 'bg-green-700 text-green-100' : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
          >
            {saved ? 'Saved ✓' : 'Save'}
          </button>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-800">
          <button
            onClick={goPrev}
            disabled={index === 0}
            className="flex items-center gap-1 text-sm text-gray-400 hover:text-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft size={16} /> Previous
          </button>
          <span className="text-xs text-gray-600">← → to navigate</span>
          {index < queue.length - 1 ? (
            <button
              onClick={goNext}
              className="flex items-center gap-1 text-sm text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
            >
              Next <ChevronRight size={16} />
            </button>
          ) : (
            <button
              onClick={onClose}
              className="flex items-center gap-1 text-sm text-green-400 hover:text-green-300 font-medium transition-colors"
            >
              Done <Check size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
