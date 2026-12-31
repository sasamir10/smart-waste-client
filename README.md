# EcoLoop

A smart waste collection and recycling platform where customers can schedule doorstep waste pickups, administrators can manage operations and assign operators, and operators can record collected weights and recycling outcomes. EcoLoop provides the frontend experience and role-based workspaces; authentication, business workflows, payments, AI guidance, and database persistence are managed by a separate Express API.

[![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Better Auth](https://img.shields.io/badge/Better_Auth-111827?style=for-the-badge)](https://www.better-auth.com/)

![EcoLoop Preview](public/ecoloop-preview.png)

**Live Preview:** [EcoLoop](https://youreco-loop.vercel.app/)  
**Backend Repository:** [smart-waste-server](https://github.com/sasamir10/smart-waste-server)

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Data & Routing](#data--routing)
- [API Integration](#api-integration)
- [Testing](#testing)
- [Author](#author)

## Features

### Public Website & Waste Category Discovery

- **Home & Informational Pages:** Public landing page (`/`), About (`/about`), Services (`/services`), Privacy Policy (`/privacy`), and Terms and Conditions (`/terms`).
- **Waste Categories & Search:** Browse active waste categories (`/waste-categories`) with search filtering and inspect unit pricing, descriptions, and category images on `/waste-categories/[id]`.
- **Session-Aware Navigation:** Public navigation adapts dynamically to signed-in users and links directly to their role-appropriate workspace.

### Authentication & Role-Based Workspaces

- **Email & Google Sign-In:** Register as a Customer with email/password or sign in with email/password or Google OAuth via Better Auth.
- **Customer Profile Completion:** Newly signed-in Google OAuth Customers missing a phone number are routed to `/complete-profile` before submitting pickup requests.
- **Role-Verified Guards:** `WorkspaceGuard` verifies the Better Auth session and `GET /api/v1/me/profile` role (`ADMIN`, `OPERATOR`, `CUSTOMER`), distinguishes transient network/`5xx` errors from genuine `401` logouts, and redirects users to their authorized workspace.

### Customer Experience

- **Overview & Request Submission:** View request summaries on `/dashboard`, draft multi-category pickups on `/dashboard/request-pickup` with `Asia/Dhaka` dates, pickup slots (`MORNING`, `AFTERNOON`, `EVENING`), and optional waste images uploaded via Cloudinary.
- **Request Tracking & Cancellation:** Search, filter, and paginate requests on `/dashboard/requests`, inspect status timelines and recycling summaries on `/dashboard/requests/[id]`, and cancel eligible requests prior to collection.
- **Payments & Waste Assistant:** Initiate or retry SSLCommerz Sandbox checkout for `AWAITING_PAYMENT` requests, review payment history on `/dashboard/payments`, manage profile details on `/dashboard/profile`, and ask waste/recycling questions via the multi-turn Gemini assistant on `/dashboard/assistant`.

### Operator & Admin Workspaces

- **Operator Workspace (`/operator`):** View assigned requests, schedule pickups, record actual collected weights and collection proof images, and process category-level recycling records (`PENDING` / `PROCESSED`) and request completion on `/operator/recycling`.
- **Admin Workspace (`/admin`):** Monitor platform overview and analytics, approve/reject/assign/reassign/cancel requests, provision and manage Operator accounts, manage Waste Categories, Pricing, Collection Areas, Recycling Centers, and oversee recycling records.

### Responsive Interface & Feedback

- **Responsive Design:** Collapsible mobile navigation, role-specific workspace sidebars, and responsive tables/cards across mobile, tablet, and desktop viewports.
- **Loading, Error & Empty States:** Standardized skeleton variants (`card`, `cards`, `table`, `detail`, `form`), retryable error alerts, empty states, custom 404/error pages, and subtle `prefers-reduced-motion`-aware entrance animations.
- **In-App Notifications:** Header notification bell polls `GET /api/v1/me/notifications`, displays unread counts, and supports marking individual or all notifications as read.

## Tech Stack

- **Framework:** Next.js 16.5 (App Router, Turbopack, Static & Dynamic Routes)
- **Frontend:** React 19, TypeScript 6
- **Styling:** Tailwind CSS 4, `tw-animate-css`, and custom CSS design tokens
- **UI & Icons:** shadcn/ui with `@base-ui/react`, `class-variance-authority`, and `lucide-react`
- **Authentication Client:** Better Auth (`better-auth/react`) with `jwtClient` plugin
- **Validation:** Zod 4
- **Backend:** Separate Express 5 REST API (`smart-waste-server`)
- **Development Tools:** Node.js, npm, TypeScript, ESLint, Prettier

## Getting Started

### Prerequisites

- Node.js compatible with Next.js 16 (Node 20+ / Node 24)
- npm
- A running `smart-waste-server` instance (local or deployed)

### Installation

Clone the repository and navigate to the frontend directory:

```bash
git clone https://github.com/sasamir10/smart-waste-client.git
cd smart-waste-client
```

Install dependencies:

```bash
npm install
```

Create the local environment file from the supplied example:

```powershell
Copy-Item .env.example .env.local
```

### Environment Variables

Configure the following variables in `.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api
NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED=false
```

| Variable                           | Required | Description                                                                                                                                       |
| ---------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL`         | Yes      | Base URL of the `smart-waste-server` API (must be `http://` or `https://` without query/hash). Better Auth origin is derived from its URL origin. |
| `NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED` | No       | Set to `"true"` to enable the Google sign-in button on `/login` and `/register`. Defaults to disabled unless `"true"`.                            |

**Environment variable notes:**

- No server-side secrets (such as MongoDB URIs, Better Auth secrets, Gemini keys, Cloudinary secrets, or SSLCommerz credentials) are stored in `smart-waste-client`.
- In production (Vercel), `NEXT_PUBLIC_API_BASE_URL` must point to the deployed HTTPS Render API URL ending with `/api` (for example, `https://smart-waste-server-mu5n.onrender.com/api`).

### Run Locally

Start `smart-waste-server` separately, then start the Next.js development server:

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:3000
```

## Project Structure

```text
smart-waste-client/
├── app/                            # Next.js App Router pages and layouts
│   ├── about/                      # Public About page
│   ├── admin/                      # Admin workspace routes (/admin, /admin/[section], /admin/requests/[id], /admin/operators/[id])
│   ├── auth/callback/              # Post-OAuth callback handler
│   ├── complete-profile/           # Customer phone completion flow
│   ├── customer/                   # Legacy/alias customer workspace routes
│   ├── dashboard/                  # Customer workspace (/dashboard, /dashboard/[section], /dashboard/requests/[id])
│   ├── dev/connection-check/       # Development API/DB readiness check
│   ├── login/                      # Sign-in page
│   ├── operator/                   # Operator workspace (/operator, /operator/[section], /operator/requests/[id])
│   ├── privacy/                    # Privacy Policy page
│   ├── profile/                    # Shared profile page
│   ├── register/                   # Customer registration page
│   ├── services/                   # Public Services page
│   ├── terms/                      # Terms and Conditions page
│   ├── waste-categories/           # Public waste catalog and [id] details
│   ├── error.tsx                   # Global runtime error boundary
│   ├── globals.css                 # Theme tokens and reduced-motion utilities
│   ├── icon.svg                    # EcoLoop SVG favicon
│   ├── layout.tsx                  # Root layout and EcoLoop metadata
│   ├── not-found.tsx               # Custom 404 page
│   └── page.tsx                    # Public home page
├── components/                     # Feature and shared UI components
│   ├── admin/                      # Admin overview, analytics, master-data, operators, requests, recycling
│   ├── auth/                       # AuthForm, AuthShell, AuthCallback, CompleteProfileForm, WorkspaceGuard
│   ├── catalog/                    # Public category browser and details
│   ├── customer/                   # Customer dashboard, request list/detail, payment history, profile, waste assistant
│   ├── dev/                        # ConnectionCheck component
│   ├── layout/                     # AppShell, SidebarContent, WorkspaceHeader, RoleNavigation, MobileNavigation
│   ├── operator/                   # Operator dashboard, assigned requests, collection detail, recycling workflow
│   ├── public/                     # PublicShell, PublicNavigation, HeroArt, CategoryPreview, FooterCategories
│   ├── requests/                   # Multi-category PickupDraft builder
│   ├── shared/                     # LoadingState skeletons, EmptyState, ImageUpload, NotificationBell, StatusBadge
│   └── ui/                         # Base UI + Tailwind primitives (button, input, dialog, alert-dialog, etc.)
├── lib/                            # API clients, auth helpers, validation, and utilities
│   ├── api/                        # Typed fetch wrappers, ApiError, token deduplication, domain API modules
│   ├── auth/                       # Guard state machine and role redirect helpers
│   ├── navigation/                 # Workspace route definitions
│   ├── auth-client.ts              # Better Auth React client and session refresh helper
│   ├── env.ts                      # Client environment parsing
│   └── ...                         # Domain helpers
├── tests/                          # Node.js unit tests (.test.mjs)
├── .env.example                    # Frontend environment template
├── next.config.ts                  # Next.js configuration
├── package.json                    # Dependencies and scripts
└── tsconfig.json                   # TypeScript configuration
```

## Data & Routing

### Data and Type Definitions

The client parses all API payloads at runtime with Zod schemas in `lib/api/` (`auth.ts`, `admin.ts`, `customer.ts`, `operator.ts`, `public.ts`, `phase7.ts`). Weight values are represented as exact decimal strings (3 decimal places in kg) and monetary totals as BDT strings (2 decimal places) to match backend `Decimal128` precision.

### Application Routes

| Route                                                                                                                                                                                                                                         | Description                                                                                                    | Access                 |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ---------------------- |
| `/`                                                                                                                                                                                                                                           | Home page with category preview and collection overview                                                        | Public                 |
| `/about`, `/services`, `/waste-categories`, `/waste-categories/[id]`                                                                                                                                                                          | Informational pages and active waste category catalog                                                          | Public                 |
| `/privacy`, `/terms`                                                                                                                                                                                                                          | Privacy Policy and Terms and Conditions                                                                        | Public                 |
| `/login`, `/register`, `/auth/callback`                                                                                                                                                                                                       | Email/password and Google OAuth sign-in, registration, and OAuth callback                                      | Public                 |
| `/complete-profile`                                                                                                                                                                                                                           | Customer phone completion after OAuth registration                                                             | Authenticated Customer |
| `/dashboard`, `/dashboard/request-pickup`, `/dashboard/requests`, `/dashboard/requests/[id]`, `/dashboard/payments`, `/dashboard/assistant`, `/dashboard/profile`                                                                             | Customer workspace (overview, pickup draft, requests, details, SSLCommerz payments, Gemini assistant, profile) | `CUSTOMER`             |
| `/operator`, `/operator/dashboard`, `/operator/requests`, `/operator/requests/[id]`, `/operator/schedule`, `/operator/recycling`, `/operator/history`                                                                                         | Operator workspace (overview, assigned requests, collection confirmation, recycling processing, history)       | `OPERATOR`             |
| `/admin`, `/admin/dashboard`, `/admin/requests`, `/admin/requests/[id]`, `/admin/operators`, `/admin/operators/[id]`, `/admin/categories`, `/admin/pricing`, `/admin/areas`, `/admin/recycling-centers`, `/admin/recycling`, `/admin/reports` | Admin workspace (overview, analytics, requests, operators, master data, recycling oversight)                   | `ADMIN`                |
| `/dev/connection-check`                                                                                                                                                                                                                       | Live API and database readiness diagnostic page                                                                | Public                 |

### Authentication and Authorization

- `authClient` (`lib/auth-client.ts`) connects to the Better Auth endpoints on `smart-waste-server` with `credentials: "include"` and the `jwtClient()` plugin.
- After email/password sign-in or OAuth callback, `refreshClientSession()` hydrates the client session atom before navigating, and `WorkspaceGuard` rechecks once on mount if the session atom is still pending hydration.
- Protected API calls obtain a short-lived bearer JWT via `fetchBearerToken(() => authClient.token())` with concurrent request deduplication (`lib/api/errors.ts`).
- `WorkspaceGuard` redirects to `/login` only on genuine unauthenticated states (`!session` after recheck, `401`, `ACCOUNT_INACTIVE`), never on transient `5xx`/`429`/network errors.

### Core Application Workflows

1. **Customer Pickup & Payment:** Customer drafts a multi-category pickup → Admin approves and assigns an Operator → Operator schedules and records actual weights (`AWAITING_PAYMENT`) → Customer initiates SSLCommerz Sandbox checkout from `/dashboard/requests/[id]` or retries from `/dashboard/payments`.
2. **Recycling & Completion:** Once paid (`PAID`), the assigned Operator creates/edits `PENDING` recycling records per category, reconciles `recyclable + non-recyclable = actualKg`, marks each `PROCESSED`, and completes the request (`COMPLETED`).

## API Integration

### Client API Communication

`requestJson` (`lib/api/client.ts`) sends requests to `NEXT_PUBLIC_API_BASE_URL` with `cache: "no-store"`, attaches `Authorization: Bearer <token>` for authenticated routes, and validates responses with Zod.

### Backend API Endpoints

The frontend consumes the following endpoint groups on `smart-waste-server`:

- **Health & Public Catalog:** `GET /api/health/ready`, `GET /api/v1/categories`, `GET /api/v1/categories/:id`
- **Profile & Notifications:** `GET/POST/PATCH /api/v1/me/profile`, `GET /api/v1/me/notifications`, `POST /api/v1/me/notifications/:id/read`, `POST /api/v1/me/notifications/read-all`
- **Customer:** `GET /api/v1/areas`, `POST /api/v1/requests`, `GET /api/v1/me/requests`, `GET /api/v1/requests/:id`, `POST /api/v1/requests/:id/cancel`, `POST /api/v1/me/payments/request/:id/initiate`, `GET /api/v1/me/payments`
- **Operator:** `GET /api/v1/operator/requests`, `GET /api/v1/operator/requests/:id`, `POST /api/v1/operator/requests/:id/schedule`, `POST /api/v1/operator/requests/:id/collection`, `GET /api/v1/operator/recycling-centers`, `/api/v1/operator/recycling*`
- **Admin:** `/api/v1/admin/overview`, `/api/v1/admin/analytics`, `/api/v1/admin/operators*`, `/api/v1/admin/categories*`, `/api/v1/admin/areas*`, `/api/v1/admin/recycling-centers*`, `/api/v1/admin/requests*`, `/api/v1/admin/recycling*`, `/api/v1/admin/payments`
- **AI & Uploads:** `POST /api/v1/assistant/waste`, `POST /api/v1/uploads`

### External Services

| Service                          | Purpose                                                                      |
| -------------------------------- | ---------------------------------------------------------------------------- |
| `smart-waste-server`             | REST API, Better Auth server, MongoDB persistence, and provider integrations |
| Google OAuth (via Better Auth)   | Optional social sign-in on `/login` and `/register`                          |
| SSLCommerz Sandbox (via backend) | Hosted checkout redirect and payment verification                            |

## Testing

Run the automated unit test suite:

```bash
npm test
```

Run ESLint:

```bash
npm run lint
```

Run TypeScript typechecking:

```bash
npm run typecheck
```

Create a production build and start it locally:

```bash
npm run build
npm start
```

The existing `tests/*.test.mjs` suite (24 tests) covers token error classification and deduplication, `WorkspaceGuard` resilience decisions, role redirects, customer sidebar routes, payment history references and Dhaka date formatting, recycling summary mapping, assistant history bounds, phone validation, pickup draft/submission guards, exact decimal/gram calculations, and admin master-data/filter validation.

## Author

**Sabbir Ahmed Samir**

- GitHub: [@sasamir10](https://github.com/sasamir10)
- LinkedIn: [Sabbir Ahmed Samir](https://linkedin.com/in/sabbirahmed10)
