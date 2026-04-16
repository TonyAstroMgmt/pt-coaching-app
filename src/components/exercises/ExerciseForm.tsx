"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const MUSCLE_TAGS = [
  "chest", "back", "shoulders", "biceps", "triceps", "forearms",
  "quads", "hamstrings", "glutes", "calves", "core", "full body",
];

const TYPE_TAGS = ["compound", "isolation", "cardio", "stretching"];

type ExerciseFormProps = {
  initialData?: {
    id?: string;
    name: string;
    description: string;
    videoUrl: string;
    videoFile: string;
    tags: string[];
  };
  onSuccess?: () => void;
};

function getYouTubeEmbedUrl(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

export default function ExerciseForm({ initialData, onSuccess }: ExerciseFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState(initialData?.name ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [videoMode, setVideoMode] = useState<"url" | "upload">(
    initialData?.videoFile ? "upload" : "url"
  );
  const [videoUrl, setVideoUrl] = useState(initialData?.videoUrl ?? "");
  const [videoFilePath, setVideoFilePath] = useState(initialData?.videoFile ?? "");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [tags, setTags] = useState<string[]>(initialData?.tags ?? []);
  const [customTag, setCustomTag] = useState("");

  function toggleTag(tag: string) {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  function addCustomTag() {
    const t = customTag.trim().toLowerCase();
    if (t && !tags.includes(t)) {
      setTags([...tags, t]);
      setCustomTag("");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      let finalVideoFile = videoFilePath;

      if (videoMode === "upload" && videoFile) {
        const formData = new FormData();
        formData.append("file", videoFile);
        const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
        if (!uploadRes.ok) {
          const err = await uploadRes.json();
          throw new Error(err.error || "Failed to upload video");
        }
        const { url } = await uploadRes.json();
        finalVideoFile = url;
      }

      const body = {
        name,
        description,
        videoUrl: videoMode === "url" ? videoUrl : null,
        videoFile: videoMode === "upload" ? finalVideoFile : null,
        tags,
      };

      const url = initialData?.id ? `/api/exercises/${initialData.id}` : "/api/exercises";
      const method = initialData?.id ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to save exercise");
      }

      const exercise = await res.json();
      if (onSuccess) {
        onSuccess();
      } else {
        router.push(`/exercises/${exercise.id}`);
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const inputClass = "w-full rounded-lg border neon-input px-3 py-2";
  const embedUrl = videoMode === "url" && videoUrl ? getYouTubeEmbedUrl(videoUrl) : null;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg bg-red-500/10 p-4 text-sm text-red-400">{error}</div>
      )}

      <div>
        <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Exercise Name *</label>
        <input type="text" required value={name} onChange={(e) => setName(e.target.value)}
          className={inputClass} placeholder="e.g. Barbell Bench Press" />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-[var(--text-secondary)]">Description</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)}
          rows={3} className={inputClass} placeholder="Form cues, tips, variations..." />
      </div>

      {/* Video */}
      <div>
        <label className="mb-2 block text-sm font-medium text-[var(--text-secondary)]">Video</label>
        <div className="mb-3 flex gap-2">
          {(["url", "upload"] as const).map((mode) => (
            <button key={mode} type="button" onClick={() => setVideoMode(mode)}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium transition ${
                videoMode === mode ? "bg-[var(--accent)] text-white" : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--accent-text)]"
              }`}>
              {mode === "url" ? "YouTube / Vimeo URL" : "Upload Video"}
            </button>
          ))}
        </div>

        {videoMode === "url" ? (
          <div>
            <input type="url" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)}
              className={inputClass} placeholder="https://www.youtube.com/watch?v=..." />
            {embedUrl && (
              <div className="mt-3 aspect-video w-full overflow-hidden rounded-lg">
                <iframe src={embedUrl} className="h-full w-full" allowFullScreen
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" />
              </div>
            )}
          </div>
        ) : (
          <div>
            <input type="file" accept="video/mp4,video/webm"
              onChange={(e) => setVideoFile(e.target.files?.[0] ?? null)}
              className="w-full text-sm text-[var(--text-secondary)] file:mr-4 file:rounded-lg file:border-0 file:bg-[var(--accent-soft)] file:px-4 file:py-2 file:text-sm file:font-medium file:text-[var(--accent-text)] hover:file:bg-[var(--accent-soft)]" />
            {videoFilePath && !videoFile && (
              <video src={videoFilePath} controls className="mt-3 w-full rounded-lg" />
            )}
          </div>
        )}
      </div>

      {/* Tags */}
      <div>
        <label className="mb-2 block text-sm font-medium text-[var(--text-secondary)]">Muscle Groups</label>
        <div className="flex flex-wrap gap-2">
          {MUSCLE_TAGS.map((tag) => (
            <button key={tag} type="button" onClick={() => toggleTag(tag)}
              className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition ${
                tags.includes(tag)
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--accent-text)] hover:bg-[var(--bg-hover)]"
              }`}>
              {tag}
            </button>
          ))}
        </div>

        <label className="mb-2 mt-4 block text-sm font-medium text-[var(--text-secondary)]">Exercise Type</label>
        <div className="flex flex-wrap gap-2">
          {TYPE_TAGS.map((tag) => (
            <button key={tag} type="button" onClick={() => toggleTag(tag)}
              className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition ${
                tags.includes(tag)
                  ? "bg-blue-500/100 text-[var(--text-primary)]"
                  : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-blue-400 hover:bg-[var(--bg-hover)]"
              }`}>
              {tag}
            </button>
          ))}
        </div>

        {/* Custom tags */}
        <div className="mt-3 flex gap-2">
          <input type="text" value={customTag} onChange={(e) => setCustomTag(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCustomTag())}
            className="flex-1 rounded-lg border neon-input px-3 py-1.5 text-sm" placeholder="Add custom tag..." />
          <button type="button" onClick={addCustomTag}
            className="rounded-lg bg-[var(--bg-surface)] px-3 py-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--accent-text)]">
            Add
          </button>
        </div>

        {/* Show selected tags */}
        {tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-text)]">
                {tag}
                <button type="button" onClick={() => toggleTag(tag)} className="hover:text-red-400">&times;</button>
              </span>
            ))}
          </div>
        )}
      </div>

      <button type="submit" disabled={loading}
        className="neon-btn w-full rounded-lg py-3 text-sm disabled:opacity-50">
        {loading ? "Saving..." : initialData?.id ? "Update Exercise" : "Add Exercise"}
      </button>
    </form>
  );
}
