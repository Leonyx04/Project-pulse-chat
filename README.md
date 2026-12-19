# Pulse: Realtime Chat App



Pulse is a full-stack chat application where people sign up, find each other and talk instantly. Messages arrive in realtime over WebSockets, and you can see who is online at any moment.

## Features

- **Instant messaging** powered by Socket.io, with unread counts for conversations you are not viewing
- **Live online status** for every contact, correct across multiple open tabs
- **Secure accounts** with JWT sessions stored in HTTP-only cookies and bcrypt-hashed passwords
- **Image sharing** in chats and profile photos, hosted on Cloudinary
- **Contact search** and an online-only filter
- **Responsive layout** that switches between a two-pane view and a single-pane mobile view
- **34 themes**, including the custom Pulse and Pulse night, saved per device
- **Clear error messages** that say what is wrong (server not running, database not connected) and how to fix it

## Tech Stack

| Layer    | Technology                                     |
| -------- | ---------------------------------------------- |
| Frontend | React 18, Vite, Tailwind CSS, DaisyUI, Zustand |
| Backend  | Node.js, Express, Socket.io                    |
| Database | MongoDB with Mongoose                          |
| Auth     | JSON Web Tokens, bcryptjs                      |
| Media    | Cloudinary                                     |

## Quick Start

You need Node.js 18 or newer. Nothing else: no database to install, no accounts to create, no `.env` file.

```shell
git clone https://github.com/Leonyx04/pulse-chat.git
cd pulse-chat

npm run setup   # installs the backend and frontend
npm run dev     # starts the API and the web app together
```

Open http://localhost:5173 and create an account. To try the chat, sign up a second account in a private window.

In development, when no database address is configured, Pulse starts its own MongoDB and keeps the data in `backend/.data`. The **first run downloads MongoDB** (a few hundred MB, one time only), so the first start takes a little while. Delete `backend/.data` any time to start fresh.

Two things are optional:

- **Image uploads** (profile photos and image messages) need a free [Cloudinary](https://cloudinary.com) account. Everything else works without it.
- **Your own database** instead of the built-in one. See below.

## Using Your Own Database

Put the connection string in `backend/.env` (copy `backend/.env.example` to `backend/.env` first).

**MongoDB Atlas (free, hosted)**

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, add a user with a password. Avoid special characters in the password, or URL-encode them.
3. Under **Network Access**, add your IP address. For development you can allow `0.0.0.0/0`.
4. Click **Connect, Drivers** and copy the connection string.
5. Replace `<password>` (without the `< >`) with your password, and add the database name before the `?`, for example:

```
MONGODB_URI=mongodb+srv://myuser:mypassword@cluster0.abcde.mongodb.net/pulse-chat?retryWrites=true&w=majority
```

**MongoDB on your computer**

```
MONGODB_URI=mongodb://127.0.0.1:27017/pulse-chat
```

If you use Docker: `docker run -d --name pulse-mongo -p 27017:27017 mongo:7`

When the database cannot be reached, the server keeps running, explains the problem in its terminal with a suggested fix, and retries by itself. You do not need to restart it once the problem is solved.

## Configuration

All settings live in `backend/.env` and all of them are optional in development.

| Variable                                             | Description                                                                      |
| ---------------------------------------------------- | -------------------------------------------------------------------------------- |
| `MONGODB_URI`                                        | MongoDB connection string. Empty means the built-in dev database. **Required in production** |
| `JWT_SECRET`                                         | Secret that signs sessions. Generated automatically in development. **Required in production** |
| `PORT`                                               | Port the server listens on (default 5001)                                        |
| `NODE_ENV`                                           | `development` or `production`                                                    |
| `CLIENT_URL`                                         | Where the React app runs (default http://localhost:5173)                         |
| `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET` | Cloudinary credentials for image uploads                                         |

## Troubleshooting

| What you see | What it means | What to do |
| ------------ | ------------- | ---------- |
| "Can’t reach the server" | The backend is not running | Run `npm run dev`, then read the `[api]` lines in the terminal for errors |
| "The database isn’t connected" | The backend is running but cannot reach MongoDB | Read the `How to fix it` line in the terminal. It retries by itself every few seconds |
| `Port 5001 is already in use` | Another program uses that port | Close it, or set a different `PORT` in `backend/.env` and `VITE_API_URL` in `frontend/.env` |
| `querySrv ...` error with Atlas | Your network blocks the DNS lookup Atlas needs | Switch your DNS to `8.8.8.8`, or use Atlas's standard connection string that starts with `mongodb://` |
| `bad auth` or `Authentication failed` | Wrong username or password in `MONGODB_URI` | Check them. URL-encode special characters in the password |
| Atlas "Server selection timed out" | Your IP is not allowed | Add it under Network Access in Atlas |
| First start is slow | The built-in database is downloading MongoDB | Wait for it once. It needs an internet connection the first time |
| Photo or image upload fails | Cloudinary is not configured | Add the three `CLOUDINARY_` values to `backend/.env` |

## Production Build

```shell
npm run build   # installs dependencies and builds the frontend
npm start       # starts the server
```

In production you must provide `MONGODB_URI` and `JWT_SECRET`. With `NODE_ENV=production` the Express server also serves the built frontend, so the whole app runs from a single service and a single origin. Set the variables from `backend/.env` in your hosting dashboard. `GET /api/health` reports whether the database is connected.

## Scripts

| Command                | What it does                                              |
| ---------------------- | --------------------------------------------------------- |
| `npm run setup`        | Install backend and frontend dependencies                 |
| `npm run dev`          | Run the API and the web app together                      |
| `npm run dev:backend`  | Run only the server, with auto-reload                     |
| `npm run dev:frontend` | Run only the Vite dev server                              |
| `npm run build`        | Install dependencies and build the client for production  |
| `npm start`            | Start the server (production)                             |

## Project Structure

```
pulse-chat/
├── backend/
│   ├── .data/             Built-in dev database and secret (created automatically, git-ignored)
│   └── src/
│       ├── controllers/   Request handlers for auth and messages
│       ├── lib/           Socket.io, database, Cloudinary and helpers
│       ├── middleware/    Session check and database guard
│       ├── models/        Mongoose schemas (User, Message)
│       ├── routes/        Express routers
│       ├── app.js         Express app setup
│       └── index.js       Server entry point
├── frontend/
│   └── src/
│       ├── components/    Sidebar, chat view, message input, shared UI
│       ├── pages/         Home, login, sign up, profile, settings
│       ├── store/         Zustand stores for auth, chat and theme
│       ├── lib/           Axios instance and helpers
│       └── constants/     Theme list
├── scripts/dev.mjs        Runs the API and the web app together
└── package.json           Root scripts
```

## API

All routes are under `/api`. Routes marked 🔒 need a logged-in session.

| Method | Route                   | Description                                       |
| ------ | ----------------------- | ------------------------------------------------- |
| POST   | `/auth/signup`          | Create an account and start a session             |
| POST   | `/auth/login`           | Log in                                            |
| POST   | `/auth/logout`          | End the session                                   |
| GET    | `/auth/check` 🔒        | Return the current user                           |
| PUT    | `/auth/profile` 🔒      | Update the profile photo (base64 image)           |
| GET    | `/messages/users` 🔒    | List other users for the contacts sidebar         |
| GET    | `/messages/:id` 🔒      | Latest 200 messages with one user                 |
| POST   | `/messages/send/:id` 🔒 | Send text and/or an image to one user             |
| GET    | `/health`               | Server and database status                        |

### Realtime events

Sockets authenticate with the same session cookie, so a client cannot claim to be someone else.

| Event            | Direction        | Payload                               |
| ---------------- | ---------------- | ------------------------------------- |
| `getOnlineUsers` | server to client | Array of online user ids              |
| `newMessage`     | server to client | The message that was just sent to you |

## License

Released under the [MIT License](LICENSE).
