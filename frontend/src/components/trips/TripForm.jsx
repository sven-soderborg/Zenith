import { useState } from 'react'
import { useTrips } from '../../hooks/useTrips'
import Button from '../ui/Button'
import Input, { Textarea } from '../ui/Input'

export default function TripForm({ existingTrip, onSave }) {
  const { createTrip, updateTrip } = useTrips()
  const [name, setName] = useState(existingTrip?.name ?? '')
  const [description, setDescription] = useState(existingTrip?.description ?? '')
  const [startDate, setStartDate] = useState(existingTrip?.start_date ?? '')
  const [endDate, setEndDate] = useState(existingTrip?.end_date ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!name.trim()) return setError('Name is required.')
    setSaving(true)
    setError('')
    try {
      const data = {
        name: name.trim(),
        description: description.trim() || null,
        start_date: startDate || null,
        end_date: endDate || null,
      }
      if (existingTrip) {
        await updateTrip(existingTrip.id, data)
      } else {
        await createTrip(data)
      }
      onSave?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input
        label="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Central America 2026"
        autoFocus
      />
      <Textarea
        label="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Optional trip notes…"
        rows={2}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Start date"
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />
        <Input
          label="End date"
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
      <div className="flex justify-end">
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : existingTrip ? 'Save changes' : 'Create trip'}
        </Button>
      </div>
    </form>
  )
}
