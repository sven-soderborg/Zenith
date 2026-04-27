import { useState, useEffect, useRef } from 'react'
import { X, Edit2, Trash2, CheckCircle, Circle, ExternalLink, Loader2, BookOpen, CalendarDays } from 'lucide-react'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
import { usePlaces } from '../../hooks/usePlaces'
import { useApp } from '../../context/AppContext'
import { api } from '../../api'
import { getRegion } from '../../utils/continents'
import Tag from '../ui/Tag'
import Button from '../ui/Button'
import Modal from '../ui/Modal'
import PlaceForm from './PlaceForm'
import MediaViewer from '../media/MediaViewer'
import DownloadForm from '../media/DownloadForm'
import UploadZone from '../media/UploadZone'
import SaveArticleForm from '../media/SaveArticleForm'

export default function PlaceSidebar() {
  const { selectedPlace, selectPlace, updatePlace, deletePlace, loadPlaces } = usePlaces()
  const { state: { pendingJobs }, dispatch } = useApp()
  const [editing, setEditing] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') selectPlace(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectPlace])

  // Poll pending jobs for the selected place
  const pendingJobsRef = useRef(pendingJobs)
  useEffect(() => { pendingJobsRef.current = pendingJobs }, [pendingJobs])

  useEffect(() => {
    if (!selectedPlace) return
    const interval = setInterval(async () => {
      const active = pendingJobsRef.current.filter(
        (j) =>
          j.place_id === selectedPlace.id &&
          (j.status === 'queued' || j.status === 'downloading'),
      )
      if (active.length === 0) return
      for (const job of active) {
        try {
          const updated = await api.media.pollJob(job.job_id)
          dispatch({ type: 'UPDATE_PENDING_JOB', payload: { ...updated, place_id: job.place_id } })
          if (updated.status === 'completed') {
            loadPlaces()
            setTimeout(
              () => dispatch({ type: 'REMOVE_PENDING_JOB', payload: updated.job_id }),
              3000,
            )
          } else if (updated.status === 'failed') {
            setTimeout(
              () => dispatch({ type: 'REMOVE_PENDING_JOB', payload: updated.job_id }),
              6000,
            )
          }
        } catch {
          // ignore transient poll errors
        }
      }
    }, 2000)
    return () => clearInterval(interval)
  }, [selectedPlace?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const placePendingJobs = selectedPlace
    ? pendingJobs.filter((j) => j.place_id === selectedPlace.id)
    : []

  if (!selectedPlace) return null

  async function handleVisitedToggle() {
    await updatePlace(selectedPlace.id, {
      visited: !selectedPlace.visited,
      visited_at: !selectedPlace.visited ? new Date().toISOString() : null,
    })
  }

  async function handleDelete(deleteFiles) {
    await deletePlace(selectedPlace.id, deleteFiles)
    setConfirmingDelete(false)
  }

  return (
    <aside className="w-96 bg-gray-900 border-l border-gray-800 flex flex-col overflow-hidden shrink-0">
      {/* Header */}
      <div className="flex items-start justify-between p-4 border-b border-gray-800">
        <div className="flex-1 min-w-0">
          <h2 className="font-semibold text-gray-100 truncate">{selectedPlace.name}</h2>
          {(selectedPlace.country || getRegion(selectedPlace.country_code)) && (
            <p className="text-xs text-gray-400 mt-0.5">
              {[selectedPlace.country, getRegion(selectedPlace.country_code)].filter(Boolean).join(' · ')}
            </p>
          )}
          <p className="text-xs text-gray-600 mt-0.5">
            {selectedPlace.latitude.toFixed(4)}, {selectedPlace.longitude.toFixed(4)}
          </p>
        </div>
        <button
          onClick={() => selectPlace(null)}
          className="text-gray-500 hover:text-gray-200 ml-2 shrink-0"
        >
          <X size={16} />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {/* Status & actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleVisitedToggle}
            className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border transition-colors ${
              selectedPlace.visited
                ? 'border-green-600 text-green-400 bg-green-900/30'
                : 'border-gray-700 text-gray-500 hover:border-gray-600'
            }`}
          >
            {selectedPlace.visited ? <CheckCircle size={12} /> : <Circle size={12} />}
            {selectedPlace.visited ? 'Visited' : 'Mark visited'}
          </button>
          <button
            onClick={() => setEditing(true)}
            className="text-gray-500 hover:text-gray-200 p-1"
            title="Edit place"
          >
            <Edit2 size={14} />
          </button>
          <button
            onClick={() => setConfirmingDelete(true)}
            className="text-gray-500 hover:text-red-400 p-1"
            title="Delete place"
          >
            <Trash2 size={14} />
          </button>
        </div>

        {/* Description */}
        {selectedPlace.description && (
          <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">{selectedPlace.description}</p>
        )}

        {/* Tags */}
        {selectedPlace.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {selectedPlace.tags.map((tag) => (
              <Tag key={tag.id} name={tag.name} color={tag.color} />
            ))}
          </div>
        )}

        {/* Trips */}
        {selectedPlace.trips.length > 0 && (
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1.5">Trips</p>
            <div className="flex flex-wrap gap-1.5">
              {selectedPlace.trips.map((trip) => (
                <span
                  key={trip.id}
                  className="text-xs bg-gray-800 text-gray-300 px-2 py-0.5 rounded"
                >
                  {trip.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Best time to visit */}
        {(selectedPlace.best_months?.length > 0 || selectedPlace.best_time_notes) && (
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1.5 flex items-center gap-1">
              <CalendarDays size={11} /> Best time to visit
            </p>
            {selectedPlace.best_months?.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-1.5">
                {selectedPlace.best_months.map((m) => (
                  <span key={m} className="text-xs bg-indigo-900/40 border border-indigo-700/50 text-indigo-300 px-2 py-0.5 rounded">
                    {MONTHS[m - 1]}
                  </span>
                ))}
              </div>
            )}
            {selectedPlace.best_time_notes && (
              <p className="text-sm text-gray-400">{selectedPlace.best_time_notes}</p>
            )}
          </div>
        )}

        {/* Social / web links */}
        {selectedPlace.social_links?.length > 0 && (
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1.5">Links</p>
            <div className="flex flex-col gap-1">
              {selectedPlace.social_links.map((url, i) => (
                <a
                  key={i}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-sm text-indigo-400 hover:text-indigo-300 truncate"
                >
                  <ExternalLink size={12} className="shrink-0" />
                  {url.replace(/^https?:\/\//, '')}
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Saved articles */}
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Saved Articles</p>
          {selectedPlace.web_pages?.length > 0 && (
            <div className="flex flex-col gap-1.5 mb-3">
              {selectedPlace.web_pages.map((page) => (
                <div key={page.id} className="flex items-start gap-2 bg-gray-800 rounded-lg px-3 py-2">
                  <BookOpen size={13} className="text-indigo-400 shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <a
                      href={api.webpages.fileUrl(page.id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-gray-100 hover:text-indigo-300 transition-colors line-clamp-2 leading-snug"
                    >
                      {page.title || page.url}
                    </a>
                    <p className="text-xs text-gray-600 truncate mt-0.5">
                      {page.url.replace(/^https?:\/\//, '')}
                    </p>
                  </div>
                  <button
                    onClick={async () => { await api.webpages.delete(page.id); loadPlaces() }}
                    className="text-gray-600 hover:text-red-400 shrink-0 p-0.5 transition-colors"
                    title="Remove article"
                  >
                    <X size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
          <SaveArticleForm placeId={selectedPlace.id} />
        </div>

        {/* Media */}
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Media</p>
          <MediaViewer place={selectedPlace} />

          {/* Pending download jobs from Add Place modal */}
          {placePendingJobs.length > 0 && (
            <div className="mt-2 flex flex-col gap-1.5">
              {placePendingJobs.map((job) => (
                <div key={job.job_id} className="text-xs rounded-lg bg-gray-800 p-3">
                  {job.status === 'queued' && (
                    <span className="text-gray-400 flex items-center gap-1.5">
                      <Loader2 size={12} className="animate-spin" /> Queued…
                    </span>
                  )}
                  {job.status === 'downloading' && (
                    <div className="flex flex-col gap-1.5">
                      <span className="text-gray-300 flex items-center gap-1.5">
                        <Loader2 size={12} className="animate-spin" />
                        Downloading… {(job.progress_pct ?? 0).toFixed(0)}%
                      </span>
                      <div className="w-full bg-gray-700 rounded-full h-1.5">
                        <div
                          className="bg-indigo-500 h-1.5 rounded-full transition-all"
                          style={{ width: `${job.progress_pct ?? 0}%` }}
                        />
                      </div>
                    </div>
                  )}
                  {job.status === 'completed' && (
                    <span className="text-green-400">Downloaded: {job.title ?? 'media'}</span>
                  )}
                  {job.status === 'failed' && (
                    <div className="flex items-center justify-between">
                      <span className="text-red-400">Failed: {job.error}</span>
                      <button
                        onClick={() => dispatch({ type: 'REMOVE_PENDING_JOB', payload: job.job_id })}
                        className="text-gray-500 hover:text-gray-300 text-xs"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="mt-3 flex flex-col gap-2">
            <DownloadForm placeId={selectedPlace.id} />
            <UploadZone placeId={selectedPlace.id} />
          </div>
        </div>
      </div>

      {/* Edit modal */}
      <Modal isOpen={editing} onClose={() => setEditing(false)} title="Edit Place">
        <PlaceForm existingPlace={selectedPlace} onSave={() => setEditing(false)} />
      </Modal>

      {/* Delete confirmation modal */}
      <Modal isOpen={confirmingDelete} onClose={() => setConfirmingDelete(false)} title="Delete Place">
        <div className="flex flex-col gap-4">
          <p className="text-sm text-gray-300">
            Delete <span className="font-semibold text-gray-100">"{selectedPlace.name}"</span>?
          </p>
          {selectedPlace.media.length > 0 && (
            <p className="text-sm text-gray-400">
              This place has {selectedPlace.media.length} media file{selectedPlace.media.length !== 1 ? 's' : ''}. What should happen to them?
            </p>
          )}
          <div className="flex flex-col gap-2">
            <Button onClick={() => handleDelete(true)} className="w-full bg-red-700 hover:bg-red-600">
              Delete place {selectedPlace.media.length > 0 ? '& media files' : ''}
            </Button>
            {selectedPlace.media.length > 0 && (
              <Button onClick={() => handleDelete(false)} className="w-full">
                Delete place, keep files on device
              </Button>
            )}
            <button
              onClick={() => setConfirmingDelete(false)}
              className="text-sm text-gray-500 hover:text-gray-300 py-1"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </aside>
  )
}
