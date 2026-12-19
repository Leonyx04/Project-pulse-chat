// The heartbeat line used across the app. pathLength normalises the stroke so the
// draw animation looks the same at any size. Set --pulse-delay on a parent or via
// the style prop to stagger several lines.
export default function PulseLine({ className = "", style, animate = true, strokeWidth = 3 }) {
  return (
    <svg
      viewBox="0 0 800 120"
      preserveAspectRatio="none"
      className={className}
      style={style}
      fill="none"
      aria-hidden="true"
    >
      <path
        pathLength="600"
        d="M0 60H220L240 52L260 68L285 14L315 106L340 40L355 60H800"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        className={animate ? "pulse-line" : ""}
      />
    </svg>
  );
}
