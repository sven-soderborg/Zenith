import { useState, useEffect } from 'react'
import { X, ChevronLeft, ChevronRight, MapPin, MousePointer2, Keyboard, Search, SidebarOpen, Compass, Download } from 'lucide-react'

const STEPS = [
  {
    Icon: MapPin,
    title: 'Welcome to Zenith',
    body: 'Zenith is your personal travel map — a place to save, organise, and remember everywhere you\'ve been or want to go. This quick tour covers the key features.',
  },
  {
    Icon: MousePointer2,
    title: 'Adding a place',
    body: 'Click anywhere on the map to drop a pin. Zenith will auto-fill the location name and country. Give it a description, tags, and trip, then save.',
  },
  {
    Icon: MapPin,
    title: 'Exploring pins',
    body: 'Click a pin to see a quick summary — name, country, and visited status. Hit "View details →" to open the full sidebar where you can edit, attach media, save articles, and more.',
  },
  {
    Icon: Keyboard,
    title: 'Keyboard shortcuts',
    body: 'While a pin popup is open, use the arrow keys (← ↑ → ↓) to jump to the nearest pin in that direction. Use + / = to zoom in and − to zoom out from anywhere on the map.',
  },
  {
    Icon: Search,
    title: 'Search',
    body: 'The search bar (top-left of the map) lets you fly to any location in the world. Your five most recent searches are saved and shown when you click the bar.',
  },
  {
    Icon: SidebarOpen,
    title: 'Place details',
    body: 'The sidebar lets you mark a place as visited, edit its details, attach tags, link it to trips, upload photos/videos, download media from a URL (YouTube, Instagram, etc.), and save web articles for offline reading.',
  },
  {
    Icon: Compass,
    title: 'Trips',
    body: 'Group places into trips from the Trips tab. Use the trip filter overlay on the map (bottom-left) to show only places from a specific trip.',
  },
  {
    Icon: Download,
    title: 'Export',
    body: 'Download all your places as a GeoJSON file from the Export tab. The file is compatible with QGIS and any other GIS application that supports WGS84.',
  },
]

const STORAGE_KEY = 'zenithTutorialSeen'

export function useTutorial() {
  const [open, setOpen] = useState(() => !localStorage.getItem(STORAGE_KEY))

  function show() { setOpen(true) }
  function hide() {
    localStorage.setItem(STORAGE_KEY, '1')
    setOpen(false)
  }

  return { open, show, hide }
}

export default function Tutorial({ open, onClose }) {
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (open) setStep(0)
  }, [open])

  useEffect(() => {
    if (!open) return
    function onKey(e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') setStep(s => Math.min(s + 1, STEPS.length - 1))
      if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   setStep(s => Math.max(s - 1, 0))
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const { Icon, title, body } = STEPS[step]
  const isLast = step === STEPS.length - 1

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative bg-gray-900 border border-gray-700 rounded-2xl shadow-2xl w-full max-w-md mx-4 p-8 flex flex-col gap-6"
        onClick={e => e.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-300 transition-colors"
        >
          <X size={18} />
        </button>

        {/* Icon + content */}
        <div className="flex flex-col items-center text-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
            <Icon size={26} className="text-indigo-400" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-100">{title}</h2>
            <p className="text-sm text-gray-400 mt-2 leading-relaxed">{body}</p>
          </div>
        </div>

        {/* Progress dots */}
        <div className="flex justify-center gap-1.5">
          {STEPS.map((_, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className={`rounded-full transition-all ${
                i === step ? 'w-5 h-2 bg-indigo-500' : 'w-2 h-2 bg-gray-700 hover:bg-gray-600'
              }`}
            />
          ))}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setStep(s => s - 1)}
            disabled={step === 0}
            className="flex items-center gap-1 text-sm text-gray-400 hover:text-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft size={16} /> Back
          </button>

          {isLast ? (
            <button
              onClick={onClose}
              className="px-5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium text-white transition-colors"
            >
              Get started
            </button>
          ) : (
            <button
              onClick={() => setStep(s => s + 1)}
              className="flex items-center gap-1 text-sm text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
            >
              Next <ChevronRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
