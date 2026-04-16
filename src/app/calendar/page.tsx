import CoachCalendar from "@/components/CoachCalendar";

export default function CalendarPage() {
  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Calendar</h1>
        <p className="text-sm text-[var(--text-muted)]">Manage your in-person sessions</p>
      </div>
      <CoachCalendar />
    </div>
  );
}
