import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import Avatar from "./Avatar.jsx";
import { SidebarSkeleton } from "./Skeletons.jsx";
import { useAuthStore } from "../store/useAuthStore.js";
import { useChatStore } from "../store/useChatStore.js";

export default function Sidebar({ className = "" }) {
  const users = useChatStore((s) => s.users);
  const unread = useChatStore((s) => s.unread);
  const selectedUser = useChatStore((s) => s.selectedUser);
  const isUsersLoading = useChatStore((s) => s.isUsersLoading);
  const getUsers = useChatStore((s) => s.getUsers);
  const selectUser = useChatStore((s) => s.selectUser);
  const onlineUsers = useAuthStore((s) => s.onlineUsers);

  const [query, setQuery] = useState("");
  const [onlineOnly, setOnlineOnly] = useState(false);

  useEffect(() => {
    getUsers();
  }, [getUsers]);

  const onlineCount = users.filter((user) => onlineUsers.includes(user._id)).length;

  const visibleUsers = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return users.filter(
      (user) =>
        (!onlineOnly || onlineUsers.includes(user._id)) &&
        (!needle || user.fullName.toLowerCase().includes(needle))
    );
  }, [users, onlineUsers, onlineOnly, query]);

  let emptyMessage = null;
  if (!isUsersLoading && visibleUsers.length === 0) {
    if (users.length === 0) emptyMessage = "No one else has joined yet. Invite a friend to sign up.";
    else if (onlineOnly && !query.trim()) emptyMessage = "Nobody is online right now.";
    else emptyMessage = "No contacts match your search.";
  }

  return (
    <aside className={`w-full shrink-0 flex-col border-r border-base-300 bg-base-100 lg:w-80 ${className}`}>
      <div className="space-y-3 border-b border-base-300 p-4">
        <h1 className="text-xl font-bold">Messages</h1>

        <label className="input input-bordered input-sm flex items-center gap-2">
          <Search className="size-4 opacity-60" aria-hidden="true" />
          <input
            type="search"
            className="grow"
            placeholder="Search contacts"
            aria-label="Search contacts"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>

        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="checkbox checkbox-sm checkbox-primary"
            checked={onlineOnly}
            onChange={(e) => setOnlineOnly(e.target.checked)}
          />
          <span>Show online only</span>
          <span className="text-base-content/60">({onlineCount} online)</span>
        </label>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {isUsersLoading ? (
          <SidebarSkeleton />
        ) : emptyMessage ? (
          <p className="p-6 text-center text-sm text-base-content/70">{emptyMessage}</p>
        ) : (
          <ul className="p-2">
            {visibleUsers.map((user) => {
              const isOnline = onlineUsers.includes(user._id);
              const isSelected = selectedUser?._id === user._id;
              return (
                <li key={user._id}>
                  <button
                    type="button"
                    onClick={() => selectUser(user)}
                    aria-current={isSelected ? "true" : undefined}
                    className={`flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-base-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                      isSelected ? "bg-base-200" : ""
                    }`}
                  >
                    <Avatar user={user} online={isOnline} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{user.fullName}</span>
                      <span className="block text-sm text-base-content/60">
                        {isOnline ? "Online" : "Offline"}
                      </span>
                    </span>
                    {unread[user._id] > 0 && (
                      <span className="badge badge-accent badge-sm font-semibold">
                        <span className="sr-only">Unread messages: </span>
                        {unread[user._id]}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
