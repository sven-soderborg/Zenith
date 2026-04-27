import { useState } from 'react'
import { Trash2, Edit2, MapPin } from 'lucide-react'
import { useTrips } from '../../hooks/useTrips'
import { useApp } from '../../context/AppContext'
import TripForm from './TripForm'
import Modal from '../ui/Modal'

export default function TripList() {
  const { trips, deleteTrip } = useTrips()
  const { state } = useApp()
  const [editingTrip, setEditingTrip] = useState(null)

  if (!trips.length) {
    return (
      <div className="text-center text-gray-600 py-12">
        <MapPin size={32} className="mx-auto mb-3 opacity-30" />
        <p className="text-sm">No trips yet. Create one to start organising your places.</p>
      </div>
    )
  }

  return (
    <>
      <div className="flex flex-col gap-3">
        {trips.map((trip) => {
          const placeCount = state.places.filter((p) =>
            p.trips.some((t) => t.id === trip.id),
          ).length

          return (
            <div
              key={trip.id}
              className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center justify-between"
            >
              <div>
                <h3 className="font-medium text-gray-100">{trip.name}</h3>
                {trip.description && (
                  <p className="text-sm text-gray-400 mt-0.5">{trip.description}</p>
                )}
                <div className="flex gap-3 mt-1.5 text-xs text-gray-500">
                  {(trip.start_date || trip.end_date) && (
                    <span>
                      {trip.start_date ?? '?'} → {trip.end_date ?? '?'}
                    </span>
                  )}
                  <span>{placeCount} place{placeCount !== 1 ? 's' : ''}</span>
                </div>
              </div>
              <div className="flex gap-1 ml-4">
                <button
                  onClick={() => setEditingTrip(trip)}
                  className="text-gray-500 hover:text-gray-200 p-1.5 rounded hover:bg-gray-800"
                >
                  <Edit2 size={14} />
                </button>
                <button
                  onClick={() => deleteTrip(trip.id)}
                  className="text-gray-500 hover:text-red-400 p-1.5 rounded hover:bg-gray-800"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <Modal
        isOpen={!!editingTrip}
        onClose={() => setEditingTrip(null)}
        title="Edit Trip"
      >
        <TripForm existingTrip={editingTrip} onSave={() => setEditingTrip(null)} />
      </Modal>
    </>
  )
}
