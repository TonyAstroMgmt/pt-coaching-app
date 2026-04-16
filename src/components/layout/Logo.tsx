export default function Logo({ className = "h-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 40" className={className} xmlns="http://www.w3.org/2000/svg">
      <circle cx="20" cy="20" r="15" fill="none" stroke="var(--accent)" strokeWidth="1.5" opacity="0.4" />
      <path d="M24 8 L14 21 L20 21 L16 32 L26 19 L20 19 Z" fill="var(--accent)" />
      <text x="44" y="28" fontFamily="Arial, Helvetica, sans-serif" fontWeight="800" fontSize="26" letterSpacing="-0.5">
        <tspan fill="var(--accent)">Coach</tspan><tspan fill="var(--text-primary)">ify</tspan>
      </text>
    </svg>
  );
}
