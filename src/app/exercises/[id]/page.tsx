"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ExerciseData } from "@/types";
import ExerciseForm from "@/components/exercises/ExerciseForm";

function getYouTubeEmbedUrl(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

export default function ExerciseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [exercise, setExercise] = useState<ExerciseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    fetch(`/api/exercises/${params.id}`).then((r) => r.json()).then((data) => {
      setExercise(data);
      setLoading(false);
    });
  }, [params.id]);

  async function handleDelete() {
    if (!confirm("Delete this exercise?")) return;
    await fetch(`/api/exercises/${params.id}`, { method: "DELETE" });
    router.push("/exercises");
  }

  if (loading) return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="h-64 animate-pulse rounded-xl bg-[var(--bg-surface)]" />
    </div>
  );

  if (!exercise) return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center">
      <p className="text-lg text-[var(--text-muted)]">Exercise not found.</p>
      <Link href="/exercises" className="mt-4 inline-block text-sm text-[var(--accent-text)]">&larr; Back</Link>
    </div>
  );

  // Edit mode
  if (editing) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <button onClick={() => setEditing(false)} className="mb-4 inline-block text-sm text-[var(--text-muted)] hover:text-[var(--accent-text)]">
          &larr; Cancel editing
        </button>
        <h1 className="mb-6 text-3xl font-bold text-[var(--text-primary)]">Edit Exercise</h1>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
          <ExerciseForm
            initialData={{
              id: exercise.id,
              name: exercise.name,
              description: exercise.description ?? "",
              videoUrl: exercise.videoUrl ?? "",
              videoFile: exercise.videoFile ?? "",
              tags: exercise.tags,
            }}
            onSuccess={async () => {
              // Re-fetch the updated exercise and exit edit mode
              const res = await fetch(`/api/exercises/${params.id}`);
              if (res.ok) setExercise(await res.json());
              setEditing(false);
            }}
          />
        </div>
      </div>
    );
  }

  const embedUrl = exercise.videoUrl ? getYouTubeEmbedUrl(exercise.videoUrl) : null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/exercises" className="mb-4 inline-block text-sm text-[var(--text-muted)] hover:text-[var(--accent-text)]">
        &larr; Back to exercises
      </Link>

      {/* Video */}
      {embedUrl && (
        <div className="mb-6 aspect-video overflow-hidden rounded-xl">
          <iframe src={embedUrl} className="h-full w-full" allowFullScreen
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" />
        </div>
      )}
      {!embedUrl && exercise.videoUrl && (
        <div className="mb-6 rounded-xl bg-[var(--bg-surface)] p-4">
          <a href={exercise.videoUrl} target="_blank" rel="noopener noreferrer" className="text-[var(--accent-text)] hover:underline">
            Watch Video &rarr;
          </a>
        </div>
      )}
      {exercise.videoFile && (
        <div className="mb-6 aspect-video overflow-hidden rounded-xl">
          <video src={exercise.videoFile} controls className="h-full w-full" />
        </div>
      )}

      <div className="flex items-start justify-between">
        <h1 className="text-3xl font-bold text-[var(--text-primary)]">{exercise.name}</h1>
        <div className="flex gap-3">
          <button onClick={() => setEditing(true)}
            className="rounded-lg border border-[var(--border)] px-4 py-1.5 text-sm text-[var(--accent-text)] transition hover:bg-[var(--accent)]/10">
            Edit
          </button>
          <button onClick={handleDelete} className="text-sm text-red-400 hover:text-red-300">Delete</button>
        </div>
      </div>

      {exercise.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {exercise.tags.map((tag) => (
            <span key={tag} className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium capitalize text-[var(--accent-text)]">
              {tag}
            </span>
          ))}
        </div>
      )}

      {exercise.description && (
        <div className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5">
          <h2 className="mb-2 text-sm font-medium uppercase tracking-wide text-[var(--text-muted)]">Description</h2>
          <p className="whitespace-pre-wrap text-[var(--text-secondary)]">{exercise.description}</p>
        </div>
      )}
    </div>
  );
}
