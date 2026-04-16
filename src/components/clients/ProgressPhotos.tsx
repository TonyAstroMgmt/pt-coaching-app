"use client";

import { useState, useEffect } from "react";

type Photo = {
  id: string;
  imageUrl: string;
  label: string;
  date: string;
};

type Props = { clientId: string };

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function ProgressPhotos({ clientId }: Props) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [compareMode, setCompareMode] = useState(false);
  const [comparePhotos, setComparePhotos] = useState<[Photo | null, Photo | null]>([null, null]);

  useEffect(() => {
    fetch(`/api/clients/${clientId}/photos`)
      .then((r) => r.json())
      .then((data) => { setPhotos(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [clientId]);

  function toggleCompareSelect(photo: Photo) {
    if (comparePhotos[0]?.id === photo.id) {
      setComparePhotos([null, comparePhotos[1]]);
    } else if (comparePhotos[1]?.id === photo.id) {
      setComparePhotos([comparePhotos[0], null]);
    } else if (!comparePhotos[0]) {
      setComparePhotos([photo, comparePhotos[1]]);
    } else if (!comparePhotos[1]) {
      setComparePhotos([comparePhotos[0], photo]);
    } else {
      // Both slots full — replace the second
      setComparePhotos([comparePhotos[0], photo]);
    }
  }

  // Group photos by date
  const grouped = new Map<string, Photo[]>();
  for (const p of photos) {
    const key = formatDate(p.date);
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key)!.push(p);
  }

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        {[...Array(6)].map((_, i) => <div key={i} className="aspect-square animate-pulse rounded-xl bg-[var(--bg-surface)]" />)}
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Progress Photos</h2>
          <p className="text-xs text-[var(--text-muted)]">{photos.length} photo{photos.length !== 1 ? "s" : ""} from check-ins</p>
        </div>
        {photos.length >= 2 && (
          <button onClick={() => { setCompareMode(!compareMode); setComparePhotos([null, null]); }}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              compareMode ? "bg-[var(--accent)] text-white" : "border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--accent-text)] hover:border-[var(--accent)]"
            }`}>
            {compareMode ? "Exit Compare" : "Compare"}
          </button>
        )}
      </div>

      {/* Compare view */}
      {compareMode && (
        <div className="mb-6 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4">
          <p className="mb-3 text-xs text-[var(--text-muted)]">Select two photos below to compare side by side</p>
          <div className="grid grid-cols-2 gap-4">
            {[0, 1].map((slot) => {
              const photo = comparePhotos[slot];
              return (
                <div key={slot} className="aspect-[3/4] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg)]">
                  {photo ? (
                    <div className="relative h-full">
                      <img src={photo.imageUrl} alt="" className="h-full w-full object-cover" />
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[var(--bg)] to-transparent p-3">
                        <div className="text-xs font-medium text-[var(--text-primary)]">{formatDate(photo.date)}</div>
                        <div className="text-[10px] text-[var(--text-muted)]">{photo.label}</div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-[var(--text-faint)]">
                      Select photo {slot + 1}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Photos grid grouped by date */}
      {photos.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-[var(--text-muted)]">No progress photos yet</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">Photos will appear here when submitted via check-in forms</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Array.from(grouped.entries()).map(([date, datePhotos]) => (
            <div key={date}>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">{date}</h3>
              <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
                {datePhotos.map((photo) => {
                  const isSelected = comparePhotos[0]?.id === photo.id || comparePhotos[1]?.id === photo.id;
                  return (
                    <button key={photo.id}
                      onClick={() => compareMode ? toggleCompareSelect(photo) : setSelectedPhoto(photo)}
                      className={`group relative aspect-[3/4] overflow-hidden rounded-xl border transition ${
                        isSelected ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/30" : "border-[var(--border)] hover:border-[var(--accent)]"
                      }`}>
                      <img src={photo.imageUrl} alt="" className="h-full w-full object-cover transition group-hover:scale-105" />
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[var(--bg)]/80 to-transparent p-2">
                        <div className="text-[10px] text-[var(--text-secondary)]">{photo.label}</div>
                      </div>
                      {compareMode && isSelected && (
                        <div className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-white">
                          {comparePhotos[0]?.id === photo.id ? "1" : "2"}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox modal */}
      {selectedPhoto && !compareMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg)]/90 backdrop-blur-sm" onClick={() => setSelectedPhoto(null)}>
          <div className="relative max-h-[90vh] max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setSelectedPhoto(null)}
              className="absolute -top-10 right-0 rounded-lg p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)]">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <img src={selectedPhoto.imageUrl} alt="" className="max-h-[85vh] rounded-xl object-contain" />
            <div className="mt-3 text-center">
              <div className="text-sm font-medium text-[var(--text-primary)]">{formatDate(selectedPhoto.date)}</div>
              <div className="text-xs text-[var(--text-muted)]">{selectedPhoto.label}</div>
            </div>
            {/* Navigate between photos */}
            <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 flex justify-between px-2 pointer-events-none">
              {(() => {
                const idx = photos.findIndex(p => p.id === selectedPhoto.id);
                return (
                  <>
                    {idx > 0 && (
                      <button onClick={(e) => { e.stopPropagation(); setSelectedPhoto(photos[idx - 1]); }}
                        className="pointer-events-auto rounded-full bg-[var(--bg-card)]/80 p-2 text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition">
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                      </button>
                    )}
                    <div />
                    {idx < photos.length - 1 && (
                      <button onClick={(e) => { e.stopPropagation(); setSelectedPhoto(photos[idx + 1]); }}
                        className="pointer-events-auto rounded-full bg-[var(--bg-card)]/80 p-2 text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition">
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
