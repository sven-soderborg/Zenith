import { useCallback } from 'react'
import { api } from '../api'
import { useApp } from '../context/AppContext'

export function usePlaces() {
  const { state, dispatch } = useApp()

  const loadPlaces = useCallback(
    async (filters = {}) => {
      dispatch({ type: 'SET_LOADING', payload: true })
      try {
        const places = await api.places.list(filters)
        dispatch({ type: 'SET_PLACES', payload: places })
      } catch (err) {
        dispatch({ type: 'SET_ERROR', payload: err.message })
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false })
      }
    },
    [dispatch],
  )

  const createPlace = useCallback(
    async (data) => {
      const place = await api.places.create(data)
      dispatch({ type: 'ADD_PLACE', payload: place })
      return place
    },
    [dispatch],
  )

  const updatePlace = useCallback(
    async (id, data) => {
      const place = await api.places.update(id, data)
      dispatch({ type: 'UPDATE_PLACE', payload: place })
      return place
    },
    [dispatch],
  )

  const deletePlace = useCallback(
    async (id, deleteFiles = true) => {
      await api.places.delete(id, deleteFiles)
      dispatch({ type: 'DELETE_PLACE', payload: id })
    },
    [dispatch],
  )

  const selectPlace = useCallback(
    (id) => dispatch({ type: 'SELECT_PLACE', payload: id }),
    [dispatch],
  )

  const selectedPlace = state.places.find((p) => p.id === state.selectedPlaceId) ?? null

  return {
    places: state.places,
    selectedPlace,
    loadPlaces,
    createPlace,
    updatePlace,
    deletePlace,
    selectPlace,
  }
}
