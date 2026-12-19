import { useEffect } from "react";
import ChatContainer from "../components/ChatContainer.jsx";
import NoChatSelected from "../components/NoChatSelected.jsx";
import Sidebar from "../components/Sidebar.jsx";
import { useAuthStore } from "../store/useAuthStore.js";
import { useChatStore } from "../store/useChatStore.js";

export default function HomePage() {
  const selectedUser = useChatStore((s) => s.selectedUser);
  const subscribeToMessages = useChatStore((s) => s.subscribeToMessages);
  const unsubscribeFromMessages = useChatStore((s) => s.unsubscribeFromMessages);
  const socket = useAuthStore((s) => s.socket);

  // Listen for incoming messages for as long as the home screen is open,
  // so unread counts keep updating while another chat is selected.
  useEffect(() => {
    subscribeToMessages();
    return unsubscribeFromMessages;
  }, [socket, subscribeToMessages, unsubscribeFromMessages]);

  // On small screens only one pane shows at a time.
  return (
    <div className="flex h-full">
      <Sidebar className={selectedUser ? "hidden lg:flex" : "flex"} />
      <section className={`min-w-0 flex-1 flex-col ${selectedUser ? "flex" : "hidden lg:flex"}`}>
        {selectedUser ? <ChatContainer /> : <NoChatSelected />}
      </section>
    </div>
  );
}
