<div align="center">

# GigFlow – Smart Leads Dashboard

A full-stack Lead Management and Pipeline Analytics Dashboard built with the MERN stack and TypeScript — featuring role-based access control, server-side filtering & pagination, interactive charts, CSV export, and S3-backed profile avatars.

![React](https://img.shields.io/badge/React-19.2+-61DAFB?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0+-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5.2+-404D59?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?style=flat-square&logo=mongodb&logoColor=white)
![AWS S3](https://img.shields.io/badge/AWS_S3-SDK_v3-FF9900?style=flat-square&logo=amazons3&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)

[Live Demo](https://smart-leads-dashboard-peach.vercel.app/login) · [API Reference](#api-reference) · [Installation Guide](#installation-guide)

</div>

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Database Models](#database-models)
- [API Reference](#api-reference)
- [Installation Guide](#installation-guide)
- [Usage](#usage)
- [Testing & Scripts](#testing--scripts)
- [Deployment](#deployment)
- [Screenshots](#screenshots)
- [Author](#author)

---

## Features

### Authentication & Role-Based Access Control (RBAC)
- **JWT Authentication:** Stateless Bearer token authentication (`7d` expiration) via `jsonwebtoken` and `protect` middleware.
- **Registration & Login:** Public registration creates `sales` accounts; passwords are hashed with `bcryptjs` (10 salt rounds).
- **Quick Demo Access:** One-click login buttons on the login screen for pre-seeded **Admin** and **Sales** accounts.
- **Role Permissions:**
  - **Admin:** Full access — view/create/update/delete leads, and view/create/delete user accounts.
  - **Sales:** View, create, and update leads (cannot delete leads or access `/users` admin endpoints).

### Lead Management
- **Modal-Driven CRUD:** Create, view details (with `createdBy` user attribution), edit, and delete leads without leaving the table.
- **Server-Side Filtering, Search & Sorting:**
  - Case-insensitive regex search by `name` or `email` (500ms client-side debounce).
  - Filter by **Status** (`new`, `contacted`, `qualified`, `lost`) and **Source** (`website`, `instagram`, `referral`).
  - Sort by **Latest** or **Oldest** (`createdAt`).
- **Backend Pagination:** Uses `skip` and `limit` (default `10` records per page, capped at `100`) with `currentPage`, `totalPages`, `totalLeads`, and `count` metadata.
- **CSV Export:** Export the currently loaded leads view to `leads.csv` via `react-csv`.

### Analytics Dashboard
- **Pipeline KPI Cards:** Live counts for Total, New, Contacted, Qualified, and Lost leads.
- **Interactive Charts (Recharts):**
  - **Status Distribution:** Donut chart with percentage labels, custom tooltips, and summary chips.
  - **Source Distribution:** Bar chart breaking down lead acquisition channels (`website`, `instagram`, `referral`).

### Admin User Management
- Dedicated `/users` console restricted to `admin` users.
- List all accounts with profile avatars, roles, creation dates, and toggleable/copyable password hashes.
- Create new `admin` or `sales` accounts via modal and delete users (with self-deletion protection).

### Profile Image Uploads (AWS S3)
- Clickable sidebar avatar uploads images via `multer` (memory storage) to AWS S3 (`profile-images/<timestamp>-<filename>`).
- Stores the S3 object key in MongoDB and serves private objects via 7-day pre-signed URLs (`@aws-sdk/s3-request-presigner`).

### UI/UX & Reliability
- **Dark Mode:** Light/dark theme switcher persisted in `localStorage` (`ThemeContext`) with Tailwind CSS v4 `dark:` styling.
- **Feedback & States:** Toast notifications (`react-hot-toast`), loading skeletons, empty states, and an animated 404 page.
- **Validation & Error Handling:** Zod schema validation middleware (`auth.validation.ts`, `lead.validation.ts`) and centralized Express error handling.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, React Router DOM v7, Axios, Recharts, React Hot Toast, `react-csv` |
| **Backend** | Node.js 20, Express v5, TypeScript, Mongoose v9 (MongoDB), Zod v4, `bcryptjs`, `jsonwebtoken`, `express-async-handler`, Multer |
| **Cloud Storage** | AWS SDK v3 (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`) |
| **Testing** | Jest, `ts-jest`, Supertest, React Testing Library |
| **DevOps & CI/CD** | Docker, Docker Compose, GitHub Actions (EC2 Docker deploy), Vercel |

---

## Architecture

The project follows a decoupled client-server architecture:

```mermaid
flowchart LR
    Client["React SPA (Vite + Tailwind)\nAuthContext / ThemeContext / Axios"] -->|HTTP + Bearer JWT| API["Express.js API (TypeScript)\nMiddlewares: protect, authorizeRoles, validate, errorHandler"]
    API -->|Mongoose ODM| DB[("MongoDB\nusers & leads collections")]
    API -->|PutObject / Pre-signed GetObject| S3["AWS S3\n(Profile Images)"]
```

### Request Lifecycle (Backend)
1. **Routing (`server/src/app.ts`):** Routes requests to `/api/auth`, `/api/leads`, `/api/admin`, `/api/upload`, and `/api/test`.
2. **Authentication & RBAC:** `protect` verifies the `Authorization: Bearer <token>` header and attaches `req.user`; `authorizeRoles("admin")` guards privileged endpoints.
3. **Validation:** `validate(zodSchema)` parses `req.body` before passing control to async controllers.
4. **Persistence & Storage:** Controllers interact with `User` and `Lead` Mongoose models and `s3.utils.ts` for S3 pre-signed URL resolution.
5. **Error Handling:** Errors thrown in `express-async-handler` routes are formatted by `errorHandler` in `server/src/middlewares/error.middleware.ts`.

---

## Project Structure

```text
smart-leads-dashboard/
├── .github/workflows/
│   └── deploy.yml              # CI/CD: runs server Jest tests & deploys Docker container to EC2
├── docker-compose.yml          # Multi-container setup (client: 5174->5173, server: 5001->5000)
├── client/                     # React + TypeScript + Vite frontend
│   ├── Dockerfile
│   ├── vercel.json             # SPA rewrite rules for Vercel
│   ├── jest.config.cjs
│   └── src/
│       ├── api/                # Axios instance with JWT interceptor & admin API calls
│       ├── components/         # Modals (Create/Edit/View/Delete Lead, Create User)
│       ├── context/            # AuthContext & ThemeContext (+ tests)
│       ├── layouts/            # DashboardLayout (responsive sidebar, avatar upload, theme toggle)
│       ├── pages/              # Dashboard, Leads, Users, Login, Register, NotFound
│       ├── routes/             # AppRoutes & ProtectedRoute
│       ├── services/           # auth.service, lead.service, dashboard.service
│       └── types/              # TypeScript interfaces (Lead, User)
└── server/                     # Express + TypeScript backend
    ├── Dockerfile
    ├── .env.example
    ├── jest.config.js
    └── src/
        ├── config/             # db.ts (MongoDB connection), s3.ts (S3Client), seed.ts (default users)
        ├── controllers/        # auth, lead, admin, upload controllers
        ├── middlewares/        # auth, role, validate, upload (multer), error (+ tests)
        ├── models/             # user.model.ts, lead.model.ts
        ├── routes/             # auth, lead, admin, upload, test routes
        ├── types/              # Express & JWT type definitions
        ├── utils/              # generateToken.ts (+ test), s3.utils.ts
        ├── validations/        # Zod schemas (auth.validation.ts, lead.validation.ts)
        ├── app.ts              # Express app & route mounting
        └── server.ts           # Env loading, DB connection & HTTP server start
```

---

## Database Models

| Model / Collection | Fields | Notes |
| :--- | :--- | :--- |
| **`User`** (`users`) | `name`, `email` (unique), `password` (bcrypt hash), `role` (`"admin" \| "sales"`), `imageUrl` (S3 key, optional), `createdAt`, `updatedAt` | Default role is `"sales"`. |
| **`Lead`** (`leads`) | `name`, `email`, `status` (`"new" \| "contacted" \| "qualified" \| "lost"`), `source` (`"website" \| "instagram" \| "referral"`), `createdBy` (ref `User`), `createdAt`, `updatedAt` | Default status is `"new"`. |

---

## API Reference

### Health & Test
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Health check (`{ "message": "API running" }`) |
| `GET` | `/api/test/protected` | Bearer JWT | Verifies JWT auth and returns `req.user` |

### Authentication (`/api/auth`)
| Method | Endpoint | Auth | Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | `{ name, email, password }` | Registers a `sales` user and returns JWT + user |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | Authenticates user and returns JWT + user |

### Leads (`/api/leads`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/leads` | Bearer JWT | Create a lead (`{ name, email, source }`) |
| `GET` | `/api/leads` | Bearer JWT | List leads with query params: `search`, `status`, `source`, `sort` (`latest` \| `oldest`), `page` (default `1`), `limit` (default `10`, max `100`) |
| `GET` | `/api/leads/:id` | Bearer JWT | Get a single lead by ID (populates `createdBy`) |
| `PUT` | `/api/leads/:id` | Bearer JWT | Update lead (`name`, `email`, `status`, `source`) |
| `DELETE` | `/api/leads/:id` | Bearer JWT + `admin` | Delete a lead by ID |

### Admin User Management (`/api/admin`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin` | Bearer JWT + `admin` | Admin access verification check |
| `GET` | `/api/admin/users` | Bearer JWT + `admin` | List all users (resolves S3 pre-signed `imageUrl`) |
| `POST` | `/api/admin/users` | Bearer JWT + `admin` | Create a user (`{ name, email, password, role }`) |
| `DELETE` | `/api/admin/users/:id` | Bearer JWT + `admin` | Delete a user by ID (blocks deleting your own account) |

### File Upload (`/api/upload`)
| Method | Endpoint | Auth | Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/upload/profile-image` | Bearer JWT | `multipart/form-data` (`image`) | Uploads profile image to S3, updates `User.imageUrl`, and returns pre-signed URL |

---

## Installation Guide

### Prerequisites
- **Node.js** v20+ and **npm**
- **MongoDB** (Atlas cluster or local MongoDB instance)
- **AWS S3 Bucket** (optional; required only for profile image uploads)
- **Docker & Docker Compose** (optional, for containerized execution)

### 1. Clone the Repository
```bash
git clone https://github.com/Krishna-3228/smart-leads-dashboard.git
cd smart-leads-dashboard
```

### 2. Configure Environment Variables

#### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env` and fill in your credentials:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_uri
JWT_SECRET=your_jwt_secret

# Required for S3 profile image uploads
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
AWS_REGION=us-east-1
AWS_BUCKET_NAME=your_s3_bucket_name
```

#### Frontend (`client/.env`)
Create a `client/.env` file pointing to your backend API base URL:
```env
VITE_API_URL=http://localhost:5000/api
```
*(Note: When running via `docker-compose.yml`, the backend is exposed on host port `5001`, so set `VITE_API_URL=http://localhost:5001/api`.)*

### 3. Run Locally (Development)

#### Start the Backend
```bash
cd server
npm install
npm run dev
```
The API server starts on `http://localhost:5000` and automatically seeds default accounts on MongoDB connection.

#### Start the Frontend
In a separate terminal:
```bash
cd client
npm install
npm run dev
```
The Vite dev server starts on `http://localhost:5173`.

### 4. Run with Docker Compose
Ensure `server/.env` (and `client/.env` if targeting `http://localhost:5001/api`) is configured, then run from the repository root:
```bash
docker compose up --build
```
- **Frontend:** `http://localhost:5174` (mapped to container port `5173`)
- **Backend:** `http://localhost:5001` (mapped to container port `5000`)

---

## Usage

### Default Seeded Accounts
On startup, `server/src/config/seed.ts` creates/synchronizes two demo users in MongoDB:

| Role | Email | Password | Capabilities |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@test.com` | `password123` | Full lead CRUD (including delete), User management (`/users`), Dashboard, Profile upload |
| **Sales** | `naira@test.com` | `password123` | View, create, and edit leads, Dashboard, Profile upload |

You can sign in using the **Quick Demo Access** cards on `/login`, log in with your own credentials, or register a new `sales` account at `/register`.

### Key Workflows
1. **Monitor Pipeline (`/dashboard`):** View lead totals by status and inspect the status donut chart and source bar chart.
2. **Manage Leads (`/leads`):** Search by name/email, filter by status or source, sort by date, paginate through results, create/view/edit/delete leads via modals, or click **Export CSV** to download `leads.csv`.
3. **Manage Team (`/users` — Admin only):** Create new `admin` or `sales` accounts, inspect user details, or remove inactive accounts.
4. **Update Profile Avatar:** Hover over your avatar at the bottom of the sidebar and click to upload a new profile image to S3.
5. **Switch Theme:** Use the **Dark Mode / Light Mode** toggle in the sidebar footer.

---

## Testing & Scripts

Both packages have independent Jest test suites and build scripts:

### Backend (`server/`)
```bash
cd server
npm test       # Runs Jest unit tests (auth/role/validate middlewares & token generation)
npm run build  # Compiles TypeScript to dist/
npm start      # Runs compiled production server (node dist/server.js)
```

### Frontend (`client/`)
```bash
cd client
npm test       # Runs Jest + React Testing Library tests (e.g. ThemeContext)
npm run lint   # Runs ESLint across the client codebase
npm run build  # Type-checks (tsc -b) and builds production bundle with Vite
```

---

## Deployment

- **Frontend (Vercel):** Configured with `client/vercel.json` to rewrite all routes to `/` for React Router SPA navigation, and `client/.env.production` for production API URL configuration.
- **Backend (AWS EC2 via GitHub Actions):** Pushing to `main` triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which runs `server` Jest tests and deploys the updated `server/Dockerfile` container (`gigflow-api`) on EC2 mapped to `127.0.0.1:5001:5000`.

---

## Screenshots

| Analytics Dashboard | Leads Management |
| :---: | :---: |
| ![Analytics Dashboard](docs/screenshots/dashboard.png) | ![Leads Management](docs/screenshots/leads.png) |

---

## Contributing

Contributions and suggestions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Submit a pull request describing your changes.

---

## Author

**Keshav Gupta**
