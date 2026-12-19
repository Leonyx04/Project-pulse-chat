import { create } from "zustand";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import { API_URL, axiosInstance, getErrorMessage } from "../lib/axios.js";

export const useAuthStore = create((set, get) => ({
  authUser: null,
  isCheckingAuth: true,
  serverIssue: null,
  isSigningUp: false,
  isLoggingIn: false,
  isUpdatingProfile: false,
  onlineUsers: [],
  socket: null,

  checkAuth: async () => {
    try {
      const res = await axiosInstance.get("/auth/check");
      set({ authUser: res.data, serverIssue: null });
      get().connectSocket();
    } catch (error) {
      // 401 just means "not logged in". Anything else (server down, database
      // not connected) is worth telling the person about.
      set({
        authUser: null,
        serverIssue: error.response?.status === 401 ? null : getErrorMessage(error),
      });
    } finally {
      set({ isCheckingAuth: false });
    }
  },

  signup: async (data) => {
    set({ isSigningUp: true });
    try {
      const res = await axiosInstance.post("/auth/signup", data);
      set({ authUser: res.data, serverIssue: null });
      get().connectSocket();
      toast.success("Account created");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      set({ isSigningUp: false });
    }
  },

  login: async (data) => {
    set({ isLoggingIn: true });
    try {
      const res = await axiosInstance.post("/auth/login", data);
      set({ authUser: res.data, serverIssue: null });
      get().connectSocket();
      toast.success("Logged in");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      set({ isLoggingIn: false });
    }
  },

  logout: async () => {
    try {
      await axiosInstance.post("/auth/logout");
      get().disconnectSocket();
      set({ authUser: null });
      toast.success("Logged out");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  },

  updateProfile: async (data) => {
    set({ isUpdatingProfile: true });
    try {
      const res = await axiosInstance.put("/auth/profile", data);
      set({ authUser: res.data });
      toast.success("Profile photo updated");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      set({ isUpdatingProfile: false });
    }
  },

  connectSocket: () => {
    if (!get().authUser || get().socket) return;

    // The server reads the session cookie to know who this is.
    const socket = io(API_URL || undefined, { withCredentials: true });
    socket.on("getOnlineUsers", (userIds) => set({ onlineUsers: userIds }));
    set({ socket });
  },

  disconnectSocket: () => {
    get().socket?.disconnect();
    set({ socket: null, onlineUsers: [] });
  },
}));
