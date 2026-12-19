# Pulse: Frontend

The React client for Pulse, built with Vite.

## Stack

- React 18 and React Router
- Zustand for state management (auth, chat and theme stores)
- Tailwind CSS with DaisyUI components and themes
- Axios for HTTP requests and `socket.io-client` for realtime events
- `react-hot-toast` for notifications and `lucide-react` for icons

## Scripts

Run these from the `frontend` folder:

| Command           | Description                          |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the dev server with HMR        |
| `npm run build`   | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint`    | Lint the codebase with ESLint        |

## Configuration

In development the app calls the API on port 5001 of the same host the page was opened on (`localhost` or `127.0.0.1`). In production it uses the same origin as the page. Set `VITE_API_URL` (see `.env.example`) to point somewhere else.

If the server or its database cannot be reached, the login and sign-up pages show a notice explaining what is wrong, with a button to check again.

## Themes

Themes are defined in `tailwind.config.js` under `daisyui.themes`. Pulse and Pulse night are custom themes; the rest come with DaisyUI. When you add or remove one, update the list in `src/constants/index.js` too so it shows up on the Settings page.

## Layout

On large screens the contacts list and the open conversation sit side by side. On small screens only one shows at a time, and the back button in the conversation header returns to the list.
