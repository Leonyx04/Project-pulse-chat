import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance, getErrorMessage } from "../lib/axios.js";
import { useAuthStore } from "./useAuthStore.js";

export const useChatStore = create((set, get) => ({
  users: [],
  messages: [],
  selectedUser: null,
  unread: {},
  isUsersLoading: false,
  isMessagesLoading: false,
  isSending: false,

  getUsers: async () => {
    set({ isUsersLoading: true });
    try {
      const res = await axiosInstance.get("/messages/users");
      set({ users: res.data });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      set({ isUsersLoading: false });
    }
  },

  getMessages: async (userId) => {
    set({ isMessagesLoading: true, messages: [] });
    try {
      const res = await axiosInstance.get(`/messages/${userId}`);
      // Ignore the response if the person already opened someone else.
      if (get().selectedUser?._id === userId) set({ messages: res.data });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      if (get().selectedUser?._id === userId) set({ isMessagesLoading: false });
    }
  },

  sendMessage: async (payload) => {
    const receiver = get().selectedUser;
    if (!receiver) return false;

    set({ isSending: true });
    try {
      const res = await axiosInstance.post(`/messages/send/${receiver._id}`, payload);
      if (get().selectedUser?._id === receiver._id) {
        set((state) => ({ messages: [...state.messages, res.data] }));
      }
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error));
      return false;
    } finally {
      set({ isSending: false });
    }
  },

  selectUser: (user) => {
    set((state) => {
      const unread = { ...state.unread };
      if (user) delete unread[user._id];
      return { selectedUser: user, unread };
    });
  },

  subscribeToMessages: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket) return;

    socket.off("newMessage");
    socket.on("newMessage", (message) => {
      const { selectedUser, users, getUsers } = get();

      if (selectedUser && message.senderId === selectedUser._id) {
        set((state) => ({ messages: [...state.messages, message] }));
        return;
      }
      set((state) => ({
        unread: { ...state.unread, [message.senderId]: (state.unread[message.senderId] || 0) + 1 },
      }));
      // Someone who signed up after the list loaded just wrote to us.
      if (!users.some((user) => user._id === message.senderId)) getUsers();
    });
  },

  unsubscribeFromMessages: () => {
    useAuthStore.getState().socket?.off("newMessage");
  },

  reset: () => set({ users: [], messages: [], selectedUser: null, unread: {} }),
}));

// Clear conversations when the person logs out so the next account starts clean.
useAuthStore.subscribe((state, previous) => {
  if (previous.authUser && !state.authUser) useChatStore.getState().reset();
});
