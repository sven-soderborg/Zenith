import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { useTrips } from '../hooks/useTrips'
import TripList from '../components/trips/TripList'
import TripForm from '../components/trips/TripForm'
import Modal from '../components/ui/Modal'
import Button from '../components/ui/Button'

export default function TripsPage() {
  const { loadTrips } = useTrips()
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    loadTrips()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="h-full overflow-y-auto p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-100">Trips</h1>
        <Button onClick={() => setShowForm(true)} size="sm">
          <Plus size={14} />
          New Trip
        </Button>
      </div>

      <TripList />

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="New Trip">
        <TripForm onSave={() => setShowForm(false)} />
      </Modal>
    </div>
  )
}
