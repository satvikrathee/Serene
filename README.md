# Serene — A Gentle Place for Your Mind to Land

> A modern, calming, non-clinical mental wellness companion for students and young professionals.

![Serene Banner](https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=1200&q=80)

---

## 🌟 Overview & Philosophy
**Serene** is designed around a single guiding principle: mental wellness tools should feel warm, empathetic, and calming—never clinical, prescriptive, or guilt-inducing.

- **Non-clinical tone:** Replaces cold diagnostic labels with gentle invitations to self-compassion.
- **Client & Server Monorepo:** Vite + React + TypeScript frontend with a Node.js Express + TypeScript backend.
- **Privacy-first architecture:** Zero third-party trackers or ad pixels. Gratitude journal reflections are encrypted at rest using server-side **AES-256-GCM**.
- **Real-Time Sound Synthesis:** Uses the browser's native **Web Audio API** to synthesize rain (pink noise), ocean surf (low-frequency modulated brown noise), wind (bandpass noise), and 528Hz Solfeggio healing tones—requiring zero external streaming audio assets.
- **Emergency Crisis Safeguard:** Highlights 24x7 free national helplines (default India: **Tele-MANAS 14416** and **112**) whenever high emotional distress keywords or very low scores are logged.

---

## 🏗️ Architecture (Monorepo)

```
Mental Welness/
├── client/                     # Vite + React 19 + TypeScript + Tailwind CSS
│   ├── src/
│   │   ├── api/apiClient.ts    # Axios with automatic 401 refresh token rotation
│   │   ├── components/         # Glassmorphism UI (Breathing, Mood, Habits, Journal, Soundscape, FAQ)
│   │   ├── config/appConfig.ts # Centralized branding & crisis helpline configuration
│   │   ├── context/            # Auth, Theme (Dark/Light), Soundscape providers
│   │   └── services/           # Web Audio synthesis engine
├── server/                     # Node.js + Express + TypeScript
│   ├── src/
│   │   ├── config/             # Environment & MongoDB Atlas connection with retry logic
│   │   ├── controllers/        # Auth, Moods, Habits, Journal, Content, Newsletter
│   │   ├── models/             # Mongoose schemas with indexes (TTL, unique compound)
│   │   ├── middlewares/        # Helmet, strict CORS, express-mongo-sanitize, rate-limiters
│   │   ├── routes/             # REST API under /api/v1
│   │   ├── scripts/seed.ts     # Idempotent seed script (30 affirmations, 30 prompts, helplines)
│   │   └── services/           # AES-256-GCM crypto, token rotation, distress detectors
├── render.yaml                 # Render Blueprint specification for single Web Service
└── package.json                # Root scripts (build, dev, test, seed, start)
```

---

## 🚀 Quickstart & Local Development

### Prerequisites
- **Node.js** >= v20
- **pnpm** (or npm)
- **MongoDB** (local `mongodb://localhost:27017/serene` or MongoDB Atlas URI)

### 1. Installation
```bash
# Clone and install dependencies
cd "Mental Welness"
pnpm --prefix server install
pnpm --prefix client install
```

### 2. Environment Variables
Copy `.env.example` to `server/.env`:
```ini
PORT=5000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://localhost:27017/serene
JWT_SECRET=super_secret_jwt_access_key_min_32_characters_long_12345
JWT_REFRESH_SECRET=super_secret_jwt_refresh_key_min_32_characters_long_67890
ENCRYPTION_KEY=sX19P/zHlMvP7K8U9rY2X+qT4W8vN1yL5eA7bC3dE9g=
```

### 3. Seed Database
Seed 30 affirmations, 30 journal prompts, and crisis helplines:
```bash
pnpm --prefix server run seed
```

### 4. Run Development Servers
```bash
# Concurrently runs server (port 5000) and client Vite dev server (port 5173)
pnpm dev
```

### 5. Run Test Suite
Vitest + Supertest integration suite with in-memory database:
```bash
pnpm --prefix server test
```

---

## ☁️ Deploying to Render & MongoDB Atlas

Serene is configured to deploy as **ONE single Render Web Service** where Express serves both the REST API under `/api/v1` and the compiled single-page client application (`client/dist`).

### Step-by-Step Guide:

#### 1. Create a Free MongoDB Atlas Database
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a free M0 cluster.
2. Under **Database Access**, create a user with read and write permissions (e.g. `serene_admin`).
3. Under **Network Access**, add an IP access rule:
   - For Render free-tier web services, choose **Allow Access From Anywhere (`0.0.0.0/0`)** because Render dynamic outbound IP ranges rotate.
4. Click **Connect -> Drivers**, and copy the connection string:
   ```
   mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/serene?retryWrites=true&w=majority
   ```

#### 2. Connect Repository on Render
1. Log in to [Render Dashboard](https://dashboard.render.com).
2. Click **New +** -> **Blueprint**.
3. Connect your GitHub / GitLab repository containing this monorepo.
4. Render will detect `render.yaml` automatically:
   - **Build Command:** `pnpm install && pnpm run build`
   - **Start Command:** `pnpm run start`
   - **Health Check Path:** `/api/health`

#### 3. Configure Render Environment Variables
In the Render Service dashboard under **Environment**:
| Key | Value / Instructions |
| --- | --- |
| `NODE_ENV` | `production` |
| `PORT` | `10000` (Render binds to process.env.PORT) |
| `MONGODB_URI` | Your MongoDB Atlas connection string |
| `JWT_SECRET` | Auto-generated or custom 32+ character random secret |
| `JWT_REFRESH_SECRET` | Auto-generated or custom 32+ character random secret |
| `ENCRYPTION_KEY` | 32-byte Base64 key: `crypto.randomBytes(32).toString('base64')` |
| `CLIENT_ORIGIN` | Your Render web service URL (e.g., `https://serene.onrender.com`) |

#### 4. Run the Seed Script in Production
After deployment completes, open the Render **Shell** tab:
```bash
pnpm --prefix server run seed
```

---

## 🔒 Security & Data Safeguards
- **AES-256-GCM Encryption:** Every user's personal journal content is encrypted using server-side keys with unique IVs and auth tags.
- **Refresh Token Rotation:** Access tokens expire in 15 minutes. Refresh tokens are hashed using SHA-256 and stored in MongoDB with a TTL index for automated cleanup. Revoked tokens detect replay attacks.
- **Strict Cookie Security:** `httpOnly: true`, `secure: true` (in production), and `sameSite: strict`.
- **Zero Diagnostic Labeling:** Emotional signals trigger gentle offers of crisis support without attaching permanent clinical stigma to user profiles.
- **Data Portability & Erasure:** Users can download an end-to-end JSON archive of their data or execute a permanent single-click account deletion at any time.

---

## 🌿 Crisis Helplines
- **India:** Tele-MANAS (Govt of India): `14416` (24x7, Free) | National Emergency: `112`
- **United States:** 988 Suicide & Crisis Lifeline: `988`
- **United Kingdom:** Samaritans UK: `116 123`
- **International:** Befrienders Worldwide: [befrienders.org](https://www.befrienders.org)
