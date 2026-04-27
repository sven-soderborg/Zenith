import { useCallback } from 'react'
import { api } from '../api'
import { useApp } from '../context/AppContext'

export function useTrips() {
  const { state, dispatch } = useApp()

  const loadTrips = useCallback(async () => {
    const trips = await api.trips.list()
    dispatch({ type: 'SET_TRIPS', payload: trips })
  }, [dispatch])

  const createTrip = useCallback(
    async (data) => {
      const trip = await api.trips.create(data)
      dispatch({ type: 'ADD_TRIP', payload: trip })
      return trip
    },
    [dispatch],
  )

  const updateTrip = useCallback(
    async (id, data) => {
      const trip = await api.trips.update(id, data)
      dispatch({ type: 'UPDATE_TRIP', payload: trip })
      return trip
    },
    [dispatch],
  )

  const deleteTrip = useCallback(
    async (id) => {
      await api.trips.delete(id)
      dispatch({ type: 'DELETE_TRIP', payload: id })
    },
    [dispatch],
  )

  const setActiveTrip = useCallback(
    (id) => dispatch({ type: 'SET_ACTIVE_TRIP', payload: id }),
    [dispatch],
  )

  return {
    trips: state.trips,
    activeTrip: state.activeTrip,
    loadTrips,
    createTrip,
    updateTrip,
    deleteTrip,
    setActiveTrip,
  }
}
