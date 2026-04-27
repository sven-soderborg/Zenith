import { useState, useCallback, useRef, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Map, { NavigationControl } from 'react-map-gl/maplibre'
import { usePlaces } from '../../hooks/usePlaces'
import { useApp } from '../../context/AppContext'
import PlaceMarker from './PlaceMarker'
import MapControls from './MapControls'
import MapSearch from './MapSearch'
import PlaceForm from '../places/PlaceForm'
import Modal from '../ui/Modal'
import { STYLES } from './styles'

const DEFAULT_VIEW = { longitude: 0, latitude: 20, zoom: 3 }

// ── Tweak these to change how the map animates to a selected place ──
const FLY_TO_ZOOM = 9       // zoom level reached after flying to a place
const FLY_TO_DURATION = 1400 // animation duration in ms
const SIDEBAR_WIDTH = 384    // must match the sidebar's CSS width (w-96 = 384px)

const ARROW_DIRECTION = { ArrowRight: 'east', ArrowLeft: 'west', ArrowUp: 'north', ArrowDown: 'south' }

function nearestInDirection(places, current, direction) {
  const candidates = places.filter(p => {
    if (p.id === current.id) return false
    if (direction === 'east')  return p.longitude > current.longitude
    if (direction === 'west')  return p.longitude < current.longitude
    if (direction === 'north') return p.latitude  > current.latitude
    if (direction === 'south') return p.latitude  < current.latitude
  })
  if (!candidates.length) return null
  return candidates.reduce((best, p) => {
    const d = Math.hypot(p.latitude - current.latitude, p.longitude - current.longitude)
    const db = Math.hypot(best.latitude - current.latitude, best.longitude - current.longitude)
    return d < db ? p : best
  })
}

async function reverseGeocode(lat, lng) {
  const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=en`
  const res = await fetch(url, {
    headers: { 'Accept-Language': 'en', 'User-Agent': 'Zenith/1.0' },
  })
  if (!res.ok) return {}
  const data = await res.json()
  const a = data.address || {}
  const name = data.name || a.city || a.town || a.village || a.hamlet || a.county || a.state || ''
  return { name, country: a.country || null, country_code: a.country_code?.toUpperCase() || null }
}

export default function MapView() {
  const { places } = usePlaces()
  const { state, dispatch } = useApp()
  const location = useLocation()
  const mapRef = useRef()
  const [pendingLatLng, setPendingLatLng] = useState(null)
  const [defaultName, setDefaultName] = useState('')
  const [defaultCountry, setDefaultCountry] = useState(null)
  const [defaultCountryCode, setDefaultCountryCode] = useState(null)
  const [geocoding, setGeocoding] = useState(false)
  const [mapStyle, setMapStyle] = useState(
    () => localStorage.getItem('mapStyle') || STYLES.liberty
  )

  const [flyToPending, setFlyToPending] = useState(null)
  const [openPopupId, setOpenPopupId] = useState(null)

  // Fire flyTo AFTER React has committed the render where the sidebar opened,
  // so MapLibre sees the already-resized canvas and needs no padding offset.
  useEffect(() => {
    if (!flyToPending) return
    mapRef.current?.flyTo({
      center: [flyToPending.lng, flyToPending.lat],
      zoom: FLY_TO_ZOOM,
      duration: FLY_TO_DURATION,
    })
    setFlyToPending(null)
  }, [flyToPending])

  useEffect(() => {
    function onZoomKey(e) {
      if (e.target.closest('input, textarea, select, [contenteditable]')) return
      const map = mapRef.current
      if (!map) return
      if (e.key === '+' || e.key === '=') { e.preventDefault(); map.zoomIn() }
      if (e.key === '-')                  { e.preventDefault(); map.zoomOut() }
    }
    window.addEventListener('keydown', onZoomKey)
    return () => window.removeEventListener('keydown', onZoomKey)
  }, [])

  useEffect(() => {
    if (!openPopupId) return
    function onKeyDown(e) {
      const direction = ARROW_DIRECTION[e.key]
      if (!direction) return
      if (e.target.closest('input, textarea, select, [contenteditable]')) return
      e.preventDefault()
      const current = places.find(p => p.id === openPopupId)
      if (!current) return
      const next = nearestInDirection(places, current, direction)
      if (next) {
        setOpenPopupId(next.id)
        setFlyToPending({ lat: next.latitude, lng: next.longitude })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [openPopupId, places])

  function handleMapLoad() {
    const flyTo = location.state?.flyTo
    if (flyTo) {
      mapRef.current?.flyTo({
        center: [flyTo.lng, flyTo.lat],
        zoom: FLY_TO_ZOOM,
        duration: FLY_TO_DURATION,
      })
    }
  }

  function handleStyleChange(style) {
    setMapStyle(style)
    localStorage.setItem('mapStyle', style)
  }

  const handleMapClick = useCallback(async (e) => {
    if (state.selectedPlaceId) {
      dispatch({ type: 'SELECT_PLACE', payload: null })
      return
    }
    if (openPopupId) {
      setOpenPopupId(null)
      return
    }
    const { lng, lat } = e.lngLat
    const latlng = { lat, lng }
    setPendingLatLng(latlng)
    setDefaultName('')
    setDefaultCountry(null)
    setDefaultCountryCode(null)
    setGeocoding(true)
    try {
      const { name, country, country_code } = await reverseGeocode(lat, lng)
      setDefaultName(name)
      setDefaultCountry(country)
      setDefaultCountryCode(country_code)
    } finally {
      setGeocoding(false)
    }
  }, [state.selectedPlaceId, dispatch, openPopupId])

  const handleSearchSelect = useCallback((latlng, name, country, countryCode) => {
    setPendingLatLng(latlng)
    setDefaultName(name)
    setDefaultCountry(country)
    setDefaultCountryCode(countryCode)
    setGeocoding(false)
    mapRef.current?.flyTo({ center: [latlng.lng, latlng.lat], zoom: 13, duration: 1200 })
  }, [])

  function handleClose() {
    setPendingLatLng(null)
    setDefaultName('')
    setDefaultCountry(null)
    setDefaultCountryCode(null)
  }

  return (
    <>
      <div className="relative w-full h-full">
        <Map
          ref={mapRef}
          initialViewState={DEFAULT_VIEW}
          mapStyle={mapStyle}
          onClick={handleMapClick}
          onLoad={handleMapLoad}
          style={{ width: '100%', height: '100%' }}
        >
          <NavigationControl position="bottom-right" />
          {places.map((place) => (
            <PlaceMarker
              key={place.id}
              place={place}
              onFlyTo={(lat, lng) => setFlyToPending({ lat, lng })}
              isPopupOpen={openPopupId === place.id}
              onPopupOpen={setOpenPopupId}
              onPopupClose={() => setOpenPopupId(null)}
            />
          ))}
        </Map>

        <MapSearch onSelect={handleSearchSelect} />
        <MapControls mapStyle={mapStyle} onStyleChange={handleStyleChange} />
      </div>

      <Modal isOpen={!!pendingLatLng} onClose={handleClose} title="Add Place">
        <PlaceForm
          defaultLatLng={pendingLatLng}
          defaultName={geocoding ? '' : defaultName}
          defaultCountry={defaultCountry}
          defaultCountryCode={defaultCountryCode}
          geocoding={geocoding}
          onSave={handleClose}
        />
      </Modal>
    </>
  )
}
