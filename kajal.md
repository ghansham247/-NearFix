# NearFix Project Report

## 1. Project Overview

**Project Name:** NearFix  
**Project Type:** Full-stack web application  
**Primary Purpose:** Connect customers with local home-service professionals and allow online booking.

NearFix helps users:

- Search for nearby plumbers, electricians, carpenters, cleaners and other professionals.
- Compare provider ratings, experience, hourly rates and profiles.
- View providers on a geographical distance basis.
- Book a service provider online.
- Track, cancel or complete service bookings.
- Submit ratings and reviews.
- Allow administrators to verify providers and manage users and service categories.

The project uses the **MERN stack**:

- MongoDB
- Express.js
- React
- Node.js

Main documentation:

- `README.md`
- `PROJECT_INFO.md`

---

## 2. Existing Problem

Finding reliable local service providers is often difficult because customers depend on:

- Phone calls
- Personal references
- Social media
- Local advertisements
- Unverified service providers

Common problems include:

- Lack of provider verification
- Difficulty comparing prices
- No dependable rating system
- No centralized booking system
- No provider scheduling dashboard
- Limited information about provider experience
- Inability to track booking status
- No online review history

---

## 3. Proposed Solution

NearFix provides a centralized online platform where:

- Customers can find nearby providers.
- Providers can create and manage online profiles.
- Customers can send booking requests.
- Providers can accept or reject requests.
- Completed services can receive reviews.
- Administrators can verify and monitor providers.
- MongoDB performs geospatial searches for nearby providers.

---

## 4. User Roles

### 4.1 Visitor

Visitors do not need to log in for public actions. They can:

- View home-service categories.
- Search providers.
- Search using latitude and longitude.
- Filter providers.
- Sort providers.
- View provider profiles.
- View ratings and reviews.

### 4.2 Customer

Customers can:

- Register and log in.
- Search for providers.
- View verified and non-verified providers.
- Create bookings.
- Enter an address and booking date.
- Add booking notes.
- View their own bookings.
- Cancel pending or accepted bookings.
- Review and rate completed bookings.
- Submit only one review per booking.

### 4.3 Provider

Providers can:

- Register and create a professional profile.
- Choose their services.
- Set experience and hourly rate.
- Set availability.
- Add working hours.
- Add city and address.
- Add an image URL.
- Set geographical location.
- View received booking requests.
- Accept, reject or complete bookings.
- Build their rating and reputation.

### 4.4 Administrator

Administrators can:

- View platform statistics.
- View all users.
- Activate or deactivate accounts.
- Verify or revoke provider verification.
- Manage service categories.
- View all bookings.
- Monitor the overall system.

---

## 5. System Modules

### 5.1 Authentication Module

Features:

- Customer registration
- Provider registration
- Login
- Password hashing
- JWT authentication
- Session restoration after page refresh
- Logged-in user retrieval
- Role-based authorization

Passwords are encrypted using bcrypt.

### 5.2 Service Category Module

Seed categories include:

- Plumber
- Electrician
- Carpenter
- AC Repair
- Painter
- Home Cleaning
- Appliance Repair
- Pest Control

Administrators can add, update and delete service categories.

### 5.3 Provider Module

Provider profiles contain:

- Headline
- Biography
- Offered services
- Experience in years
- Hourly rate in INR
- Availability
- Working hours
- City
- Address
- Photo URL
- Location coordinates
- Verification status
- Listing status
- Average rating
- Rating count

### 5.4 Search Module

Providers can be searched by:

- Service
- Area or keyword
- Latitude and longitude
- Maximum distance
- Minimum rating
- Verification status

Search results can be sorted by:

- Top rating
- Lowest price
- Experience
- Distance

### 5.5 Booking Module

The booking form includes:

- Provider
- Service
- Scheduled date and time
- Address
- Additional notes

Booking status flow:

```text
pending
  ├── accepted
  │      ├── completed
  │      └── cancelled
  ├── rejected
  └── cancelled
```

### 5.6 Review Module

Customers can:

- Review completed bookings.
- Give ratings from 1 to 5.
- Submit comments up to 600 characters.

The system allows only one review per booking and automatically recalculates provider average ratings and rating counts.

### 5.7 Admin Module

The admin module can:

- Show statistics.
- Display users.
- Display providers.
- Display bookings.
- Verify providers.
- Activate or deactivate users.

---

## 6. Technology Stack

### Frontend

- React 18
- React Router DOM 6
- Axios
- Vite
- JavaScript
- HTML
- CSS

Frontend source: `client/src`

The frontend contains:

- 9 pages
- Reusable components
- Authentication context
- Axios API configuration
- Route protection
- Role-based navigation

### Backend

- Node.js
- Express.js
- Mongoose
- JSON Web Tokens
- bcryptjs
- CORS
- Helmet
- Morgan
- express-rate-limit
- dotenv
- Nodemon

Backend source: `server/`

### Database

- MongoDB
- Mongoose ODM
- MongoDB local Docker container
- MongoDB Atlas support
- GeoJSON location storage
- 2dsphere indexes

### Development Tools

- npm
- Concurrently
- Docker Compose
- MongoDB Compass or mongosh
- VS Code

---

## 7. Database Collections

### 7.1 users

Stores:

- Name
- Email
- Password
- Role
- Phone
- City
- Location
- Account status
- Creation and update timestamps

Roles:

- customer
- provider
- admin

Password values are hashed and are not exposed in API responses.

### 7.2 providers

Stores:

- Associated user
- Headline
- Biography
- Services
- Experience
- Hourly rate
- Availability
- Working hours
- City
- Address
- Photo
- Location
- Verification status
- Listing status
- Average rating
- Rating count

### 7.3 services

Stores:

- Name
- Slug
- Category
- Description
- Icon

### 7.4 bookings

Stores:

- Customer
- Provider
- Service
- Scheduled date
- Address
- Notes
- Status
- Review status
- Creation and update timestamps

### 7.5 reviews

Stores:

- Booking
- Customer
- Provider
- Numeric rating
- Comment
- Creation and update timestamps

---

## 8. Geographical Search

NearFix uses MongoDB geospatial features.

Provider locations use GeoJSON:

```text
longitude
latitude
```

The project has:

- A GeoJSON location schema.
- MongoDB `2dsphere` indexes.
- MongoDB `$geoNear`-based location search.
- Distance calculations in kilometres.
- Configurable search radius.

Supported radius values:

- 5 km
- 10 km
- 25 km
- 50 km
- 100 km

Providers without location coordinates do not appear in “Near Me” results.

---

## 9. API Structure

Base URL:

```text
http://localhost:5000/api
```

Protected routes require:

```text
Authorization: Bearer <JWT_TOKEN>
```

### 9.1 Authentication APIs

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a customer or provider |
| POST | `/auth/login` | Public | Log in |
| GET | `/auth/me` | Logged-in user | Get current user |

### 9.2 Service APIs

| Method | Endpoint | Access |
|---|---|---|
| GET | `/services` | Public |
| POST | `/services` | Admin |
| PUT | `/services/:id` | Admin |
| DELETE | `/services/:id` | Admin |

### 9.3 Provider APIs

| Method | Endpoint | Access |
|---|---|---|
| GET | `/providers` | Public |
| GET | `/providers/:id` | Public |
| GET | `/providers/me/profile` | Provider |
| PUT | `/providers/me/profile` | Provider |

Example provider search:

```text
/api/providers?service=plumber&q=pune&lat=18.4575&lng=73.825&radius=25&minRating=4&verified=true&sort=rating
```

### 9.4 Booking APIs

| Method | Endpoint | Access |
|---|---|---|
| POST | `/bookings` | Customer |
| GET | `/bookings/my` | Customer or provider |
| PUT | `/bookings/:id/status` | Customer or provider |

### 9.5 Review API

| Method | Endpoint | Access |
|---|---|---|
| POST | `/reviews` | Customer |

### 9.6 Admin APIs

| Method | Endpoint | Access |
|---|---|---|
| GET | `/admin/stats` | Admin |
| GET | `/admin/users` | Admin |
| PUT | `/admin/users/:id/toggle` | Admin |
| GET | `/admin/providers` | Admin |
| PUT | `/admin/providers/:id/verify` | Admin |
| GET | `/admin/bookings` | Admin |

---

## 10. Security Implementations

NearFix includes:

- bcrypt password hashing
- JWT-based authentication
- Role-based route authorization
- Account activation checks
- Helmet security headers
- CORS configuration
- Request body size limit of 1 MB
- Authentication route rate limiting
- Basic NoSQL injection protection
- Server-side input validation
- Password removal from JSON responses
- Protected frontend routes
- Error middleware
- Environment variables for secrets

The authentication routes allow a maximum of 100 requests within 15 minutes per configured limit.

---

## 11. Frontend Pages

| Page | Route | Purpose |
|---|---|---|
| Home | `/` | Search, popular services and project introduction |
| Search | `/search` | Search and filter providers |
| Provider profile | `/providers/:id` | View provider information and reviews |
| Login | `/login` | Authenticate a user |
| Register | `/register` | Register customer or provider |
| My bookings | `/my-bookings` | Customer booking management |
| Provider dashboard | `/dashboard` | Provider booking management |
| Admin panel | `/admin` | Platform administration |
| Not found | `*` | Invalid routes |

---

## 12. Demo Accounts

| Role | Email | Password |
|---|---|---|
| Administrator | admin@nearfix.com | Admin@123 |
| Customer | customer@nearfix.com | Customer@123 |
| Provider | ramesh@nearfix.com | Provider@123 |

All seeded provider accounts use:

```text
Provider@123
```

The demo provider data is centred around Pune and Mumbai.

Demo credentials should be changed or removed before production deployment.

---

## 13. Database Setup

### Option 1: Docker

```bash
docker compose up -d
```

MongoDB runs on:

```text
mongodb://127.0.0.1:27017/nearfix
```

Docker configuration: `docker-compose.yml`

### Option 2: MongoDB Atlas

Configure:

```env
MONGO_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/nearfix
```

Required Atlas configuration:

- Create a database user.
- Grant read/write database access.
- Configure network/IP access.
- URL-encode passwords containing special characters.
- Use a dedicated database user.

---

## 14. Environment Configuration

Server variables:

| Variable | Purpose |
|---|---|
| `PORT` | API port |
| `NODE_ENV` | Development or production mode |
| `MONGO_URI` | MongoDB connection |
| `JWT_SECRET` | JWT signing key |
| `JWT_EXPIRES_IN` | Token expiry |
| `CLIENT_URL` | Allowed frontend origin |
| `ADMIN_EMAIL` | Seed admin email |
| `ADMIN_PASSWORD` | Seed admin password |

Configuration files:

- `server/.env.example`
- `client/.env.example`

Example frontend variable:

```env
VITE_API_URL=https://api.example.com/api
```

---

## 15. Installation and Execution

Node.js 18 or newer is required.

Install dependencies:

```bash
npm run install:all
```

Create environment configuration:

```bash
npm run setup
```

Seed demo data:

```bash
npm run seed
```

Run both frontend and backend:

```bash
npm run dev
```

Application URLs:

- Website: `http://localhost:5173`
- API: `http://localhost:5000`
- API health check: `http://localhost:5000/api/health`

---

## 16. Build and Deployment

Build frontend:

```bash
npm run build
```

The React build is created in `client/dist`.

Start production API:

```bash
NODE_ENV=production npm start
```

In production mode, Express serves:

- The REST API
- The compiled React application
- React Router fallback routes

### Deployment Options

**Option 1: Combined hosting**

- Build React.
- Run Express.
- Express serves both frontend and API.

**Option 2: Split hosting**

- Express API on Render or Railway.
- React on Vercel or Netlify.
- Configure `VITE_API_URL`.
- Configure `CLIENT_URL`.
- Add rewrites for React Router.

---

## 17. Advantages

- Simple, easy-to-understand MERN architecture.
- Separate frontend and backend.
- Role-based access.
- Secure password storage.
- Geographical provider search.
- MongoDB Atlas support.
- Docker support for local database.
- Responsive provider and customer workflows.
- Automatic provider rating calculation.
- Demo data for quick demonstration.
- REST-based API architecture.
- Production static hosting support.

---

## 18. Limitations

The current project does not include:

- Real-time messaging
- Push notifications
- Online payment
- SMS or email verification
- Provider document upload
- Cloud image upload beyond photo URLs
- Calendar integration
- Background job processing
- Automated testing
- Provider cancellation penalties
- Transaction history
- Refund management
- Map display
- Distance displayed on a real map
- Mobile applications
- Provider availability calendar
- Two-factor authentication
- Email password recovery
- Advanced analytics

No automated test scripts are currently visible in the package configurations.

---

## 19. Future Scope

Recommended improvements:

- Add online payments.
- Integrate Google Maps or OpenStreetMap.
- Add real-time chat.
- Add email and SMS notifications.
- Add provider document verification.
- Upload images using Cloudinary or AWS S3.
- Add provider availability calendars.
- Add payment history.
- Add invoice generation.
- Add cancellation fees.
- Add customer complaint management.
- Add mobile applications.
- Add advanced provider analytics.
- Add Redis caching.
- Add Elasticsearch search.
- Add automated unit and integration tests.
- Add CI/CD pipelines.
- Add Docker containers for frontend and backend.
- Add Kubernetes deployment for scaling.
- Add password reset and email verification.
- Add multi-language support.

---

## 20. Suggested Report Conclusion

NearFix is a MERN-based local service marketplace that simplifies the process of finding, comparing and booking home-service professionals. It supports customer, provider and administrator roles while using MongoDB geospatial features for nearby provider searches.

The project demonstrates:

- REST API development
- React application development
- MongoDB schema design
- Authentication and authorization
- Role-based application workflows
- Geospatial database searching
- Full-stack deployment
- CRUD operations
- Booking lifecycle management
- Rating and review calculation

Overall, NearFix provides a practical and extendable foundation for a local-service booking platform.
