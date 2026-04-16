import ProgramForm from "@/components/programs/ProgramForm";

export default function NewProgramPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold text-[var(--text-primary)]">Create Program</h1>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
        <ProgramForm />
      </div>
    </div>
  );
}
