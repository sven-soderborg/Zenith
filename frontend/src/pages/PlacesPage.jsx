import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X, CheckCircle, Circle, MapPin, Image, CalendarDays } from 'lucide-react'
import { usePlaces } from '../hooks/usePlaces'
import { useTrips } from '../hooks/useTrips'
import { useApp } from '../context/AppContext'
import { getRegion } from '../utils/continents'
import Tag from '../components/ui/Tag'
import PlaceCarousel from '../components/places/PlaceCarousel'

const MONTH_OPTIONS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
].map((label, i) => ({ value: String(i + 1), label }))

function FilterSelect({ label, value, onChange, options, placeholder }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-gray-500">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-gray-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
      >
        <option value="">{placeholder}</option>
        {options.map((o) => {
          const val = typeof o === 'object' ? o.value : o
          const lbl = typeof o === 'object' ? o.label : o
          return <option key={val} value={val}>{lbl}</option>
        })}
      </select>
    </div>
  )
}

function PlaceCard({ place, onSelect }) {
  const region = getRegion(place.country_code)

  return (
    <button
      onClick={() => onSelect(place)}
      className="w-full text-left bg-gray-900 border border-gray-800 rounded-xl p-4 hover:border-indigo-600 transition-colors flex flex-col gap-2"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-100 truncate">{place.name}</h3>
          {place.country && (
            <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
              <MapPin size={10} />
              {[place.country, region].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>
        <span className={`shrink-0 flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border ${
          place.visited
            ? 'border-green-700 text-green-400 bg-green-900/20'
            : 'border-gray-700 text-gray-500'
        }`}>
          {place.visited ? <CheckCircle size={10} /> : <Circle size={10} />}
          {place.visited ? 'Visited' : 'Wishlist'}
        </span>
      </div>

      {place.description && (
        <p className="text-sm text-gray-400 line-clamp-2">{place.description}</p>
      )}

      <div className="flex items-center justify-between gap-2 mt-1">
        <div className="flex flex-wrap gap-1">
          {place.tags.map((tag) => (
            <Tag key={tag.id} name={tag.name} color={tag.color} />
          ))}
        </div>
        {place.media.length > 0 && (
          <span className="shrink-0 flex items-center gap-1 text-xs text-gray-500">
            <Image size={11} />
            {place.media.length}
          </span>
        )}
      </div>
    </button>
  )
}

export default function PlacesPage() {
  const { places, selectPlace, loadPlaces } = usePlaces()
  const { trips } = useTrips()
  const { state } = useApp()
  const navigate = useNavigate()

  useEffect(() => { loadPlaces() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const [search, setSearch] = useState('')
  const [filterRegion, setFilterRegion] = useState('')
  const [filterCountry, setFilterCountry] = useState('')
  const [filterVisited, setFilterVisited] = useState('')
  const [filterTrip, setFilterTrip] = useState('')
  const [filterTag, setFilterTag] = useState('')
  const [filterMonth, setFilterMonth] = useState('')
  const [showCarousel, setShowCarousel] = useState(false)

  // Derive unique filter options from loaded places
  const regions = useMemo(() => {
    const set = new Set(places.map((p) => getRegion(p.country_code)).filter(Boolean))
    return [...set].sort()
  }, [places])

  const countries = useMemo(() => {
    const set = new Set(places.map((p) => p.country).filter(Boolean))
    const filtered = filterRegion
      ? [...set].filter((c) => {
          const code = places.find((p) => p.country === c)?.country_code
          return getRegion(code) === filterRegion
        })
      : [...set]
    return filtered.sort()
  }, [places, filterRegion])

  const tags = useMemo(() => {
    const map = new Map()
    places.forEach((p) => p.tags.forEach((t) => map.set(t.id, t)))
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name))
  }, [places])

  const filtered = useMemo(() => {
    return places.filter((p) => {
      if (search && !p.name.toLowerCase().includes(search.toLowerCase()) &&
          !p.description?.toLowerCase().includes(search.toLowerCase())) return false
      if (filterRegion && getRegion(p.country_code) !== filterRegion) return false
      if (filterCountry && p.country !== filterCountry) return false
      if (filterVisited === 'visited' && !p.visited) return false
      if (filterVisited === 'wishlist' && p.visited) return false
      if (filterTrip && !p.trips.some((t) => String(t.id) === filterTrip)) return false
      if (filterTag && !p.tags.some((t) => String(t.id) === filterTag)) return false
      if (filterMonth && !p.best_months?.includes(Number(filterMonth))) return false
      return true
    })
  }, [places, search, filterRegion, filterCountry, filterVisited, filterTrip, filterTag])

  const hasFilters = search || filterRegion || filterCountry || filterVisited || filterTrip || filterTag || filterMonth

  function clearFilters() {
    setSearch('')
    setFilterRegion('')
    setFilterCountry('')
    setFilterVisited('')
    setFilterTrip('')
    setFilterTag('')
    setFilterMonth('')
  }

  function handleSelect(place) {
    selectPlace(place.id)
    navigate('/', { state: { flyTo: { lat: place.latitude, lng: place.longitude } } })
  }

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Filter bar */}
      <div className="bg-gray-900 border-b border-gray-800 px-4 py-3 flex flex-col gap-3 shrink-0">
        {/* Search */}
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search places…"
            className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-9 pr-4 py-2 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        {/* Filter dropdowns */}
        <div className="flex flex-wrap gap-3 items-end">
          <FilterSelect
            label="Region"
            value={filterRegion}
            onChange={(v) => { setFilterRegion(v); setFilterCountry('') }}
            options={regions}
            placeholder="All regions"
          />
          <FilterSelect
            label="Country"
            value={filterCountry}
            onChange={setFilterCountry}
            options={countries}
            placeholder="All countries"
          />
          <FilterSelect
            label="Status"
            value={filterVisited}
            onChange={setFilterVisited}
            options={['visited', 'wishlist']}
            placeholder="All"
          />
          {trips.length > 0 && (
            <FilterSelect
              label="Trip"
              value={filterTrip}
              onChange={setFilterTrip}
              options={trips.map((t) => ({ value: String(t.id), label: t.name }))}
              placeholder="All trips"
            />
          )}
          {tags.length > 0 && (
            <FilterSelect
              label="Tag"
              value={filterTag}
              onChange={setFilterTag}
              options={tags.map((t) => ({ value: String(t.id), label: t.name }))}
              placeholder="All tags"
            />
          )}
          <FilterSelect
            label="Best month"
            value={filterMonth}
            onChange={setFilterMonth}
            options={MONTH_OPTIONS}
            placeholder="Any month"
          />
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-200 pb-1.5"
            >
              <X size={13} /> Clear
            </button>
          )}
          <button
            onClick={() => setShowCarousel(true)}
            className="ml-auto flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors self-end"
          >
            <CalendarDays size={13} /> Fill in best times
          </button>
        </div>

        <p className="text-xs text-gray-500">
          {filtered.length} of {places.length} place{places.length !== 1 ? 's' : ''}
        </p>
      </div>

      {showCarousel && (
        <PlaceCarousel
          places={places}
          onClose={() => { setShowCarousel(false); loadPlaces() }}
        />
      )}

      {/* List */}
      <div className="flex-1 overflow-y-auto p-4">
        {filtered.length === 0 ? (
          <p className="text-sm text-gray-600 text-center mt-12">No places match your filters.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filtered.map((place) => (
              <PlaceCard key={place.id} place={place} onSelect={handleSelect} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
