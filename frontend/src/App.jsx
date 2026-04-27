import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import NavBar from './components/ui/NavBar'
import MapPage from './pages/MapPage'
import PlacesPage from './pages/PlacesPage'
import TripsPage from './pages/TripsPage'
import ExportPage from './pages/ExportPage'
import LoginPage from './pages/LoginPage'
import Tutorial, { useTutorial } from './components/ui/Tutorial'

export default function App() {
  const tutorial = useTutorial()

  return (
    <AppProvider>
      <BrowserRouter>
        <div className="h-screen flex flex-col bg-gray-950 text-gray-100">
          <NavBar onHelp={tutorial.show} />
          <main className="flex-1 overflow-hidden">
            <Routes>
              <Route path="/" element={<MapPage />} />
              <Route path="/places" element={<PlacesPage />} />
              <Route path="/trips" element={<TripsPage />} />
              <Route path="/export" element={<ExportPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Tutorial open={tutorial.open} onClose={tutorial.hide} />
        </div>
      </BrowserRouter>
    </AppProvider>
  )
}
