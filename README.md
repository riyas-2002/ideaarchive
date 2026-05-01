# Idea Archive

A creative idea management system built with the MERN stack.  
Store, organize, archive, and revive your best ideas — nothing gets lost.

---

## Tech Stack

**Backend:** Node.js · Express · MongoDB · Mongoose · JWT · bcryptjs  
**Frontend:** React · Vite · Zustand · React Hook Form · Zod · Framer Motion · Recharts

---

## Project Structure

```
idea-archive/
├── client/               # React frontend (Vite)
│   └── src/
│       ├── components/   # Reusable UI + layout components
│       ├── pages/        # Route-level page components
│       ├── hooks/        # Custom React hooks
│       ├── services/     # Axios API layer
│       ├── store/        # Zustand state stores
│       └── styles/       # Global CSS design system
│
├── server/               # Express backend
│   ├── controllers/      # Route handlers
│   ├── models/           # Mongoose schemas
│   ├── routes/           # Express route definitions
│   ├── middleware/       # Auth + error middleware
│   └── config/           # DB connection
│
└── .env.example
```

---

## Getting Started

### 1. Clone and configure environment

```bash
git clone <repo>
cd idea-archive
cp .env.example server/.env
# Edit server/.env with your MongoDB URI and JWT secret
```

### 2. Install dependencies

```bash
# Backend
cd server && npm install

# Frontend
cd ../client && npm install
```

### 3. Run the development servers

```bash
# Terminal 1 – Backend (port 5000)
cd server && npm run dev

# Terminal 2 – Frontend (port 5173)
cd client && npm run dev
```

### 4. Open the app

Visit **http://localhost:5173**

---

## Features

| Feature | Description |
|---|---|
| Auth | Register, login, JWT session, bcrypt password hashing |
| Ideas | Create · Edit · Delete · Filter by category/status/search |
| Archive | Soft-archive ideas instead of deleting |
| Revival | Restore archived ideas back to active list |
| Inspiration | Random archived idea surfaced on demand |
| Analytics | Dashboard charts: ideas by status and category |
| Admin Panel | User management + system-wide analytics |

---

## API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login and get JWT |
| GET  | `/api/auth/me` | Get current user |

### Ideas (protected)
| Method | Route | Description |
|--------|-------|-------------|
| GET    | `/api/ideas` | Get all active ideas (filterable) |
| POST   | `/api/ideas` | Create idea |
| PUT    | `/api/ideas/:id` | Update idea |
| DELETE | `/api/ideas/:id` | Delete idea |
| GET    | `/api/ideas/stats` | Get idea statistics |

### Archive (protected)
| Method | Route | Description |
|--------|-------|-------------|
| GET  | `/api/archive` | Get archived ideas |
| POST | `/api/archive/:id` | Archive an idea |
| PUT  | `/api/archive/:id/revive` | Revive archived idea |
| GET  | `/api/archive/inspiration` | Random archived idea |
| GET  | `/api/archive/public` | Public archived ideas (guest) |

### Admin (admin only)
| Method | Route | Description |
|--------|-------|-------------|
| GET    | `/api/admin/users` | All users |
| DELETE | `/api/admin/users/:id` | Delete user |
| GET    | `/api/admin/analytics` | System analytics |

---

## Create Admin User

Use MongoDB shell or Compass to set a user's role to `"admin"`:

```js
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for JWT signing |
| `PORT` | Server port (default: 5000) |
| `NODE_ENV` | `development` or `production` |
| `CLIENT_URL` | Frontend URL for CORS |
