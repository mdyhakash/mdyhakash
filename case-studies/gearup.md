- **Period:** 2025 – 2026
- **Type:** Personal Full-Stack Project
- **My Role:** Full-Stack Developer
- **Live:** [gearup-frontend-seven.vercel.app](https://gearup-frontend-seven.vercel.app/)

---

> **Domain:** Peer-to-Peer & Multi-Vendor Outdoor / Equipment Rental Marketplace\
**Repositories:** `gearup-frontend` (Next.js 16 App Router) & `gearup-backend` (Express 5 + Prisma + PostgreSQL)

### 1. Project Overview & Problem Statement

**Domain**

**GearUp** is a full-stack, multi-role **equipment and gear rental marketplace** where gear providers list equipment for daily rental and customers discover, book across custom date ranges, pay online, and review returned gear.

**Target Users**

1. **Customers (`CUSTOMER`):** Renters browsing equipment catalogs, filtering by price/condition/category, managing a multi-item rental cart with pickup/return date ranges, paying via SSLCommerz, tracking rental lifecycles, and submitting post-return reviews.
2. **Providers (`PROVIDER`):** Gear owners/vendors who list and manage inventory (`GearItems`), track stock levels, and process incoming rental orders through a strict state machine (`PLACED` → `CONFIRMED` → `PAID` → `PICKED_UP` → `RETURNED`).
3. **Administrators (`ADMIN`):** Platform moderators who manage gear categories, monitor platform-wide revenue and rental analytics, moderate gear listings, and activate/block user accounts.

**Core Problems Solved**

- **Inventory & Overbooking Prevention:** Ensures stock is atomically decremented when an order is placed and automatically restored if a customer cancels a `PLACED` order or when a provider marks an order `RETURNED`.
- **End-to-End Rental Lifecycle Enforcement:** Prevents invalid order state transitions (e.g., picking up unpaid gear or reviewing unreturned gear) through server-side state machine validation.
- **Seamless Multi-Role Access & Session Continuity:** Separates public catalog browsing from role-scoped dashboards (`/dashboard`, `/provider-dashboard`, `/admin-dashboard`) while transparently refreshing expired short-lived access tokens at the Next.js edge/proxy layer.
- **Verified Payment Synchronization:** Integrates SSLCommerz payment initiation and server-to-server `val_id` validation inside a database transaction so `Payment` and `RentalOrder` statuses never drift out of sync.

### 2. Full-Stack Architecture & Tech Stack

#### Frontend (`gearup-frontend`)

- **Framework:** Next.js `16.2.12` (App Router, Server Components, Server Actions) with React `19.2.4` and TypeScript `5`
- **Styling & UI:** Tailwind CSS `v4`, `shadcn/ui` (`radix-ui`), `lucide-react`, `sonner` (toast notifications), `next-themes` (dark/light mode)
- **State Management:** `zustand` (`^5.0.14`) with `persist` middleware (`localStorage` key `gearup-cart`) for client-side cart state
- **Date & Forms:** `date-fns` (`^4.4.0`) + `react-day-picker` (`^10.0.1`) for rental date-range selection
- **Edge/Route Guard:** Next.js `proxy.ts` verifying JWT cookies and executing transparent token refresh

#### Backend (`gearup-backend`)

- **Runtime & Framework:** Node.js with Express `5.2.1`, TypeScript `6`, bundled via `tsup` (with `vercel.json` deployment config)
- **Database & ORM:** PostgreSQL with Prisma ORM (`@prisma/client` `^7.9.1`, `@prisma/adapter-pg` `^7.8.0`) using modular multi-file Prisma schemas (`prisma/schema/*.prisma`)
- **Validation:** `zod` (`^4.4.3`) via `validateRequest` middleware
- **Authentication & Security:**
  - `bcryptjs` for password hashing
  - `jsonwebtoken` for dual-token JWT auth (`accessToken` 15m, `refreshToken` 7d) stored in `httpOnly` cookies (with `Bearer` header fallback in `auth` middleware)
  - `passport` + `passport-google-oauth20` for stateless Google OAuth 2.0 login & account linking
  - `cors` (credentials enabled for `frontend_url`) & `cookie-parser`
- **Third-Party Integrations:**
  - **SSLCommerz (`sslcommerz-lts` `^1.2.0`):** Hosted payment gateway (BDT currency) for initiating checkout sessions and validating `val_id` callbacks
  - **Google OAuth 2.0:** Social authentication with automatic profile creation and email-based account linking

### 3. Role-Based Dashboards & Core User Flows

#### Public Storefront (`(public)`)

- **Catalog & Multi-Criteria Filtering (`/gear`):** Server-rendered browse page supporting keyword search (`searchTerm` across `name`, `description`, `brand`), category filtering, brand filtering, min/max daily rate range, gear condition (`NEW`, `GOOD`, `FAIR`, `DAMAGED`), availability toggle, sorting, and pagination.
- **Gear Detail & Cart (`/gear/[id]`, `/cart`):** Displays gear specs, provider info, and customer reviews; users add items to the persistent Zustand cart, pick pickup/return dates via calendar popover, review the calculated subtotal and 8% UI service-fee estimate, and submit a rental order.

#### Customer Dashboard (`/dashboard`)

- **Overview:** KPI cards (`Active Rentals`, `Total Spent`, `Pending Payment`, `Reviews Given`) and recent orders with quick `PayNowButton` triggers for `CONFIRMED` orders.
- **Orders (`/dashboard/orders`, `/dashboard/orders/[id]`):** View rental history, filter by status, cancel `PLACED` orders (restoring stock), or initiate SSLCommerz payment for `PLACED`/`CONFIRMED` orders.
- **Payments (`/dashboard/payments`):** View payment history and transaction receipts.
- **Reviews (`/dashboard/reviews`):** Submit 1–5 star ratings and comments strictly for `RETURNED` rental orders (enforced by a unique constraint per customer, gear item, and order).
- **Profile (`/dashboard/profile`):** Update user profile details (`name`, `phone`, `address`, `bio`, `profilePhoto`).

#### Provider Dashboard (`/provider-dashboard`)

- **Overview:** Displays listed gear count and quick navigation.
- **Inventory Management (`/provider-dashboard/gear`, `/provider-dashboard/gear/new`):** Create, edit, and delete owned `GearItems` (with ownership checks on `PUT`/`DELETE`).
- **Order Fulfillment (`/provider-dashboard/orders`):** View orders containing the provider's gear, inspect order details, and advance statuses (`PLACED` → `CONFIRMED` / `CANCELLED`, `PAID` → `PICKED_UP`, `PICKED_UP` → `RETURNED`).

#### Admin Dashboard (`/admin-dashboard`)

- **Overview Analytics:** Platform-wide KPI cards (`Total Users`, `Active Gear`, `Total Rentals`, `Platform Revenue`) alongside `LineChart` (Revenue by month), `DonutChart` (Rentals by status), and `BarChart` (Gear by category).
- **User Management (`/admin-dashboard/users`):** Search/filter users by role and status; toggle `ACTIVE` / `BLOCKED` status (protected against blocking `ADMIN` accounts).
- **Category Management (`/admin-dashboard/categories`):** Full CRUD for marketplace categories.
- **Gear & Order Moderation (`/admin-dashboard/gear`, `/admin-dashboard/orders`):** Inspect and moderate all platform gear listings and override/manage rental orders.

### 4. Database Schema & API Design

#### Core Prisma Models & Relationships

| Model | Table | Key Fields & Relations |
| :-- | :-- | :-- |
| `User` | `users` | `id` (UUID), `email` (unique), `password?`, `provider` (`CREDENTIALS`, `GOOGLE`), `googleId?`, `role` (`CUSTOMER`, `PROVIDER`, `ADMIN`), `status` (`ACTIVE`, `BLOCKED`). 1:1 `Profile`, 1:N `GearItems`, `RentalOrder`, `Payment`, `Review`. |
| `Profile` | `profiles` | `id`, `profilePhoto?`, `bio?`, `userId` (unique FK → `User`, cascade delete). |
| `Category` | `categories` | `id`, `name`, `description?`. 1:N `GearItems`. |
| `GearItems` | `gear_items` | `id`, `providerId` (FK → `User`), `categoryId` (FK → `Category`), `name`, `description`, `brand?`, `image?`, `dailyRate`, `stock`, `condition` (`GearCondition`), `isAvailable`. |
| `RentalOrder` | `rental_orders` | `id`, `customerId` (FK → `User`), `startDate`, `endDate`, `totalAmount`, `status` (`RentalStatus`). 1:N `RentalOrderItem`, `Payment`, `Review`. |
| `RentalOrderItem` | `rental_order_items` | `id`, `rentalOrderId` (FK), `gearItemId` (FK), `quantity`, `dailyRate`, `subtotal`. |
| `Payment` | `payments` | `id`, `rentalOrderId` (FK), `customerId` (FK), `transactionId` (unique), `amount`, `status` (`PENDING`, `COMPLETED`, `FAILED`), `paidAt?`. |
| `Review` | `reviews` | `id`, `customerId`, `gearItemId`, `rentalOrderId`, `rating`, `comment?`. Unique composite `[customerId, gearItemId, rentalOrderId]`. |

#### Key REST API Endpoints (`gearup-backend/src/app.ts`)

- **Auth (`/api/auth`):** `POST /register`, `POST /login`, `GET /google`, `GET /google/callback`, `POST /refresh-token`, `POST /logout`, `GET /me`, `PATCH /me`
- **Categories (`/api/categories`):** `GET /`, `GET /:id`, `POST /` (`ADMIN`), `PATCH /:id` (`ADMIN`), `DELETE /:id` (`ADMIN`)
- **Gear (`/api/gear`):** `GET /` (paginated + filtered), `GET /:id`, `POST /` (`PROVIDER`), `PUT /:id` (`PROVIDER`, `ADMIN`), `DELETE /:id` (`PROVIDER`, `ADMIN`)
- **Rentals (`/api/rentals` & `/api/provider/orders`):** `POST /api/rentals` (`CUSTOMER`), `GET /api/rentals` (`CUSTOMER`), `GET /api/rentals/:id` (authenticated owner/provider/admin), `PATCH /api/rentals/:id/cancel` (`CUSTOMER`), `GET /api/provider/orders` (`PROVIDER`), `PATCH /api/provider/orders/:id` (`PROVIDER`, `ADMIN`)
- **Payments (`/api/payments`):** `POST /create` (`CUSTOMER`), `POST /confirm` (SSLCommerz callback), `GET /` (`CUSTOMER`), `GET /:id`
- **Reviews (`/api/reviews`):** `POST /` (`CUSTOMER`), `GET /my-reviews` (`CUSTOMER`), `GET /:gearItemId` (includes aggregated `averageRating`)
- **Admin (`/api/admin`):** `GET /users`, `PATCH /users/:id`, `GET /gear`, `GET /rentals`

### 5. Deep Dive: Engineering Challenges & Solutions

#### Challenge 1: Atomic Stock Reservation & Rental Lifecycle State Machine

**Problem:** Concurrent rental bookings or premature cancellations/returns can cause negative inventory or invalid order states (e.g., marking an unpaid order as `PICKED_UP` or reviewing gear before it is returned).

**Solution:**

- In `gearup-backend/src/modules/rental/rental.service.ts`, `createRentalOrder` wraps stock verification, `dailyRate * quantity * days` calculation, stock decrement, and `RentalOrder` + `RentalOrderItem` creation inside `prisma.$transaction`.
- `cancelRentalOrder` (restricted to `PLACED` orders) and `updateOrderStatus` (when transitioning to `RETURNED`) atomically increment `gearItems.stock` inside `prisma.$transaction`.
- Provider status updates are guarded by a strict `validTransitions` map (`PLACED` → `["CONFIRMED", "CANCELLED"]`, `CONFIRMED` → `["CANCELLED"]`, `PAID` → `["PICKED_UP"]`, `PICKED_UP` → `["RETURNED"]`), preventing out-of-order state jumps.

#### Challenge 2: Transparent JWT Refresh & Role-Based Route Protection at the Edge

**Problem:** Short-lived `accessToken` cookies (15 minutes) expire frequently during active sessions, and users must be strictly isolated to their role's dashboard (`/dashboard`, `/provider-dashboard`, `/admin-dashboard`) without client-side flicker.

**Solution:**

- Implemented `gearup-frontend/proxy.ts` to intercept non-static routes before rendering.
- When `accessToken` is missing or invalid but a valid `refreshToken` cookie exists, `proxy.ts` calls `getNewAccessToken(refreshToken)` against the backend, verifies the new JWT, attaches the refreshed `accessToken` cookie to the outgoing `NextResponse`, and seamlessly continues the request.
- Enforces RBAC by matching `protectedPrefixes` against the decoded JWT `role` and redirecting unauthorized users to their own `roleDashboard` (or `/login` if unauthenticated, clearing stale cookies).

#### Challenge 3: Payment & Order Status Synchronization via SSLCommerz Validation

**Problem:** Client-side redirects from a payment gateway cannot be trusted alone to mark an order as paid, and failed/cancelled payments must not leave orders in an inconsistent state.

**Solution:**

- `paymentService.initiatePayment` (`gearup-backend/src/modules/payment/payment.service.ts`) verifies order ownership, checks that order status is `PLACED` or `CONFIRMED`, prevents duplicate `COMPLETED` payments, generates a unique `GEARUP-${rentalOrderId}-${Date.now()}` transaction ID, creates a `PENDING` `Payment` record, and returns SSLCommerz's `GatewayPageURL`.
- On callback (`POST /api/payments/confirm`), `paymentService.validatePayment` performs a server-to-server `sslcommerzUtils.validatePayment(val_id)` check. Only when SSLCommerz returns `VALID` or `VALIDATED` does it execute a `prisma.$transaction` updating `Payment.status` to `COMPLETED` (with `paidAt`) and `RentalOrder.status` to `PAID`, then redirects the user to `/payment/success`, `/payment/failed`, or `/payment/cancel`.

### 6. System & Data Flow Diagram


## Entity Relationship Diagram (ERD)

![GearUp Database ERD](/ERD.jpg)

## Preview

![GearUp Screen 1](/screenshots/gearup-1.png)

![GearUp Screen 2](/screenshots/gearup-2.png)

![GearUp Screen 3](/screenshots/gearup-3.png)

![GearUp Screen 4](/screenshots/gearup-4.png)

![GearUp Screen 5](/screenshots/gearup-5.png)
