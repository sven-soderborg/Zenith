import { createContext, useContext, useReducer } from 'react'

const initialState = {
  places: [],
  selectedPlaceId: null,
  trips: [],
  tags: [],
  activeTrip: null,      // trip_id filter applied to map
  activeTags: [],        // tag_id[] filter applied to map
  loading: false,
  error: null,
  pendingJobs: [],       // download jobs fired from Add Place modal
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_PLACES':
      return { ...state, places: action.payload }
    case 'ADD_PLACE':
      return { ...state, places: [...state.places, action.payload] }
    case 'UPDATE_PLACE':
      return {
        ...state,
        places: state.places.map((p) => (p.id === action.payload.id ? action.payload : p)),
      }
    case 'DELETE_PLACE':
      return {
        ...state,
        places: state.places.filter((p) => p.id !== action.payload),
        selectedPlaceId:
          state.selectedPlaceId === action.payload ? null : state.selectedPlaceId,
      }
    case 'SELECT_PLACE':
      return { ...state, selectedPlaceId: action.payload }

    case 'SET_TRIPS':
      return { ...state, trips: action.payload }
    case 'ADD_TRIP':
      return { ...state, trips: [...state.trips, action.payload] }
    case 'UPDATE_TRIP':
      return {
        ...state,
        trips: state.trips.map((t) => (t.id === action.payload.id ? action.payload : t)),
      }
    case 'DELETE_TRIP':
      return {
        ...state,
        trips: state.trips.filter((t) => t.id !== action.payload),
        activeTrip: state.activeTrip === action.payload ? null : state.activeTrip,
      }
    case 'SET_ACTIVE_TRIP':
      return { ...state, activeTrip: action.payload }

    case 'SET_TAGS':
      return { ...state, tags: action.payload }
    case 'ADD_TAG':
      return { ...state, tags: [...state.tags, action.payload] }
    case 'DELETE_TAG':
      return {
        ...state,
        tags: state.tags.filter((t) => t.id !== action.payload),
        activeTags: state.activeTags.filter((id) => id !== action.payload),
      }
    case 'TOGGLE_TAG_FILTER':
      return {
        ...state,
        activeTags: state.activeTags.includes(action.payload)
          ? state.activeTags.filter((id) => id !== action.payload)
          : [...state.activeTags, action.payload],
      }

    case 'ADD_PENDING_JOB':
      return { ...state, pendingJobs: [...state.pendingJobs, action.payload] }
    case 'UPDATE_PENDING_JOB':
      return {
        ...state,
        pendingJobs: state.pendingJobs.map((j) =>
          j.job_id === action.payload.job_id ? { ...j, ...action.payload } : j,
        ),
      }
    case 'REMOVE_PENDING_JOB':
      return { ...state, pendingJobs: state.pendingJobs.filter((j) => j.job_id !== action.payload) }

    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    case 'SET_ERROR':
      return { ...state, error: action.payload }

    default:
      return state
  }
}

export const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
