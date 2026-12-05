# Susu Circle

A full-stack MERN application for managing savings groups (susu circles), where members contribute regularly and take turns receiving the pot.

![Susu Circle screenshot](docs/screenshot.svg)

## Features

- **Authentication (`AuthContext` + JWT)**: Register, log in, and log out. Axios automatically attaches the `Bearer` token on outgoing requests and clears auth on `401` responses.
- **Protected Routes (`ProtectedRoute`)**: `/groups/mine` and `/groups/new` require authentication and redirect unauthenticated visitors to `/login`.
- **Pages**:
  - **Home (`/`)**: Overview stats across all groups.
  - **Groups (`/groups`)**: Searchable, sortable, paginated list of all savings groups.
  - **My Groups (`/groups/mine`)**: Groups owned by the signed-in user.
  - **New Group (`/groups/new`)**: Form to create a new susu group.
  - **Group Detail (`/groups/:id`)**: View members, payout order, contribution history, add members, and **Add contribution** form.
- **Owner-Only Controls**: **Edit group** and **Delete group** buttons appear only for the group owner and are enforced on the server with `403 Forbidden`.
- **Resilient UI States**: Loading, error (with **Try again**), and empty states on every list page and section.

## Repository Structure

```text
.
├── .gitignore
├── README.md
├── docs/
│   └── screenshot.svg
├── client/                 # React + Vite + Tailwind CSS v4 frontend
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── api.js          # Axios instance, token & 401 interceptors
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── components/
│       │   ├── ProtectedRoute.jsx
│       │   └── ...
│       └── pages/
└── server/                 # Express + Mongoose + MongoDB REST API
    ├── .env.example
    ├── package.json
    ├── seed.js
    ├── server.js
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── test/
    └── utils/
```

## Setup Steps

### 1. Backend (`server/`)

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env` with your MongoDB connection string, JWT secret, and client origin:

```env
PORT=4000
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace-with-a-long-random-secret
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/susu-circle?retryWrites=true&w=majority
```

(Optional) Seed sample users, groups, members, and contributions:

```bash
npm run seed
```

Start the API server:

```bash
npm run dev
```

### 2. Frontend (`client/`)

Open a second terminal:

```bash
cd client
npm install
cp .env.example .env
```

Ensure `client/.env` points to your running API server:

```env
VITE_API_URL=http://localhost:4000
```

Start the React app:

```bash
npm run dev
```

Open the URL printed by Vite (by default `http://localhost:5173`).

## Test Login

After running `npm run seed` in `server/` (or registering this account via `/login`):

- **Email**: `ama@susu.test`
- **Password**: `password123`

## Scripts

| Folder | Command | Purpose |
| --- | --- | --- |
| `server/` | `npm run dev` | Start Express API with watch mode |
| `server/` | `npm run seed` | Seed demo users, groups, members, and contributions |
| `server/` | `npm test` | Run API tests |
| `client/` | `npm run dev` | Start Vite dev server |
| `client/` | `npm run build` | Build production bundle |
| `client/` | `npm run lint` | Run `oxlint` |
| `client/` | `npm test` | Run client unit tests |
