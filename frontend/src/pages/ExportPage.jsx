import { Download, Info } from 'lucide-react'
import { api } from '../api'
import Button from '../components/ui/Button'

async function downloadGeoJSON() {
  const res = await api.places.exportGeoJSON()
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'zenith-places.geojson'
  a.click()
  URL.revokeObjectURL(url)
}

export default function ExportPage() {
  return (
    <div className="h-full overflow-y-auto p-6 max-w-2xl mx-auto">
      <h1 className="text-xl font-bold text-gray-100 mb-6">Export</h1>

      <div className="bg-gray-900 border border-gray-700 rounded-xl p-5 flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <Download size={20} className="text-indigo-400 mt-0.5 shrink-0" />
          <div>
            <h2 className="font-semibold text-gray-100">GeoJSON Export</h2>
            <p className="text-sm text-gray-400 mt-1">
              Download all your places as a GeoJSON FeatureCollection. This file can be
              dragged directly into QGIS or any other GIS application.
            </p>
          </div>
        </div>
        <Button onClick={downloadGeoJSON} className="self-start">
          <Download size={14} />
          Download zenith-places.geojson
        </Button>
      </div>

      <div className="mt-4 bg-gray-900 border border-gray-800 rounded-xl p-4 flex gap-3">
        <Info size={16} className="text-gray-500 mt-0.5 shrink-0" />
        <p className="text-xs text-gray-500">
          The exported file uses the WGS84 coordinate system (EPSG:4326), which is the
          default for GeoJSON and compatible with OpenStreetMap. When importing into QGIS,
          you can reproject to any other CRS as needed.
        </p>
      </div>
    </div>
  )
}
