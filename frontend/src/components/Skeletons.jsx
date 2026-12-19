export function SidebarSkeleton() {
  return (
    <ul className="space-y-1 p-2" aria-label="Loading contacts">
      {Array.from({ length: 7 }, (_, i) => (
        <li key={i} className="flex items-center gap-3 p-2">
          <div className="skeleton size-10 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-3.5 w-32" />
            <div className="skeleton h-3 w-14" />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function MessageSkeleton() {
  return (
    <div className="space-y-4 p-4" aria-label="Loading messages">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className={`chat ${i % 2 === 0 ? "chat-start" : "chat-end"}`}>
          <div className="skeleton h-14 w-44 rounded-2xl sm:w-56" />
        </div>
      ))}
    </div>
  );
}
