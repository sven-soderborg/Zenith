import { useState, useRef } from 'react'
import { Search, X, Clock } from 'lucide-react'

const HISTORY_KEY = 'mapSearchHistory'
const MAX_HISTORY = 5

function loadHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) ?? [] } catch { return [] }
}

function saveToHistory(entry) {
  const history = loadHistory().filter(h => h.label !== entry.label)
  history.unshift(entry)
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, MAX_HISTORY)))
}

async function forwardGeocode(query) {
  const params = new URLSearchParams({ q: query, limit: 8, lang: 'en' })
  const res = await fetch(`https://photon.komoot.io/api/?${params}`, {
    headers: { 'User-Agent': 'Zenith/1.0' },
  })
  if (!res.ok) return []
  const data = await res.json()
  return data.features ?? []
}

export default function MapSearch({ onSelect }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [focused, setFocused] = useState(false)
  const [history, setHistory] = useState(loadHistory)
  const debounceRef = useRef(null)

  function handleChange(e) {
    const value = e.target.value
    setQuery(value)
    clearTimeout(debounceRef.current)
    if (!value.trim()) { setResults([]); return }
    debounceRef.current = setTimeout(async () => {
      setLoading(true)
      try {
        const data = await forwardGeocode(value)
        setResults(data)
      } finally {
        setLoading(false)
      }
    }, 400)
  }

  function handleSelect(result) {
    const [lon, lat] = result.geometry.coordinates
    const p = result.properties
    const name = p.name || p.street || p.city || ''
    const country = p.country || null
    const countryCode = (p.countrycode || p.country_code)?.toUpperCase() || null
    const { primary, secondary } = resultLabel(result)
    const entry = { label: primary, sublabel: secondary, lat, lng: lon, name, country, countryCode }
    saveToHistory(entry)
    setHistory(loadHistory())
    onSelect({ lat, lng: lon }, name, country, countryCode)
    setQuery('')
    setResults([])
  }

  function handleHistorySelect(entry) {
    onSelect({ lat: entry.lat, lng: entry.lng }, entry.name, entry.country, entry.countryCode)
    setQuery('')
    setFocused(false)
  }

  function resultLabel(result) {
    const p = result.properties
    const parts = [p.name, p.city || p.state, p.country].filter(Boolean)
    return { primary: parts[0] ?? 'Unknown', secondary: parts.slice(1).join(', ') }
  }

  function handleClear() {
    setQuery('')
    setResults([])
  }

  const showHistory = focused && !query.trim() && history.length > 0
  const showResults = results.length > 0 || loading

  return (
    <div
      className="absolute top-0 left-0 z-10 m-2 w-72"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="relative flex items-center bg-gray-900 border border-gray-700 rounded-lg shadow-lg">
        <Search size={15} className="absolute left-3 text-gray-400 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          placeholder="Search places…"
          className="w-full bg-transparent text-sm text-gray-100 placeholder-gray-500 py-2 pl-9 pr-8 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
        {query && (
          <button onClick={handleClear} className="absolute right-2 text-gray-500 hover:text-gray-300">
            <X size={14} />
          </button>
        )}
      </div>

      {showHistory && (
        <div className="mt-1 bg-gray-900 border border-gray-700 rounded-lg shadow-lg overflow-hidden">
          <p className="text-[11px] text-gray-500 px-3 pt-2 pb-1 uppercase tracking-wide">Recent</p>
          {history.map((entry, i) => (
            <button
              key={i}
              onClick={() => handleHistorySelect(entry)}
              className="w-full text-left px-3 py-2 text-sm hover:bg-gray-800 transition-colors border-b border-gray-800 last:border-0 flex items-start gap-2"
            >
              <Clock size={13} className="text-gray-500 mt-0.5 shrink-0" />
              <span>
                <span className="text-gray-100 block truncate">{entry.label}</span>
                {entry.sublabel && <span className="text-xs text-gray-500 block truncate">{entry.sublabel}</span>}
              </span>
            </button>
          ))}
        </div>
      )}

      {showResults && (
        <div className="mt-1 bg-gray-900 border border-gray-700 rounded-lg shadow-lg overflow-hidden">
          {loading && (
            <p className="text-xs text-gray-400 px-3 py-2">Searching…</p>
          )}
          {results.map((r, i) => {
            const { primary, secondary } = resultLabel(r)
            return (
              <button
                key={`${r.properties.osm_id}-${i}`}
                onClick={() => handleSelect(r)}
                className="w-full text-left px-3 py-2 text-sm hover:bg-gray-800 transition-colors border-b border-gray-800 last:border-0"
              >
                <span className="text-gray-100 block truncate">{primary}</span>
                {secondary && (
                  <span className="text-xs text-gray-500 block truncate">{secondary}</span>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
