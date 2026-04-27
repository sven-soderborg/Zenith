import { useEffect } from 'react'
import { usePlaces } from '../hooks/usePlaces'
import { useTrips } from '../hooks/useTrips'
import { useApp } from '../context/AppContext'
import { api } from '../api'
import MapView from '../components/map/MapView'
import PlaceSidebar from '../components/places/PlaceSidebar'

export default function MapPage() {
  const { loadPlaces } = usePlaces()
  const { loadTrips } = useTrips()
  const { state, dispatch } = useApp()

  // Load initial data
  useEffect(() => {
    loadPlaces()
    loadTrips()
    api.tags.list().then((tags) => dispatch({ type: 'SET_TAGS', payload: tags }))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Re-fetch places when trip/tag filter changes
  useEffect(() => {
    loadPlaces({
      trip_id: state.activeTrip ?? undefined,
    })
  }, [state.activeTrip]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="h-full flex">
      <div className="flex-1 relative">
        <MapView />
      </div>
      {state.selectedPlaceId && (
        <PlaceSidebar />
      )}
    </div>
  )
}
