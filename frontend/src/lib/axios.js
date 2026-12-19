import axios from "axios";

// Development: the API runs on port 5001 of whatever host the page was opened on
// (localhost or 127.0.0.1), so login cookies always stay on the same site.
// Production: the API serves the app, so requests stay on the same origin.
// VITE_API_URL overrides both.
export const API_URL =
  import.meta.env.VITE_API_URL ??
  (import.meta.env.DEV ? `http://${window.location.hostname}:5001` : "");

export const axiosInstance = axios.create({
  baseURL: `${API_URL}/api`,
  withCredentials: true,
});

// No response at all means the server could not be reached.
export function getErrorMessage(error) {
  if (error.response) {
    return (
      error.response.data?.message ||
      `The server returned an error (${error.response.status}). Try again`
    );
  }
  return import.meta.env.DEV
    ? "Can’t reach the server. Start the backend with npm run dev:backend, then try again"
    : "Can’t reach the server. Check your connection and try again";
}
