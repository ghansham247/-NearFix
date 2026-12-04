# NearFix - Local Service Provider Finder (MERN Stack)

NearFix connects customers with nearby, verified home-service professionals (plumbers, electricians, carpenters, ...).
Customers **search nearby -> compare -> book online -> review & rate**. Providers get a free digital profile and booking
requests. An admin verifies providers and manages users and categories.

Built exactly as planned in the project deck and the "MERN Stack, Database & API Overview" PDF:
React + React Router + Axios (client), Node.js + Express + Mongoose (server), MongoDB (database),
JWT + bcrypt authentication, role-based access (customer / provider / admin), 2dsphere geospatial search.

---------------------------------------------------------------------------------------------------

## 1. What is in the project

```
nearfix/
├── PROJECT_INFO.md          <- this file
├── package.json             <- root scripts (install:all, dev, seed, build, start)
├── docker-compose.yml       <- optional local MongoDB via Docker
├── scripts/setup-env.js     <- creates server/.env with a random JWT secret
├── server/                  <- Node + Express REST API
│   ├── server.js            <- app entry (middleware, routes, static hosting in production)
│   ├── config/db.js         <- MongoDB connection (reads MONGO_URI)
│   ├── models/              <- User, Provider, Service, Booking, Review (Mongoose schemas)
│   ├── controllers/         <- business logic for each module
│   ├── routes/              <- URL -> controller mapping
│   ├── middleware/          <- auth (JWT), role check, validation, sanitize, error handler
│   ├── seed/seed.js         <- demo data (services, providers, customers, reviews, admin)
│   └── .env.example         <- configuration template
└── client/                  <- React (Vite) single-page app
    └── src/
        ├── pages/           <- Home, Search, ProviderProfile, Login, Register, MyBookings,
        │                       ProviderDashboard, AdminPanel, NotFound
        ├── components/      <- Navbar, SearchBar, ProviderCard, BookingForm, ReviewStars,
        │                       ServicePicker, StatusBadge, Alert, ProtectedRoute, Footer
        ├── context/AuthContext.jsx   <- logged-in user state (useContext)
        ├── api.js           <- Axios instance (adds JWT header automatically)
        └── index.css        <- all styling
```

### Features implemented

| Role | Features |
|------|----------|
| Visitor | Browse services, search by service + area/keyword, **"Near me"** geolocation search, filter (min rating, verified only, radius), sort (rating / price / experience / distance), view provider profile, rates and reviews |
| Customer | Register / login, book a provider (date, time, address, notes), track status, cancel, **rate & review completed jobs** (one review per booking) |
| Provider | Register with services, rate and experience; dashboard to **accept / reject / complete** requests; edit profile, availability, photo URL, location |
| Admin | Dashboard statistics, **verify / revoke providers**, activate / deactivate users, add / delete service categories, monitor all bookings |

Booking status flow: `pending -> accepted -> completed` (or `rejected` / `cancelled`). Only the right role can make each move.

---------------------------------------------------------------------------------------------------

## 2. Prerequisites

* **Node.js 18 or newer** (https://nodejs.org) - check with `node -v`
* **A MongoDB database** - either a free **MongoDB Atlas cluster** (section 4, recommended) or a local MongoDB (section 3)
* A code editor (VS Code recommended)

---------------------------------------------------------------------------------------------------

## 3. Quick start (local MongoDB)

Run these from the project root (the folder containing this file):

```bash
# 1) install all dependencies (root + server + client)
npm run install:all

# 2) create server/.env (random JWT secret is generated for you)
npm run setup

# 3) only if using local MongoDB, start it with Docker:
docker compose up -d

# 4) fill the database with demo data
npm run seed

# 5) start API (port 5000) and website (port 5173) together
npm run dev
```

Open **http://localhost:5173**. The API health check is http://localhost:5000/api/health.

`server/.env.example` is configured for the NearFix Atlas cluster; replace `YOUR_DB_PASSWORD` in `server/.env` with the database user's password before running the app. To use local MongoDB instead, set `MONGO_URI=mongodb://127.0.0.1:27017/nearfix`.

### Demo accounts (created by `npm run seed`)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@nearfix.com | Admin@123 |
| Customer | customer@nearfix.com | Customer@123 |
| Provider | ramesh@nearfix.com (plumber, Narhe Pune) | Provider@123 |
| Providers | sunil@ / anil@ / prakash@ / meena@ / vikas@ / santosh@ / imran@nearfix.com | Provider@123 |

Try this flow: log in as customer -> Find Providers -> pick Ramesh -> book -> log out -> log in as `ramesh@nearfix.com`
-> Dashboard -> Accept -> Mark completed -> log in as customer again -> My Bookings -> leave a review.

---------------------------------------------------------------------------------------------------

## 4. Connect a MongoDB Atlas cluster (cloud database)

### 4A. Using the Atlas website (easiest)

1. Sign up / log in at https://cloud.mongodb.com
2. **Create a project** (e.g. `NearFix`) -> **Create a cluster** -> choose the free **M0** tier, provider AWS, a nearby region
   (e.g. Mumbai `ap-south-1` if offered), name it `NearFixCluster` -> Create.
3. **Database Access** -> *Add New Database User* -> authentication = Password -> username `nearfixUser`, a strong password
   -> built-in role **Read and write to any database** -> Add User.
4. **Network Access** -> *Add IP Address* -> *Add current IP address* (for development you may use `0.0.0.0/0` = allow from anywhere;
   **do not leave this open in production**).
5. **Database** -> your cluster -> **Connect** -> **Drivers** -> Node.js -> copy the connection string. It looks like:
   `mongodb+srv://nearfixUser:<db_password>@nearfixcluster.abcde.mongodb.net/?retryWrites=true&w=majority&appName=NearFixCluster`
6. Open `server/.env` and set `MONGO_URI`. For the existing `nearfixcluster.ohdgozs.mongodb.net` cluster, use the following format (replace `YOUR_DB_PASSWORD` with the database user's password; keep the database name **/nearfix**):

   ```env
   MONGO_URI=mongodb+srv://ghanshamchoudhari457_db_user:YOUR_DB_PASSWORD@nearfixcluster.ohdgozs.mongodb.net/nearfix?compressors=zlib
   ```

   If your password has special characters (`@ : / ? # % ...`) URL-encode them, e.g. `p@ss` -> `p%40ss`
   (quick way: `node -e "console.log(encodeURIComponent('p@ss#word'))"`).
7. Seed and run:

   ```bash
   npm run seed
   npm run dev
   ```

   You should see `MongoDB connected: ...mongodb.net / db "nearfix"`. In Atlas -> Database -> *Browse Collections* you will see
   the `users`, `providers`, `services`, `bookings` and `reviews` collections.

### 4B. Using the Atlas CLI (command line)

```bash
# install: macOS  -> brew install mongodb-atlas-cli
#          Windows -> winget install MongoDB.AtlasCLI      (or download from mongodb.com/try/download/atlascli)
#          Linux   -> see https://www.mongodb.com/docs/atlas/cli/current/install-atlas-cli/

atlas auth login                      # opens the browser to sign in
atlas setup                           # interactive: creates a free cluster, DB user, IP access and prints the connection string

# --- or do it step by step (flags can vary slightly by CLI version: run `atlas <command> --help`) ---
atlas projects list                                        # note your project id
atlas config set project_id <PROJECT_ID>

atlas clusters create NearFixCluster --provider AWS --region AP_SOUTH_1 --tier M0
atlas clusters watch NearFixCluster                        # wait until it is ready

atlas dbusers create readWriteAnyDatabase --username nearfixUser --password 'YourStrongPassword'
atlas accessLists create --currentIp                       # allow your current IP address
# (development only, allow everywhere: atlas accessLists create 0.0.0.0/0 --type ipAddress --comment "dev")

atlas clusters connectionStrings describe NearFixCluster   # shows the mongodb+srv:// string
```

### 4C. Test the connection from your terminal (optional)

```bash
# mongosh = MongoDB shell, https://www.mongodb.com/try/download/shell
mongosh "mongodb+srv://nearfixcluster.abcde.mongodb.net/nearfix" --apiVersion 1 --username nearfixUser
# then inside the shell:
show collections
db.providers.countDocuments()
db.providers.find({ verified: true }, { headline: 1, city: 1 }).limit(3)
```

### Local MongoDB commands (alternative)

```bash
docker compose up -d                      # start local MongoDB in Docker
docker compose down                       # stop it (data is kept in a Docker volume)
mongosh mongodb://127.0.0.1:27017/nearfix # open a shell
```

---------------------------------------------------------------------------------------------------

## 5. Configuration reference (`server/.env`)

| Variable | Meaning |
|----------|---------|
| `PORT` | API port (default 5000) |
| `NODE_ENV` | `development` or `production` |
| `MONGO_URI` | MongoDB connection string (local or Atlas) |
| `JWT_SECRET` | long random secret used to sign login tokens - **never share or commit it** |
| `JWT_EXPIRES_IN` | token lifetime, e.g. `7d` |
| `CLIENT_URL` | allowed website origin(s) for CORS, comma separated |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | admin account created by the seed script |

`client/.env` (optional): `VITE_API_URL=https://your-api.example.com/api` - only when the API lives on a different domain than the website.

---------------------------------------------------------------------------------------------------

## 6. Useful commands

| Command (project root) | What it does |
|------------------------|--------------|
| `npm run install:all` | install dependencies for root, server and client |
| `npm run setup` | create `server/.env` with a random JWT secret |
| `npm run seed` | **wipe** and refill the database with demo data |
| `npm run dev` | run API (nodemon, auto-restart) + React dev server together |
| `npm run build` | build the React app into `client/dist` |
| `npm start` | run the API only (set `NODE_ENV=production` to also serve `client/dist`) |

Run one side only: `npm run dev --prefix server` or `npm run dev --prefix client`.

---------------------------------------------------------------------------------------------------

## 7. API reference

Base URL `http://localhost:5000/api`. Send the token as `Authorization: Bearer <token>` for protected routes.

| Module | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| Auth | `POST /auth/register` | public | sign up as customer or provider; returns JWT |
| Auth | `POST /auth/login` | public | log in; returns JWT |
| Auth | `GET /auth/me` | logged in | current user |
| Services | `GET /services` | public | list categories |
| Services | `POST /services`, `PUT /services/:id`, `DELETE /services/:id` | admin | manage categories |
| Providers | `GET /providers?service=plumber&q=pune&lat=18.45&lng=73.82&radius=25&minRating=4&verified=true&sort=rating` | public | search / filter nearby providers (`sort`: rating, price, experience, distance) |
| Providers | `GET /providers/:id` | public | profile + reviews |
| Providers | `GET /providers/me/profile`, `PUT /providers/me/profile` | provider | view / edit own profile |
| Bookings | `POST /bookings` | customer | create a request (status `pending`) |
| Bookings | `GET /bookings/my` | customer / provider | own bookings / received requests |
| Bookings | `PUT /bookings/:id/status` | customer / provider | provider: accepted, rejected, completed - customer: cancelled |
| Reviews | `POST /reviews` | customer | rate a completed booking (1-5) |
| Admin | `GET /admin/stats`, `GET /admin/users`, `PUT /admin/users/:id/toggle` | admin | statistics, users, activate/deactivate |
| Admin | `GET /admin/providers`, `PUT /admin/providers/:id/verify` | admin | verify providers |
| Admin | `GET /admin/bookings` | admin | monitor bookings |

Quick test with curl:

```bash
curl http://localhost:5000/api/health
curl "http://localhost:5000/api/providers?service=plumber&sort=rating"
curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" \
     -d '{"email":"customer@nearfix.com","password":"Customer@123"}'
```

Errors are JSON: `{ "message": "..." }` with status codes 400 (bad input), 401 (not logged in), 403 (wrong role), 404, 409 (duplicate).

### How "near me" works

Providers store `location` as a GeoJSON point `[longitude, latitude]` with a `2dsphere` index. The search uses MongoDB `$geoNear`
to return providers within the chosen radius, sorted by distance, and adds `distanceKm` to every result. Providers who have not set
a location do not appear in "near me" results - they can set it on the Dashboard -> My profile -> *Set my location*.

---------------------------------------------------------------------------------------------------

## 8. Deploying (outline)

**Option 1 - one server (simplest):** `npm run build`, then on the host run `NODE_ENV=production npm start` with the `.env` values set.
Express serves both the API and the built React app, so no CORS or `VITE_API_URL` is needed. Works on Render, Railway, a VPS, etc.

**Option 2 - split hosting:** API on Render/Railway (root directory `server`, start command `npm start`), website on Vercel/Netlify
(root `client`, build `npm run build`, output `dist`, env `VITE_API_URL=https://<api-host>/api`). Set `CLIENT_URL` on the API to the website URL.
Add a rewrite of all paths to `/index.html` on the static host so React Router deep links work.

**Before going live:** use a strong `JWT_SECRET`, restrict the Atlas IP access list to your host (or use Atlas private networking),
use a dedicated DB user, change all seeded passwords (or do not run the seed in production), and serve over HTTPS.

---------------------------------------------------------------------------------------------------

## 9. Troubleshooting

| Problem | Fix |
|---------|-----|
| `Could not connect to MongoDB` / `ECONNREFUSED` | Local MongoDB is not running (`docker compose up -d`), or `MONGO_URI` is wrong |
| `bad auth : authentication failed` | wrong Atlas username/password; URL-encode special characters in the password |
| `MongooseServerSelectionError` with Atlas | your IP is not in **Network Access**; add it and wait a minute |
| `querySrv ENOTFOUND` | typo in the cluster host, or your network blocks DNS SRV lookups (try another network / the non-SRV string from Atlas) |
| `JWT_SECRET is missing` | run `npm run setup` or copy `server/.env.example` to `server/.env` |
| Website shows "No services yet" | run `npm run seed` |
| Login works but pages say "Session expired" | `JWT_SECRET` changed after tokens were issued - log in again |
| Port already in use | change `PORT` in `server/.env` (and the proxy target in `client/vite.config.js`) |
| "Near me" does nothing | the browser needs permission for location (works on `localhost` and HTTPS only) |
| CORS error | add the website origin to `CLIENT_URL` in `server/.env` and restart the API |

---------------------------------------------------------------------------------------------------

## 10. How to improve it yourself

Pick items in roughly this order. Each lists where in the code to start.

### A. Items from the project deck's "Future scope"

1. **Online payments (UPI / cards)** - integrate **Razorpay** (popular in India). Add `price`, `paymentStatus` and `paymentId` to
   `server/models/Booking.js`; create `POST /api/payments/order` (create a Razorpay order) and `POST /api/payments/verify`
   (verify the signature server-side - never trust the browser). Add a "Pay now" button in `client/src/pages/MyBookings.jsx`.
2. **Real-time chat** - add **Socket.IO**: a `Message` model (`booking`, `sender`, `text`), a socket server in `server/server.js`
   (authenticate the socket with the JWT), and a chat box component inside each booking card.
3. **SMS / push / email alerts** - send a notification inside `updateStatus` and `createBooking`
   (`server/controllers/bookingController.js`). Use Nodemailer (email), MSG91 / Twilio (SMS) or Firebase Cloud Messaging (push).
4. **Mobile app** - the API is ready; build a **React Native (Expo)** client that calls the same endpoints. Move shared helpers
   (api calls, formatting) into a shared package.
5. **Multi-language (Hindi, Marathi, ...)** - add `react-i18next`, move UI text into `locales/en.json`, `hi.json`, `mr.json`, and add a language switcher in the Navbar.
6. **Smart recommendations** - start simple: rank by a score such as `ratingAvg * log(ratingCount + 1) - distance`.
   Later track bookings per user and recommend providers that similar customers booked.

### B. Planned supporting tools from the deck (not wired in yet)

* **Cloudinary image uploads** - today the provider photo is a URL field. Add `multer` + `cloudinary` to the server,
  a `POST /api/uploads` endpoint (provider only) returning the image URL, and a file input in `ProviderDashboard.jsx` that saves the returned URL into `photo`.
  Add a `gallery: [String]` field to the Provider model for "work photos".
* **Google Maps** - today provider locations open in Google Maps via a link. For an embedded map install `@react-google-maps/api`,
  put the key in `client/.env` as `VITE_GOOGLE_MAPS_KEY`, show markers from `provider.location.coordinates` on the Search page, and use
  Places Autocomplete on the address fields. (OpenStreetMap + Leaflet is a free alternative.)
* **Tailwind CSS** - styling currently lives in one hand-written file, `client/src/index.css`. To switch: `npm i -D tailwindcss @tailwindcss/vite`,
  add the plugin in `vite.config.js`, `@import "tailwindcss";` in the CSS, then convert components one at a time.

### C. Quality, security and scale

* **Automated tests** - `jest` + `supertest` + `mongodb-memory-server` for API tests (auth, booking transitions, review rules);
  `vitest` + React Testing Library for the client. `server.js` already exports `app` for supertest.
* **Stronger validation** - swap `middleware/validate.js` for `zod` or `express-validator`.
* **Auth upgrades** - email verification, forgot-password email, refresh tokens with httpOnly cookies instead of `localStorage`, account lockout after repeated failures.
* **Pagination** - `GET /providers` returns up to 50 results; add `page` / `limit` and an infinite-scroll or "Load more" button.
* **Provider availability calendar** - replace the single "available" switch with time slots and block double-bookings (check overlapping `scheduledAt` in `createBooking`).
* **Booking extras** - price estimate, job duration, re-schedule request, provider "on the way" status, invoices (PDF).
* **Reports & complaints** - a `Report` model and admin screen for the deck's "handle complaints and reports" feature.
* **Admin analytics** - charts (Recharts) for bookings per day, top services and top providers using Mongo aggregation.
* **TypeScript** - convert gradually (`.ts` / `.tsx`); Mongoose and React both have first-class types.
* **DevOps** - add a `Dockerfile`, GitHub Actions CI (lint + tests + build), logging (pino), error tracking (Sentry), and database backups (Atlas does this automatically on paid tiers).
* **Accessibility & SEO** - keyboard focus styles, alt text, page titles per route (`react-helmet-async`), Open Graph tags.

### How to add a new feature (worked example: "favourite providers")

1. **Model** - `server/models/Favorite.js` with `user`, `provider` and a unique compound index.
2. **Controller + route** - `server/controllers/favoriteController.js`, `server/routes/favoriteRoutes.js`
   (`POST /api/favorites/:providerId`, `DELETE ...`, `GET /api/favorites`), then register it in `server/server.js`
   with `app.use('/api/favorites', require('./routes/favoriteRoutes'))`. Protect it with `protect` + `authorize('customer')`.
3. **Client** - add a heart button to `components/ProviderCard.jsx` calling `api.post('/favorites/' + id)`, and a `/favorites` page registered in `App.jsx`.

---------------------------------------------------------------------------------------------------

## 11. Database design (as implemented)

| Collection | Key fields |
|------------|-----------|
| `users` | name, email (unique), password (bcrypt hash, hidden), role, phone, city, location, isActive |
| `providers` | user (ref), headline, bio, services [ref], experience, hourlyRate, available, workingHours, city, address, photo, location (2dsphere), verified, isListed, ratingAvg, ratingCount |
| `services` | name, slug, category, description, icon |
| `bookings` | customer (ref), provider (ref), service (ref), scheduledAt, address, notes, status, reviewed |
| `reviews` | booking (ref, unique -> one review per booking), customer, provider, rating (1-5), comment, createdAt |

Request flow example (customer books a plumber): React form -> `POST /api/bookings` with JWT -> Express `protect` middleware verifies token
-> `authorize('customer')` -> `validate` checks the input -> controller checks the provider offers the service and the time is in the future
-> Mongoose saves the booking with status `pending` -> JSON returned -> React shows "Request sent" and the booking appears in My Bookings.

---------------------------------------------------------------------------------------------------

## 12. Security notes already included

* Passwords hashed with bcrypt (`bcryptjs`); JWT for sessions; role-based route protection on the server (the UI hiding is only cosmetic).
* `helmet` security headers, CORS restricted to `CLIENT_URL`, rate limiting on `/api/auth`, request body size limit.
* Input validation middleware and a sanitizer that strips `$` / `.` keys (basic NoSQL-injection protection); regex input is escaped.
* Customers cannot create admin accounts; deactivated users are blocked at login and on every request.

Known limits (good improvement targets): the JWT is kept in `localStorage`, there is no email verification, and phone numbers are shown to the other party once a booking exists.
