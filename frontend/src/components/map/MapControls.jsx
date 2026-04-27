import { useState, useEffect, useRef } from 'react'
import { Layers, Palette, Upload, Trash2 } from 'lucide-react'
import { useTrips } from '../../hooks/useTrips'
import { api } from '../../api'
import { STYLES, STYLE_LABELS } from './styles'

export default function MapControls({ mapStyle, onStyleChange }) {
  const { trips, activeTrip, setActiveTrip } = useTrips()
  const [showStylePicker, setShowStylePicker] = useState(false)
  const [localStyles, setLocalStyles] = useState([])
  const fileInputRef = useRef()

  useEffect(() => {
    api.styles.list().then(setLocalStyles).catch(() => {})
  }, [])

  async function handleUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const style = await api.styles.upload(file)
      setLocalStyles((prev) => [...prev, style])
      onStyleChange(style.url)
    } catch (err) {
      alert('Upload failed: ' + err.message)
    }
    e.target.value = ''
  }

  async function handleDelete(filename, e) {
    e.stopPropagation()
    await api.styles.delete(filename)
    setLocalStyles((prev) => prev.filter((s) => s.filename !== filename))
    if (mapStyle === `/api/styles/${filename}`) onStyleChange(STYLES.liberty)
  }

  const currentLabel =
    STYLE_LABELS[mapStyle] ??
    localStyles.find((s) => s.url === mapStyle)?.name ??
    'Custom'

  return (
    <div className="absolute top-0 right-0 z-10 m-2 flex flex-col gap-2 items-end">
      {/* Trip filter */}
      {trips.length > 0 && (
        <div className="bg-gray-900 border border-gray-700 rounded-lg p-2 shadow-lg min-w-[140px]">
          <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-2 px-1">
            <Layers size={12} />
            Filter by trip
          </div>
          <div className="flex flex-col gap-1">
            <button
              onClick={() => setActiveTrip(null)}
              className={`text-left text-xs px-2 py-1 rounded transition-colors ${
                activeTrip === null ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-gray-800'
              }`}
            >
              All places
            </button>
            {trips.map((trip) => (
              <button
                key={trip.id}
                onClick={() => setActiveTrip(trip.id === activeTrip ? null : trip.id)}
                className={`text-left text-xs px-2 py-1 rounded transition-colors ${
                  activeTrip === trip.id ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-gray-800'
                }`}
              >
                {trip.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Style picker */}
      <div className="bg-gray-900 border border-gray-700 rounded-lg shadow-lg overflow-hidden">
        <button
          onClick={() => setShowStylePicker((v) => !v)}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-200 px-3 py-2 w-full transition-colors"
        >
          <Palette size={12} />
          {currentLabel}
        </button>

        {showStylePicker && (
          <div className="border-t border-gray-700 p-2 flex flex-col gap-1 min-w-[180px]">
            {/* Built-in styles */}
            <p className="text-[10px] text-gray-500 px-1 mb-0.5">Built-in</p>
            {Object.entries(STYLE_LABELS).map(([url, label]) => (
              <button
                key={url}
                onClick={() => { onStyleChange(url); setShowStylePicker(false) }}
                className={`text-left text-xs px-2 py-1 rounded transition-colors ${
                  mapStyle === url ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-gray-800'
                }`}
              >
                {label}
              </button>
            ))}

            {/* Local styles */}
            {localStyles.length > 0 && (
              <>
                <p className="text-[10px] text-gray-500 px-1 mt-1 mb-0.5">Local files</p>
                {localStyles.map((s) => (
                  <div key={s.filename} className="flex items-center gap-1">
                    <button
                      onClick={() => { onStyleChange(s.url); setShowStylePicker(false) }}
                      className={`flex-1 text-left text-xs px-2 py-1 rounded transition-colors ${
                        mapStyle === s.url ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-gray-800'
                      }`}
                    >
                      {s.name}
                    </button>
                    <button
                      onClick={(e) => handleDelete(s.filename, e)}
                      className="text-gray-600 hover:text-red-400 p-0.5 shrink-0"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                ))}
              </>
            )}

            {/* Upload */}
            <div className="mt-1 pt-1 border-t border-gray-700">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 px-2 py-1 w-full transition-colors"
              >
                <Upload size={12} />
                Upload Maputnik style (.json)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
