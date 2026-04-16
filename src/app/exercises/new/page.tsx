import ExerciseForm from "@/components/exercises/ExerciseForm";

export default function NewExercisePage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold text-[var(--text-primary)]">Add Exercise</h1>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
        <ExerciseForm />
      </div>
    </div>
  );
}
