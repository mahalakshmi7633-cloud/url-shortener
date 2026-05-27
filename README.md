# ⚡ SnapURL — URL Shortener with Analytics

A full-stack URL shortener with click analytics, QR code generation, custom aliases, and link expiry. Built with React, Node.js/Express, and MongoDB.

---

## 📺 Demo Video

> 🎥 [**Watch the Loom / YouTube Demo here**](https://your-video-link-here)  
> *(Replace this link with your Loom or YouTube recording)*

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Client (React SPA)                   │
│  Pages: Home · Login · Signup · Dashboard · Analytics  │
│  State: AuthContext · React Router · Axios              │
└────────────────────────┬────────────────────────────────┘
                         │ REST API (JSON)
                         ▼
┌─────────────────────────────────────────────────────────┐
│                   Backend (Express.js)                  │
│                                                         │
│  POST /api/auth/signup    POST /api/auth/login          │
│  GET  /api/auth/me                                      │
│                                                         │
│  POST   /api/urls          ← Create short URL           │
│  GET    /api/urls          ← List user's URLs           │
│  GET    /api/urls/stats    ← Dashboard summary          │
│  GET    /api/urls/:id/analytics  ← Per-URL analytics    │
│  PUT    /api/urls/:id      ← Update destination URL     │
│  DELETE /api/urls/:id      ← Delete URL                 │
│                                                         │
│  GET /r/:code              ← Redirect (server-side)     │
│                                                         │
│  Middleware: JWT Auth · Rate Limiting · Validation      │
└────────────────────────┬────────────────────────────────┘
                         │ Mongoose ODM
                         ▼
┌─────────────────────────────────────────────────────────┐
│                     MongoDB                             │
│                                                         │
│  Collection: users                                      │
│    _id, name, email, password (bcrypt), timestamps      │
│                                                         │
│  Collection: urls                                       │
│    _id, originalUrl, shortCode, customAlias, user,      │
│    clicks, lastVisited, visits[], expiresAt, isActive   │
│                                                         │
│  visits subdocument:                                    │
│    timestamp, ip, browser, os, device, referer          │
└─────────────────────────────────────────────────────────┘
```

---

## ✅ Features

### Authentication
- [x] User signup with hashed passwords (bcrypt, 12 salt rounds)
- [x] JWT-based login with 7-day token expiry
- [x] Protected dashboard routes
- [x] Each user only manages their own URLs

### URL Shortening
- [x] Submit long URL → get short URL (`/r/:code`)
- [x] Unique 7-character short codes via `nanoid`
- [x] Custom alias support (`/r/my-custom-link`)
- [x] Server-side redirect (301) for real tracking
- [x] Input validation (must be valid http/https URL)
- [x] Optional expiry date

### Dashboard
- [x] View all short URLs with pagination and search
- [x] Original URL, short URL, created date, total clicks
- [x] Copy to clipboard button
- [x] Delete URL
- [x] Edit destination URL
- [x] QR code per link (downloadable)

### Analytics
- [x] Total click count
- [x] Last visited timestamp
- [x] Recent visit history (last 20 visits)
- [x] Daily click trend chart (30 days, area chart)
- [x] Browser breakdown (pie chart)
- [x] OS breakdown (pie chart)
- [x] Device type tracking

### Bonus Features
- [x] Custom alias for short URL
- [x] QR code generation per link
- [x] Expiry date for links
- [x] Browser / OS / device analytics
- [x] Daily click trend charts
- [x] Edit destination URL

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- npm or yarn

### Option A: Manual Setup (Recommended for development)

**1. Clone the repository**
```bash
git clone https://github.com/YOUR_USERNAME/url-shortener.git
cd url-shortener
```

**2. Backend setup**
```bash
cd backend
cp .env.example .env
# Edit .env — set MONGODB_URI and JWT_SECRET at minimum
npm install
npm run dev
```

**3. Frontend setup** (in a separate terminal)
```bash
cd frontend
cp .env.example .env
# Edit .env if backend runs on a different port
npm install
npm start
```

App runs at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Redirect endpoint: http://localhost:5000/r/:code

### Option B: Docker Compose

```bash
git clone https://github.com/YOUR_USERNAME/url-shortener.git
cd url-shortener
docker-compose up --build
```

- Frontend: http://localhost:3000
- Backend: http://localhost:5000

---

## 🔐 Environment Variables

### Backend (`backend/.env`)
| Variable | Description | Default |
|---|---|---|
| `PORT` | Server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/urlshortener` |
| `JWT_SECRET` | Secret for signing JWT tokens | **required** |
| `JWT_EXPIRES_IN` | JWT expiry | `7d` |
| `BASE_URL` | Base URL for short links | `http://localhost:5000` |
| `FRONTEND_URL` | Frontend origin (for CORS) | `http://localhost:3000` |

### Frontend (`frontend/.env`)
| Variable | Description | Default |
|---|---|---|
| `REACT_APP_API_URL` | Backend API base URL | `http://localhost:5000/api` |
| `REACT_APP_BASE_URL` | For constructing short URLs in UI | `http://localhost:5000` |

---

## 📁 Project Structure

```
url-shortener/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js         # MongoDB connection
│   │   ├── controllers/
│   │   │   ├── authController.js   # signup, login, getMe
│   │   │   └── urlController.js    # CRUD + redirect + analytics
│   │   ├── middleware/
│   │   │   ├── auth.js             # JWT protect middleware
│   │   │   └── validate.js         # express-validator rules
│   │   ├── models/
│   │   │   ├── User.js             # User schema (bcrypt)
│   │   │   └── Url.js              # URL + visits schema
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   └── urls.js
│   │   └── index.js                # Express app entry
│   ├── Dockerfile
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   ├── ProtectedRoute.js
│   │   │   ├── CreateUrlModal.js   # URL creation form
│   │   │   ├── UrlCard.js          # Individual link card
│   │   │   └── ToastContainer.js
│   │   ├── context/
│   │   │   └── AuthContext.js      # Global auth state
│   │   ├── hooks/
│   │   │   └── useToast.js
│   │   ├── pages/
│   │   │   ├── HomePage.js
│   │   │   ├── LoginPage.js
│   │   │   ├── SignupPage.js
│   │   │   ├── DashboardPage.js    # URL list + search + stats
│   │   │   └── AnalyticsPage.js    # Charts + visit history
│   │   ├── styles/
│   │   │   └── global.css
│   │   ├── utils/
│   │   │   └── api.js              # Axios instance + API methods
│   │   ├── App.js
│   │   └── index.js
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── docker-compose.yml
└── README.md
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v6, Recharts, qrcode.react |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose ODM |
| Auth | JWT (jsonwebtoken), bcryptjs |
| Validation | express-validator |
| Rate Limiting | express-rate-limit |
| UA Parsing | ua-parser-js |
| Short Codes | nanoid |
| Containerization | Docker, Docker Compose |

---

## 💡 AI Planning Document

### Planning Approach

The application was designed using a feature-first, API-contract-first methodology:

**Step 1 — Requirements Analysis**  
Read the hackathon spec and categorized features as: Auth, URL Management, Analytics, and UI/UX. Identified the minimal viable data model early.

**Step 2 — Data Modeling**  
Designed two collections: `users` (with bcrypt password) and `urls` (with embedded `visits[]` for analytics). Embedding visits avoids JOIN queries and works well for up to ~100 visits per link.

**Step 3 — API Design**  
Defined REST endpoints before writing any code. Agreed on a consistent response envelope: `{ success, message, data }`.

**Step 4 — Backend Implementation**  
Built in layers: Models → Middleware → Controllers → Routes → App entry. Added rate limiting and validation at the route level.

**Step 5 — Frontend Implementation**  
Used React Context for auth state, Axios interceptors for token injection and 401 handling, and component decomposition: page components orchestrate data, presentational components receive props.

**Step 6 — Analytics**  
Server-side redirect logs UA string parsed by `ua-parser-js`. Daily trend is computed by grouping visits[] by date in the controller.

---

## ⚠️ Assumptions

1. **Single database**: MongoDB is the default. The codebase can be adapted to PostgreSQL/Sequelize with the same business logic.
2. **Visits capped at 100 per URL**: Keeps documents manageable. For production, a separate `visits` collection with TTL indexes would scale better.
3. **IP addresses**: Stored as plain strings. In production, you'd want to anonymize or hash IPs for GDPR compliance.
4. **Short code collision**: Handled with retry logic (up to 5 attempts), acceptable for a hackathon scale.
5. **No email verification**: Out of scope for this hackathon build.
6. **BASE_URL**: The short redirect URL uses whatever `BASE_URL` is set in env — in production this would be your custom domain.

---

## 📸 Sample Output

### DB Entries (MongoDB)
```json
// users collection
{
  "_id": "ObjectId(...)",
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "$2b$12$...(bcrypt hash)...",
  "createdAt": "2026-05-26T10:00:00Z"
}

// urls collection
{
  "_id": "ObjectId(...)",
  "originalUrl": "https://example.com/very/long/path",
  "shortCode": "aB3kX9z",
  "customAlias": null,
  "user": "ObjectId(...)",
  "clicks": 42,
  "lastVisited": "2026-05-26T14:30:00Z",
  "visits": [
    {
      "timestamp": "2026-05-26T14:30:00Z",
      "ip": "192.168.1.1",
      "browser": "Chrome",
      "os": "Windows",
      "device": "Desktop",
      "referer": "https://twitter.com"
    }
  ],
  "expiresAt": null,
  "isActive": true,
  "createdAt": "2026-05-26T10:00:00Z"
}
```

### API Response Examples
```json
// POST /api/urls
{
  "success": true,
  "message": "Short URL created successfully!",
  "data": {
    "_id": "...",
    "shortCode": "aB3kX9z",
    "shortUrl": "http://localhost:5000/r/aB3kX9z",
    "originalUrl": "https://example.com/...",
    "clicks": 0
  }
}

// GET /api/urls/:id/analytics
{
  "success": true,
  "data": {
    "url": { ... },
    "analytics": {
      "totalClicks": 42,
      "lastVisited": "2026-05-26T14:30:00Z",
      "recentVisits": [...],
      "dailyTrend": [{"date": "2026-04-27", "clicks": 3}, ...],
      "browsers": [{"name": "Chrome", "count": 30}, ...],
      "operatingSystems": [...],
      "devices": [...]
    }
  }
}
```

---

This project is a part of a hackathon run by https://katomaran.com
