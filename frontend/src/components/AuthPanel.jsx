import PulseLine from "./PulseLine.jsx";

// Each row starts its heartbeat at a different moment so the lines never move in unison.
const ROWS = [
  { top: "6%", delay: "0s", opacity: 0.3 },
  { top: "24%", delay: "-1.4s", opacity: 0.5 },
  { top: "42%", delay: "-2.8s", opacity: 0.95 },
  { top: "60%", delay: "-0.7s", opacity: 0.5 },
  { top: "78%", delay: "-3.6s", opacity: 0.3 },
];

export default function AuthPanel({ title, children }) {
  return (
    <aside className="relative hidden overflow-hidden bg-primary text-primary-content lg:flex lg:flex-col lg:justify-end">
      <div className="absolute inset-0" aria-hidden="true">
        {ROWS.map((row) => (
          <PulseLine
            key={row.top}
            className="absolute left-0 h-24 w-full"
            style={{ top: row.top, opacity: row.opacity, "--pulse-delay": row.delay }}
            strokeWidth={2.5}
          />
        ))}
      </div>

      <div className="relative max-w-md p-12">
        <h2 className="font-display text-4xl font-bold leading-tight">{title}</h2>
        <p className="mt-3 text-lg opacity-90">{children}</p>
      </div>
    </aside>
  );
}
