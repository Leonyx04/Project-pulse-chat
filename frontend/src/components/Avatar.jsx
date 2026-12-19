const initialsOf = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "?";

export default function Avatar({ user, size = "size-10", textSize = "text-sm", online = false }) {
  return (
    <div className={`relative shrink-0 ${size}`}>
      {user?.profilePic ? (
        <img src={user.profilePic} alt="" className="size-full rounded-full object-cover" />
      ) : (
        <div
          className={`grid size-full place-items-center rounded-full bg-primary/15 font-display font-semibold text-primary ${textSize}`}
          aria-hidden="true"
        >
          {initialsOf(user?.fullName)}
        </div>
      )}
      {online && (
        <span className="presence-dot absolute bottom-0 right-0 size-3 rounded-full bg-success ring-2 ring-base-100" />
      )}
    </div>
  );
}
