import TemplateBuilder from "@/components/check-ins/TemplateBuilder";

export default function NewCheckInTemplatePage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold text-[var(--text-primary)]">Create Check-In Template</h1>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-6">
        <TemplateBuilder />
      </div>
    </div>
  );
}
