import { Marker, Popup } from 'react-map-gl/maplibre'
import { usePlaces } from '../../hooks/usePlaces'

export default function PlaceMarker({ place, onFlyTo, isPopupOpen, onPopupOpen, onPopupClose }) {
  const { selectPlace } = usePlaces()

  return (
    <>
      <Marker
        longitude={place.longitude}
        latitude={place.latitude}
        color={place.visited ? '#22c55e' : '#6366f1'}
        onClick={(e) => {
          e.originalEvent.stopPropagation()
          onPopupOpen(place.id)
        }}
      />
      {isPopupOpen && (
        <Popup
          longitude={place.longitude}
          latitude={place.latitude}
          onClose={onPopupClose}
          closeButton={false}
          offset={25}
          className="zenith-popup"
        >
          <div className="flex flex-col">
            {/* Name + status */}
            <div className="px-3 pt-3 pb-2">
              <p className="font-semibold text-gray-100 text-sm leading-snug">{place.name}</p>
              {place.country && (
                <p className="text-xs text-gray-500 mt-0.5">{place.country}</p>
              )}
              {place.visited && (
                <span className="inline-flex items-center gap-1 mt-1.5 text-[11px] font-medium text-green-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
                  Visited
                </span>
              )}
            </div>
            {/* Action */}
            <button
              onClick={() => { selectPlace(place.id); onPopupClose(); onFlyTo?.(place.latitude, place.longitude) }}
              className="border-t border-gray-700 px-3 py-2 text-xs font-medium text-indigo-400 hover:text-indigo-300 hover:bg-gray-800 rounded-b-[10px] transition-colors text-left"
            >
              View details →
            </button>
          </div>
        </Popup>
      )}
    </>
  )
}
