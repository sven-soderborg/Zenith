import { MapPin, CheckCircle } from 'lucide-react'
import { usePlaces } from '../../hooks/usePlaces'
import Tag from '../ui/Tag'

export default function PlaceCard({ place }) {
  const { selectPlace } = usePlaces()

  return (
    <button
      onClick={() => selectPlace(place.id)}
      className="w-full text-left bg-gray-900 border border-gray-800 hover:border-gray-600 rounded-xl p-4 transition-colors"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <MapPin size={14} className="text-indigo-400 shrink-0 mt-0.5" />
          <span className="font-medium text-gray-100 truncate">{place.name}</span>
        </div>
        {place.visited && <CheckCircle size={14} className="text-green-500 shrink-0" />}
      </div>
      {place.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {place.tags.map((tag) => (
            <Tag key={tag.id} name={tag.name} color={tag.color} />
          ))}
        </div>
      )}
    </button>
  )
}
