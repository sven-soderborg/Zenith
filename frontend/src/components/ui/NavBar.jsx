import { Link, useLocation } from 'react-router-dom'
import { Map, List, Compass, Download, HelpCircle } from 'lucide-react'

const NAV_ITEMS = [
  { to: '/', label: 'Map', Icon: Map },
  { to: '/places', label: 'Places', Icon: List },
  { to: '/trips', label: 'Trips', Icon: Compass },
  { to: '/export', label: 'Export', Icon: Download },
]

export default function NavBar({ onHelp }) {
  const { pathname } = useLocation()

  return (
    <nav className="bg-gray-900 border-b border-gray-800 px-4 py-2 flex items-center gap-6 shrink-0">
      <span className="text-lg font-bold tracking-wide text-indigo-400">Zenith</span>
      <div className="flex gap-1">
        {NAV_ITEMS.map(({ to, label, Icon }) => (
          <Link
            key={to}
            to={to}
            className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded transition-colors ${
              pathname === to
                ? 'bg-indigo-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-800'
            }`}
          >
            <Icon size={14} />
            {label}
          </Link>
        ))}
      </div>
      <button
        onClick={onHelp}
        className="ml-auto text-gray-500 hover:text-gray-200 transition-colors"
        title="Show tutorial"
      >
        <HelpCircle size={18} />
      </button>
    </nav>
  )
}
