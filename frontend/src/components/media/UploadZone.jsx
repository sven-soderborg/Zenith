import { useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import { api } from '../../api'
import { usePlaces } from '../../hooks/usePlaces'

export default function UploadZone({ placeId }) {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const { loadPlaces } = usePlaces()

  async function handleFiles(files) {
    if (!files?.length) return
    setUploading(true)
    try {
      for (const file of files) {
        await api.media.upload(placeId, file)
      }
      loadPlaces()
    } catch (err) {
      alert('Upload failed: ' + err.message)
    } finally {
      setUploading(false)
    }
  }

  function handleDrop(e) {
    e.preventDefault()
    handleFiles(e.dataTransfer.files)
  }

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      onClick={() => inputRef.current?.click()}
      className="border border-dashed border-gray-700 hover:border-gray-500 rounded-lg p-3 flex items-center justify-center gap-2 text-xs text-gray-500 hover:text-gray-300 cursor-pointer transition-colors"
    >
      <Upload size={12} />
      {uploading ? 'Uploading…' : 'Drop photos / videos or click to upload'}
      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  )
}
