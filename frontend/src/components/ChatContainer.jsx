import { Fragment, useEffect, useRef } from "react";
import { ChevronLeft, X } from "lucide-react";
import Avatar from "./Avatar.jsx";
import MessageInput from "./MessageInput.jsx";
import { MessageSkeleton } from "./Skeletons.jsx";
import { formatDayLabel, formatMessageTime, isSameDay } from "../lib/utils.js";
import { useAuthStore } from "../store/useAuthStore.js";
import { useChatStore } from "../store/useChatStore.js";

function ChatHeader() {
  const selectedUser = useChatStore((s) => s.selectedUser);
  const selectUser = useChatStore((s) => s.selectUser);
  const isOnline = useAuthStore((s) => s.onlineUsers.includes(selectedUser._id));

  return (
    <div className="flex items-center gap-3 border-b border-base-300 bg-base-100 px-3 py-3 sm:px-4">
      <button
        type="button"
        onClick={() => selectUser(null)}
        aria-label="Back to contacts"
        className="btn btn-ghost btn-circle btn-sm lg:hidden"
      >
        <ChevronLeft className="size-5" />
      </button>
      <Avatar user={selectedUser} online={isOnline} />
      <div className="min-w-0 flex-1">
        <h2 className="truncate font-semibold leading-tight">{selectedUser.fullName}</h2>
        <p className="text-sm text-base-content/60">{isOnline ? "Online" : "Offline"}</p>
      </div>
      <button
        type="button"
        onClick={() => selectUser(null)}
        aria-label="Close conversation"
        className="btn btn-ghost btn-circle btn-sm hidden lg:inline-flex"
      >
        <X className="size-5" />
      </button>
    </div>
  );
}

export default function ChatContainer() {
  const selectedUser = useChatStore((s) => s.selectedUser);
  const messages = useChatStore((s) => s.messages);
  const isMessagesLoading = useChatStore((s) => s.isMessagesLoading);
  const getMessages = useChatStore((s) => s.getMessages);
  const authUser = useAuthStore((s) => s.authUser);
  const endRef = useRef(null);

  useEffect(() => {
    getMessages(selectedUser._id);
  }, [selectedUser._id, getMessages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const firstName = selectedUser.fullName.split(" ")[0];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ChatHeader />

      <div className="min-h-0 flex-1 overflow-y-auto bg-base-100">
        {isMessagesLoading ? (
          <MessageSkeleton />
        ) : messages.length === 0 ? (
          <p className="p-8 text-center text-base-content/70">
            No messages yet. Say hello to {firstName}.
          </p>
        ) : (
          <div className="space-y-1 p-4">
            {messages.map((message, i) => {
              const isMine = message.senderId === authUser._id;
              const showDay = i === 0 || !isSameDay(messages[i - 1].createdAt, message.createdAt);
              return (
                <Fragment key={message._id}>
                  {showDay && (
                    <p className="py-3 text-center text-xs font-medium text-base-content/60">
                      {formatDayLabel(message.createdAt)}
                    </p>
                  )}
                  <div className={`chat ${isMine ? "chat-end" : "chat-start"}`}>
                    <div className={`chat-bubble flex max-w-[85%] flex-col sm:max-w-md ${isMine ? "chat-bubble-primary" : ""}`}>
                      {message.image && (
                        <a href={message.image} target="_blank" rel="noreferrer" className="mb-2 block">
                          <img
                            src={message.image}
                            alt="Shared in chat"
                            loading="lazy"
                            className="max-h-64 rounded-lg object-cover"
                          />
                        </a>
                      )}
                      {message.text && <p className="whitespace-pre-wrap break-words">{message.text}</p>}
                    </div>
                    <time className="chat-footer mt-1 text-xs opacity-60" dateTime={message.createdAt}>
                      {formatMessageTime(message.createdAt)}
                    </time>
                  </div>
                </Fragment>
              );
            })}
            <div ref={endRef} />
          </div>
        )}
      </div>

      <MessageInput />
    </div>
  );
}
