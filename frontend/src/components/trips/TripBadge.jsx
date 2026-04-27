export default function TripBadge({ trip }) {
  return (
    <span className="text-xs bg-gray-800 text-gray-300 px-2 py-0.5 rounded border border-gray-700">
      {trip.name}
    </span>
  )
}
