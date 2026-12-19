export default function Logo({ className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg viewBox="0 0 64 64" className="size-8" aria-hidden="true">
        <rect width="64" height="64" rx="14" className="fill-primary" />
        <rect x="12" y="12" width="40" height="30" rx="8" className="fill-primary-content" />
        <path d="M22 42v10l10-10z" className="fill-primary-content" />
        <path
          d="M19 27h6l3-8 6 16 3-8h8"
          fill="none"
          className="stroke-primary"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-display text-xl font-bold tracking-tight">Pulse</span>
    </span>
  );
}
