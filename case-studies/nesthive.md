- **Period:** 2026
- **Type:** Personal Full-Stack Project
- **My Role:** Full-Stack Developer
- **Live:** [nesthive-frontend.vercel.app](https://nesthive-frontend.vercel.app/)

---

> **Domain:** Shared Housing, Room & Property Rental, and Co-Living Management Platform\
**Repositories:** `nesthive-frontend` (Next.js 16 / React 19) & `nesthive-backend` (Express 5 / Prisma 7 / PostgreSQL / Redis)

### 1. Project Overview & Problem Statement

#### Domain & Purpose

**NestHive** is a full-stack **shared housing, room-level property rental, and co-living management platform**. Unlike traditional real-estate listing sites that stop at lead generation, NestHive manages the **entire rental lifecycle**—from verified property onboarding and room-capacity-aware applications to roommate compatibility matching, digital deposit payments (in `BDT` via bKash), active lease management, shared utility bill splitting, and maintenance ticketing.

#### Target User Roles

The platform enforces a 4-role ecosystem defined in `prisma/schema/enum.prisma`:

1. **`TENANT` (Seekers & Residents):** Browse published properties/rooms, set roommate preferences, schedule viewings, submit room applications, pay deposits/rent/utility splits, and raise maintenance requests.
2. **`OWNER` (Landlords & Hosts):** Complete KYC verification, list properties (`APARTMENT`, `HOUSE`, `STUDIO`, `HOSTEL`) and individual rooms (`SINGLE`, `SHARED`), assign property managers, review viewing requests and applications, and track rent/utility collections.
3. **`MANAGER` (Property Operations):** Onboarded by Admins or Owners to oversee assigned properties (`Property.managerId`) and resolve assigned `MaintenanceRequest` tickets.
4. **`ADMIN` (Platform Moderators):** Verify Owner KYC documents, moderate user statuses (`ACTIVE`, `BLOCKED`, `DELETED`), provision managers, and audit platform-wide leases, payments, and `AuditLog` trails.

#### Core Problem Solved

In urban shared-housing markets, tenants face unverified listings, opaque roommate matching, and manual rent/utility tracking, while landlords struggle with KYC trust, double-bookings on shared rooms, and fragmented maintenance coordination. NestHive unifies these workflows into a single **transactional, role-isolated platform** backed by strict database constraints and automated payment/refund safeguards.

### 2. Full-Stack Architecture & Tech Stack

#### Frontend (`nesthive-frontend`)

- **Framework & Language:** Next.js `16.4.2` (App Router with `(marketing)`, `(auth)`, `(portal)`, and `payment` route groups), React `19.3.1`, TypeScript `5`.
- **UI & Styling:** Tailwind CSS `4`, `shadcn/ui` + `radix-ui`, `lucide-react` icons, `framer-motion` animations, `recharts` analytics, `sonner` toast notifications, and `next-themes`.
- **State Management & Data Fetching:**
  - **Client/Auth State:** **Zustand `5`** (`src/store/auth.store.ts`) with `persist` middleware (`nesthive-auth`), synchronizing `nesthive.token` and `nesthive.role` across `localStorage` and browser cookies.
  - **Server State:** **TanStack React Query `v5`** (`src/providers/query-provider.tsx`) configured with `staleTime: 60_000`, `refetchOnWindowFocus: false`, and `retry: 1`, paired with modular query/mutation hooks (`src/hooks/*`).
- **Forms & Validation:** `react-hook-form` + `@hookform/resolvers` + `zod` (`v4`).
- **HTTP Layer:** **Axios** (`src/api/client.ts`) with a request interceptor injecting `Authorization: Bearer <token>` and a response interceptor normalizing backend `ApiErrorResponse` payloads into structured `Error` objects.

#### Backend (`nesthive-backend`)

- **Runtime & Framework:** Node.js + **Express `5.2.1`** + TypeScript (`tsx` for dev, `tsup` for production bundling, Biome for linting/formatting).
- **Security & API Governance:**
  - `helmet` (security headers with `crossOriginResourcePolicy: "cross-origin"`), `cors`, `cookie-parser`.
  - `express-rate-limit` (`200` requests per `15` minutes across `/api`).
  - `zod` (`v4`) request validation middleware (`validateRequest.ts`) and centralized `globalErrorHandler.ts`.
  - Interactive OpenAPI/Swagger documentation mounted at `/api-docs` (`src/app/docs/swagger.ts`).
- **ORM & Database Layer:** **Prisma `7.9.1`** (`@prisma/client` + `@prisma/adapter-pg`) connected to **PostgreSQL** (`pg`), using a modular **19-file Prisma schema** (`prisma/schema/*.prisma`) generating a typed client into `src/generated/prisma`.
- **Caching & Ephemeral State:** **Redis `6`** (`src/app/lib/redis.ts`) used for 5-minute OTP registration/password-reset payloads and bKash OAuth token caching.
- **Authentication System:**
  - **Credential Auth:** `bcryptjs` password hashing + 6-digit OTP email verification (`Nodemailer` + `EJS` templates in `src/app/templates/*.ejs`).
  - **OAuth:** Google Sign-In via `google-auth-library` (`src/app/lib/googleauth.ts`).
  - **Tokens & RBAC:** Dual JWT (`accessToken` + `refreshToken` via `jsonwebtoken`), enforced on the backend by `auth(...requiredRoles)` (`src/app/middleware/checkAuth.ts`) and on the frontend edge by Next.js `src/proxy.ts`.
- **Media & Payment Integrations:**
  - **Media Pipeline:** `multer` (`memoryStorage`) + `cloudinary` (`upload_stream` to folders such as `nesthive/owner-kyc`).
  - **Payments:** **bKash Tokenized Checkout API** (`src/app/lib/bkash.ts`) supporting checkout creation, execution, status query, and automated refunds in `BDT` (with `PaymentGateway` enum also modeling `SSLCOMMERZ` and `STRIPE` for future gateway expansion).

### 3. Multi-Role Ecosystem & Core Workflows

#### Tenant (`TENANT`) Journey

1. **Onboarding:** Registers via `/register` (5-minute Redis-backed OTP email verification) or Google OAuth.
2. **Discovery & Roommate Matching:** Searches/filters published properties on `/browse` by city, area, room type (`SINGLE` / `SHARED`), max rent, and amenities (`useBrowse.ts`). Optionally configures `RoommatePreference` (`/tenant/roommates`) to discover compatible un-housed tenants via `findMatches`.
3. **Viewing & Application:** Schedules a `ViewingRequest` for a `PUBLISHED` room, then submits an `Application` (prevented from duplicating an active `PENDING`/`APPROVED` application).
4. **Deposit & Lease Activation:** Once approved by the Owner, initiates a `DEPOSIT` payment (`1` month rent + `1` month security deposit) via bKash (`/api/v1/payment/initiate-deposit`). Upon execution/confirmation, an active `Lease` and `RoomOccupant` record are created.
5. **Residency Operations:** Pays monthly `RENT`, creates or settles `UTILITY` bill splits (`/tenant/utilities`), submits `MaintenanceRequest`s with optional photo evidence (`/tenant/maintenance`), or terminates an active lease.

#### Owner (`OWNER`) Journey

1. **Registration & KYC Verification:** Registers via dedicated OTP flow (`owner.service.ts`), then uploads national ID (`nidNumber`) and KYC documents (`/owner/kyc`) streamed to Cloudinary and stored in `Document` (`OWNER_KYC`).
2. **Listing Management:** Creates `Property` and child `Room` entities in `DRAFT` status. Publishing (`publishProperty`, `publishRoom`) is gated behind `OwnerVerificationStatus.APPROVED`.
3. **Operations & Delegation:** Creates `Manager` accounts (`/owner/managers`) and assigns them to properties (`assignManager`). Reviews tenant `ViewingRequest`s and `Application`s (`/owner/applications`), setting `paymentDeadline` on approval or `rejectionReason` on rejection.
4. **Financials:** Monitors `Lease` lifecycles, `Payment` histories (`/owner/payments`), and room `UtilityBill` settlements.

#### Manager (`MANAGER`) Journey

1. **Provisioning:** Created by `ADMIN` or `OWNER` with an auto-generated temporary password (`needPasswordChange: true`) and welcomed via `welcome-manager.ejs`.
2. **Property & Maintenance Oversight:** Views assigned properties (`/manager/properties`) and leases (`/manager/leases`), and transitions assigned `MaintenanceRequest`s from `OPEN` → `IN_PROGRESS` → `RESOLVED` with `resolutionNote`s.

#### Admin (`ADMIN`) Journey

1. **KYC Moderation:** Reviews pending owner KYC submissions (`/admin/kyc`), approving or rejecting with a reason; every decision writes an `AuditLog` (`KYC_APPROVED` / `KYC_REJECTED`) and dispatches an EJS status email.
2. **User & Platform Governance:** Manages user accounts (`/admin/users`, blocking/unblocking non-admin users), audits system-wide `Lease`, `Payment`, `MaintenanceRequest`, and `AuditLog` (`/admin/audit`) records.

### 4. Database Modeling & Backend Logic

#### Core Entities & Relationships (19 Prisma Models)

- **Identity & Role Profiles:** `User` (`1:1` optional) → `Tenant`, `Owner`, `Manager`, `Admin`. `User` also owns `Notification[]` and `AuditLog[]`.
- **Inventory:** `Owner` (`1:N`) → `Property` (`1:N`) → `Room`. `Manager` (`1:N`) → `Property` (via `managerId`, `onDelete: SetNull`).
- **Occupancy & Matching:** `Room` (`1:N`) → `RoomOccupant` (`ACTIVE` / `MOVED_OUT`, `@@unique([roomId, tenantId, moveInDate])`). `Tenant` (`1:1`) → `RoommatePreference`.
- **Leasing Pipeline:** `Room` + `Tenant` → `ViewingRequest` (`@@unique([roomId, tenantId, requestedAt])`) and `Application` (`1:1` optional) → `Lease` (`1:N` → `Payment[]`).
- **Co-Living & Operations:** `Room` (`1:N`) → `UtilityBill` (`@@unique([roomId, month])`) (`1:N`) → `UtilityBillSplit` (`@@unique([utilityBillId, tenantId])`, `1:1` → `Payment`). `Room` + `Tenant` + `Manager` → `MaintenanceRequest`. `Document` links polymorphic-style optional FKs (`ownerId`, `propertyId`, `roomId`, `leaseId`).

#### Enforced Backend Business Rules

- **KYC Publishing Gate (`property.service.ts`, `room.service.ts`):** Both `publishProperty` and `publishRoom` verify `owner.verificationStatus === OwnerVerificationStatus.APPROVED` before transitioning `ListingStatus` from `DRAFT` to `PUBLISHED`.
- **Capacity & Availability Sync (`application.service.ts`, `lease.service.ts`):** Approving an application or terminating a lease runs inside `prisma.$transaction`, incrementing/decrementing `Room.occupantCount`. When `occupantCount >= capacity`, the room automatically transitions to `DRAFT` to delist it from public search; upon lease termination, it restores `PUBLISHED` if `newOccupantCount < capacity`.
- **Utility Bill Splitting (`utilityBill.service.ts`):** Restricted to the room's `Owner` or an `ACTIVE` `RoomOccupant`. Enforces one bill per room per month (`unique_monthly_bill`), requires at least one active occupant, and supports `EQUAL` (rounded to 2 decimals) or `CUSTOM` splits validated within a `0.5` BDT rounding tolerance (`Math.abs(totalCalculated - totalAmount) <= 0.5`).
- **Roommate Compatibility Scoring (`roommatePreference.service.ts`):** Excludes tenants with `ACTIVE` `RoomOccupant` records, pre-filters overlapping budget ranges in SQL, and ranks candidates out of `100` points: `50` pts for budget overlap ratio, `30` pts for matching `preferredArea`, and up to `20` pts (`4` pts per shared lifestyle tag).

### 5. Deep Dive: Engineering Challenges & Solutions

#### Challenge 1: Preventing Double-Bookings & Payment Race Conditions with Auto-Refunds

**Problem:** In shared rooms (`capacity > 1`) or high-demand single rooms, multiple tenants can be approved (`ApplicationStatus.APPROVED`) and simultaneously initiate deposit payments. If two tenants complete bKash checkout for the last remaining bed, the system risks overbooking `Room.capacity`.

**Code-Level Solution:**

- In `nesthive-backend/src/app/module/payment/payment.service.ts` (`finalizeDepositPayment`), the entire confirmation runs inside `prisma.$transaction(async (tx) => { ... })`.
- Inside the transaction, the service re-queries `tx.room.findUnique` and checks `room.occupantCount >= room.capacity`.
- If another applicant secured the last spot while the payment was in flight, the backend automatically calls `refundBkashPayment()` via the bKash API, updates the `Payment` record to `PaymentStatus.REFUNDED` (storing `refundTrxId`, `refundAmount`, `refundReason`), marks the `Application` as `REJECTED`, and throws a `409 Conflict` (`AppError`) explaining the automatic full refund.
- Otherwise, it atomically marks the payment `PAID`, creates the `Lease` and `RoomOccupant`, increments `Room.occupantCount`, and links `payment.leaseId`.

#### Challenge 2: Redis-Backed bKash Token Lifecycle & Two-Phase OTP Registration

**Problem:**

1. bKash's Tokenized Checkout API requires an `id_token` (1-hour validity) and `refresh_token` (28-day validity); requesting a new grant on every payment call adds latency and risks rate-limiting.
2. Storing unverified user registrations directly in PostgreSQL pollutes `users` with abandoned accounts and complicates email uniqueness.

**Code-Level Solution:**

- **bKash Token Caching (`src/app/lib/bkash.ts` → `getBkashIdToken`):** Stores `bkash:idToken` (`EX: 3600s`) and `bkash:refreshToken` (`EX: 2419200s`) in Redis. Before any payment call, it checks `redisClient.ttl(IdTokenKey)`; if `TTL <= 600s` and a valid refresh token exists (`TTL > 600s`), it proactively refreshes via `/tokenized/checkout/token/refresh` before falling back to `/token/grant`.
- **Two-Phase OTP Registration (`auth.service.ts` & `owner.service.ts`):** On signup, the password is hashed with `bcryptjs` and staged in Redis (`tenant-registration-data:<email>` / `owner-registration-data:<email>`) alongside a `crypto.randomInt(100000, 1000000)` OTP, both with a `5 * 60` second TTL. PostgreSQL rows (`User` + `Tenant`/`Owner`) are only created after `verifyEmail` / `verifyOwnerEmail` validates and deletes the Redis keys.

#### Challenge 3: Cross-Origin Split-Layer RBAC & Multi-Filter Property/Room Search

**Problem:** With `nesthive-frontend` and `nesthive-backend` deployed on separate origins, relying solely on `HttpOnly` cross-site cookies can fail in strict browsers, while relying solely on client-side state leaves Next.js App Router portals vulnerable to unauthenticated flashes. Additionally, tenants need fast multi-criteria property/room filtering across nested relational fields.

**Code-Level Solution:**

- **Split-Layer RBAC:**
  - `nesthive-frontend/src/api/client.ts` sets `withCredentials: false` and attaches `Authorization: Bearer <token>` from `localStorage` on every Axios request.
  - `nesthive-frontend/src/store/auth.store.ts` (`useAuthStore`) mirrors `nesthive.token` and `nesthive.role` into first-party cookies (`SameSite=Lax`), enabling Next.js 16 edge `src/proxy.ts` to intercept `/admin/*`, `/owner/*`, `/tenant/*`, and `/manager/*` requests server-side and redirect unauthorized roles to their respective dashboards before rendering.
  - Every protected backend route enforces `auth(...requiredRoles)` (`src/app/middleware/checkAuth.ts`), which verifies the JWT signature, validates `requiredRoles`, and re-checks `prisma.user.findUnique` to block `UserStatus.BLOCKED` accounts in real time.
- **Dynamic Multi-Filter Search:**
  - `property.service.ts` (`getAllProperties`) and `room.service.ts` (`getAllRooms`) dynamically compose typed `PropertyWhereInput[]` / `RoomWhereInput[]` arrays (`searchTerm` across `title`/`city`/`area`, `minRent`/`maxRent` via `rooms: { some: { rentAmount: { gte, lte } } }`, `minCapacity`, `roomType`, and pagination metadata).
  - `nesthive-frontend/src/hooks/useBrowse.ts` pairs TanStack Query (`useProperties`) with `useMemo` client-side refinement (amenities, room-type matching, and multi-mode sorting) and pagination.

### 6. System & Booking Flow Diagram


## Entity Relationship Diagram (ERD)

![NestHive Database ERD](/nesthive-erd.png)

## Preview

![NestHive Screen 1](/screenshots/nesthive-1.png)

![NestHive Screen 2](/screenshots/nesthive-2.png)

![NestHive Screen 3](/screenshots/nesthive-3.png)

![NestHive Screen 4](/screenshots/nesthive-4.png)

![NestHive Screen 5](/screenshots/nesthive-5.png)
