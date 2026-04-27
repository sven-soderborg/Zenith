import { useState } from 'react'

import { Trash2, Play, Image, ExternalLink } from 'lucide-react'
import { api } from '../../api'
import { usePlaces } from '../../hooks/usePlaces'

function MediaCard({ media, onDelete }) {
  const isVideo = media.local_path.match(/\.(mp4|webm|mov|mkv)$/i)
  const [captionExpanded, setCaptionExpanded] = useState(false)

  return (
    <div className="flex flex-col bg-gray-800 rounded-lg overflow-hidden">
    <div className="relative group aspect-video">
      {media.thumbnail_path ? (
        <img
          src={api.media.thumbnailUrl(media.id)}
          alt={media.title ?? 'media'}
          className="w-full h-full object-cover"
        />
      ) : isVideo ? (
        <div className="w-full h-full flex items-center justify-center bg-gray-800 text-gray-600">
          <Play size={24} />
        </div>
      ) : (
        <img
          src={api.media.fileUrl(media.id)}
          alt={media.title ?? 'media'}
          className="w-full h-full object-cover"
        />
      )}

      {/* Hover overlay */}
      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
        <div className="flex justify-end">
          <button
            onClick={onDelete}
            className="text-red-400 hover:text-red-300 p-1 rounded bg-black/40"
            title="Delete"
          >
            <Trash2 size={12} />
          </button>
        </div>
        <div className="flex items-center justify-between">
          {media.title && (
            <span className="text-xs text-gray-200 truncate flex-1">{media.title}</span>
          )}
          <div className="flex items-center gap-2 ml-2 shrink-0">
            {media.source_url && (
              <a
                href={media.source_url}
                target="_blank"
                rel="noreferrer"
                className="text-indigo-400 hover:text-indigo-300"
                title="Open original"
              >
                <ExternalLink size={12} />
              </a>
            )}
            <a
              href={api.media.fileUrl(media.id)}
              target="_blank"
              rel="noreferrer"
              className="text-indigo-400 hover:text-indigo-300 text-xs"
            >
              {isVideo ? 'Play' : 'View'}
            </a>
          </div>
        </div>
      </div>

      {/* Type badge */}
      <div className="absolute top-1.5 left-1.5">
        <span className="text-[10px] bg-black/60 text-gray-300 px-1.5 py-0.5 rounded">
          {media.type === 'download' ? media.platform ?? 'web' : 'upload'}
        </span>
      </div>
    </div>

    {/* Caption */}
    {media.caption && (
      <div className="px-2.5 py-2 border-t border-gray-700">
        <p className={`text-xs text-gray-400 leading-relaxed whitespace-pre-wrap ${captionExpanded ? '' : 'line-clamp-3'}`}>
          {media.caption}
        </p>
        {media.caption.length > 180 && (
          <button
            onClick={() => setCaptionExpanded((v) => !v)}
            className="text-[11px] text-gray-600 hover:text-gray-400 mt-1 transition-colors"
          >
            {captionExpanded ? 'Show less' : 'Show more'}
          </button>
        )}
      </div>
    )}
    </div>
  )
}

export default function MediaViewer({ place }) {
  const { loadPlaces } = usePlaces()

  async function handleDelete(mediaId) {
    if (!confirm('Delete this media? The file will be removed from disk.')) return
    await api.media.delete(mediaId)
    loadPlaces()
  }

  if (!place.media.length) {
    return (
      <div className="flex items-center justify-center gap-2 text-xs text-gray-600 py-4 border border-dashed border-gray-800 rounded-lg">
        <Image size={14} />
        No media yet
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      {place.media.map((m) => (
        <MediaCard key={m.id} media={m} onDelete={() => handleDelete(m.id)} />
      ))}
    </div>
  )
}
