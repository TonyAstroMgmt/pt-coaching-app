export default function Footer() {
  return (
    <footer className="border-t border-[var(--border)] py-8">
      <div className="mx-auto max-w-7xl px-4 text-center text-sm text-[var(--text-faint)]">
        &copy; {new Date().getFullYear()} Coachify. All rights reserved.
      </div>
    </footer>
  );
}
