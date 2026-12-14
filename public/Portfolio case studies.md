# Portfolio case studies

Dec 14, 2026 · @mdyhakash

## Creative Education Consultancy Platform

### 1. Project Overview & Elevator Pitch

Creative Education Consultancy is a full-stack, CMS-driven overseas education consultancy platform built with Next.js 16 (App Router + Turbopack) and React 19. It serves prospective international students (and parents for boarding/schooling pathways) exploring study-abroad destinations, universities, and boarding schools, while giving internal counselors and administrators a unified portal to manage content and capture qualified leads directly into an external Education CRM.

**Target Audience**

- **Students & Parents:** Searching for study destinations, universities, boarding schools, scholarships, events, and 1-on-1 counseling.
- **Consultancy Admins & Counselors:** Managing dynamic site sections, institutions, filter taxonomies, events, blogs, and incoming CRM leads.

**Core Problem Solved:** Replaces static, hard-to-maintain consultancy websites with a section-driven CMS and real-time CRM lead pipeline, ensuring marketing/content updates require zero code deploys while every inquiry (from Contact Us, Book Appointment, Country pages, or Event registrations) lands in the CRM with structured metadata.

### 2. System Architecture & Tech Stack

**Frontend & UI**

- **Framework:** Next.js 16.3.5 (App Router, Turbopack, SSR/SSG + Client Components) & React 19.2.8
- **Styling & UI Primitives:** Tailwind CSS v4, Radix UI (Dialog, Popover, Tabs, Select, AlertDialog, Tooltip), lucide-react, cmdk, framer-motion, gsap, embla-carousel-react, swiper
- **Forms & Validation:** react-hook-form (v7.89), yup (v1.7), zod (v4.6), react-phone-number-input, jodit-react (rich text editor)
- **State & Data Fetching:** @tanstack/react-query (v5.103), @tanstack/react-table (v8.21), axios, cookies-next / js-cookie

**Backend & External Integrations**

- **Primary CMS/Admin Backend:** REST API (`config.backend_url`) backed by Prisma ORM (handling Country, Section, Event, Blog, Settings, Gallery, etc. with structured metadata and `quick_facts` JSON fields).
- **External Education CRM (sveducrm.com):** Integrated via Next.js App Router API Route Handlers (`/api/base-filter`, `/api/info-form/website`, `/api/lead`) acting as a server-side proxy to avoid CORS issues, hide `CRM_API_URL`, and normalize headers (`Accept: application/json`).

**Why This Stack Fits Well**

- Next.js App Router + Route Handlers cleanly separates public SEO-friendly pages (`/countries/[country]`, `/universities/[slug]`, `/course-finder`, `/events/[id]`) from authenticated `/admin/*` routes and server-side CRM proxies.
- TanStack Query + `useSection` / `useSectionLoadState` hooks standardize caching, loading/error states, and optimistic invalidation across 25+ admin modules.

```mermaid
flowchart TB
    subgraph Client["Client Browser (React 19 + Tailwind v4)"]
        PublicUI["Public Views (Course Finder, Countries, Services, Events)"]
        LeadForm["Shared LeadForm (React Hook Form + Yup)"]
        AdminUI["Admin Portal (/admin/* + TanStack Query & Table)"]
    end
    subgraph NextServer["Next.js 16 App Router (Turbopack)"]
        SSR["SSR / SSG Pages & dataFetcherRSC"]
        ProxyRoutes["API Route Handlers (/api/lead, /api/base-filter, /api/info-form/website)"]
    end
    subgraph Backends["Backend Services & Storage"]
        CMS["Primary CMS Backend (REST API + Prisma ORM)"]
        DB["Database (Sections, Countries, Events, Settings, Gallery)"]
        CRM["External Education CRM (sveducrm.com)"]
    end
    PublicUI --> SSR
    PublicUI --> LeadForm
    AdminUI --> CMS
    SSR --> CMS
    LeadForm --> ProxyRoutes
    ProxyRoutes --> CRM
    CMS --> DB
```

### 3. Key Features & User Flows

**Public User Flows**

- **Course & Institution Finder (`/course-finder` & Home Hero Search):**
  - Segmented browsing across Schooling, Education, and All categories.
  - Multi-faceted filtering by Destination Country (synced with admin countries), Study Area, Level of Study, Institute Type, and keyword search, with removable active filter chips and URL query sync.
- **Institution Detail (`/universities/[slug]`) & Quick View Drawer:** Displays tuition range, acceptance rate, intakes, visa/work rights, expandable program requirements, and direct application CTAs.
- **Unified Lead & Consultation Capture (LeadForm):**
  - Embedded across Contact Us, Book Appointment, Country Detail, Services, and Event Registration pages.
  - Supports international phone validation, multi-select study destinations, dynamic study programs, and conditional English proficiency score inputs.
- **Destination, Services, Events & Content Portals:** Country guides (`/countries/[country]`) with optional Schooling mode, Services with category filtering (All, Educational Services, Schooling Services, IELTS), Events with clickable Google Maps links and Upcoming / Event Closed badges, plus Blogs, Career, Gallery, and Testimonials.

**Admin Portal (`/admin/*`)**

- **Modular Section CMS:** Manage Home Hero, About Us, Team (with Experience & Display Order sorting), Global Partners, Services, Events, Blogs, FAQ, Metadata, and Global Settings (including WhatsApp & social links).
- **Course Finder & Institutions Management:** CRUD for institutions (`InstitutionsList` with paginated DataTable, `InstitutionForm` with `GalleryDialog` asset picker) and shared taxonomy management (`FilterOptionsManager` for Study Areas, Level of Study, and Institute Types).

### 4. Deep Dive: Technical Challenges & Solutions

#### Challenge 1: Dual-Backend CRM Lead Mapping & Graceful 422 Degradation

**Problem:** Student inquiries needed to populate structured CRM fields (`preferred_countries`, `courses: [{ course_id, overall }]`, `source_id`) rather than dumping everything into plain-text Additional Information, while ensuring no lead is ever lost if the CRM rejects optional structured keys or lacks a configured website source.

**Solution** (`src/components/shared/LeadForm.jsx` & `src/app/api/lead/route.js`):

- Dynamically fetches CRM taxonomies from `/api/base-filter` (courses, countries) and `/api/info-form/website` (`source_id`).
- Matches selected English tests against CRM `baseFilter.courses` and checks fields for "Overall" to conditionally show/submit the score.
- Avoids falling back to `baseFilter.source_bases[0]` (which previously misattributed website leads to EXPO 2026), and tags the originating page/event (`[Lead From: ...]` / `[Event Registration: ...]`) in description.
- Implements a 422 structured-key retry: if the CRM returns 422 on `courses` / `educations` keys, it strips structured keys, preserves the readable English proficiency tag in description, and retries automatically.

#### Challenge 2: Unifying Custom Form & Select Primitives Across Public and Admin UIs

**Problem:** Native `<select>` elements across Course Finder and Admin forms lacked searchability, consistent styling, and caused text truncation (e.g., "All Countries" clipping) or pagination resets when SearchInput re-rendered.

**Solution** (`src/components/common/select/*`, `InstitutionsList.jsx`, `InstitutionForm.jsx`):

- Standardized on a shared Select component (`SelectList`, `SelectTrigger`, `SelectItem`) supporting both react-hook-form (`form` prop) and controlled state (`value` / `setValue`).
- Updated `SelectTrigger` (`whitespace-nowrap` instead of `truncate` on single-select labels) to prevent clipping across all pages.
- Integrated `GalleryDialog` into `InstitutionForm` via a lightweight `FormProvider` bridge (`CampusGalleryButton`) so non-react-hook-form state forms can still use the central Gallery modal.

#### Challenge 3: Prisma Schema Alignment & Large-Page Modularization

**Problem:**

- Saving Country Schooling settings failed with a Prisma Unknown argument error because `has_schooling` was sent at the top level of the Country update payload.
- `CourseFinderPage.jsx` (\~672 lines) and `UniversityDetailPage.jsx` (\~549 lines) mixed data orchestration with large JSX blocks.

**Solution:**

- Removed the unmapped top-level `has_schooling` field in `Schooling.jsx` and persisted `enabled` inside `quick_facts.schooling`, matching what public components already read.
- Refactored `CourseFinderPage.jsx` into `CourseFinderHero`, `ActiveFiltersBar`, and `InstitutionResultsGrid`, and `UniversityDetailPage.jsx` into `UniversityHeroStrip`, `UniversityTabsContent`, `UniversityApplySidebar`, and `SimilarInstitutionsSection`.

### 5. Data Flow & Storage Summary

- **CMS Content Flow:** Admin forms (`useSection` / `useRequest`) → Backend REST API (`/api/admin/...`) → Prisma Section / Country / Event models (`metadata` & `quick_facts` JSON columns) → Public pages (`useApi` / `useSectionLoadState` / `dataFetcherRSC`).
- **CRM Lead Flow:** Public LeadForm → `GET /api/base-filter` & `GET /api/info-form/website` (cached proxies) → `POST /api/lead` (force-dynamic proxy with `Accept: application/json`) → External CRM `/lead-create`.
- **Auth Flow:** Admin login sets session cookie → Admin layout/header logout clears `session` & `signedIn` cookies and performs `window.location.replace("/login")` to flush client-side state.

### 6. Code Quality, Security & Scalability

**Strengths Observed**

- **Server-Side CRM Proxying:** External CRM URLs and headers are kept behind Next.js Route Handlers (`/api/lead`, `/api/base-filter`).
- **Modular Component Architecture:** Clean separation between `views/` (public UI), `app/_components/admin/` (admin modules), `components/shared/` (Navbar, Footer, LeadForm), and `components/common/` (Select, Formik wrappers, FileUploaderInGallery).
- **Build & Verification Discipline:** Verified across 44 Next.js routes with Turbopack production builds (`npm run build`).

**Recommended Future Improvements**

- **End-to-End TypeScript Migration:** Gradually migrate `.js`/`.jsx` modules to `.ts`/`.tsx` to catch payload shape mismatches (like unmapped Prisma fields) at compile time.
- **Automated Integration Tests:** Add Playwright/Vitest tests covering LeadForm CRM payload construction, 422 fallback behavior, and CourseFinderPage filter state transitions.
- **Server-Side Pagination & Filtering for Institutions:** Move institution filtering/pagination from client-side array slicing to backend query params as the partner catalog scales.

### 7. Resume Bullet Points (STAR Format)

- Architected a dual-backend CRM lead pipeline in Next.js 16 App Router (`/api/lead`, `/api/base-filter`), dynamically mapping student English proficiency scores and study destinations to external CRM IDs with a 422 structured-field fallback, eliminating lead loss and source misattribution.
- Refactored monolithic Course Finder and University Detail views (1,200+ combined lines) into 7 modular, reusable React components (CourseFinderHero, ActiveFiltersBar, InstitutionResultsGrid, UniversityHeroStrip, etc.) with URL-synced multi-faceted filtering.
- Standardized admin and public UI primitives by building and integrating a shared searchable Select component, GalleryDialog asset picker bridge, and DataTable pagination fixes across 25+ CMS-driven admin modules.
- Resolved production data-persistence and auth bugs, including aligning Country Schooling payloads with Prisma JSON schemas (`quick_facts.schooling`), adding display-order sorting for team/destination lists, and enforcing hard-redirect session cleanup on admin logout.

## Novaris Education Platform & Schema-Driven CMS

### 1. Project Overview & Elevator Pitch

Novaris Education is a full-stack international education consultancy web platform and custom Schema-Driven Admin CMS built with Next.js 16 and React 19.

**Target Audience**

- **Prospective International Students** researching study destinations, comparing universities, filtering courses by academic level/discipline, checking scholarship/visa rules, and booking counseling appointments.
- **Education Consultancy Admins & Content Editors** managing landing sections, university catalogs, country guides, blog articles, events, testimonials, FAQs, media galleries, and global SEO/popup settings without developer intervention.

**Core Problem Solved:** Study-abroad consultancies typically suffer from fragmented static brochures where university catalogs, visa updates, and country guides quickly go stale. Novaris Education unifies a high-conversion student discovery portal (with an interactive Course & Institution Finder) with a declarative, zero-boilerplate Admin CMS and a resilient API normalization layer capable of running against either a live backend or a built-in mock persistence engine.

### 2. System Architecture & Tech Stack

The application uses a modular feature-based architecture (`src/app`, `src/views`, `src/components`, `src/lib`, `src/config`) powered by Next.js App Router with standalone output (`output: "standalone"`) and React Compiler enabled (`reactCompiler: true`).

| Layer | Technologies Used | Why It Fits |
| --- | --- | --- |
| Frontend Framework | Next.js 16.1.6 (App Router, Turbopack), React 19.2.8 | Combines SSG (`generateStaticParams`) for known destination/blog/event routes with on-demand SSR for dynamic live institution slugs (`/course-finder/[id]`) and client-side interactivity. |
| Styling & UI System | Tailwind CSS v4, Radix UI / shadcn/ui, Framer Motion, Lucide React | Utility-first styling with accessible primitives (Popover, Drawer, Dialog, Collapsible, Switch) and smooth GPU-friendly motion components. |
| Forms, State & Data | React Hook Form, Zod / Yup, TanStack React Query v5, Zustand v5, Axios | Declarative schema validation for dynamic CMS forms, cached admin data fetching (`useApi`), lightweight client state, and centralized HTTP interceptors (`adminClient`). |
| Rich Content & Media | TipTap v3, Jodit React, isomorphic-dompurify, @dnd-kit, react-advanced-cropper, browser-image-compression | Supports rich HTML authoring (including tables), XSS-safe sanitization, drag-and-drop item reordering, and client-side image cropping/compression before gallery upload. |
| Backend & Persistence | Live REST CMS API + Next.js Route Handlers (`/api/mock/*`, `/api/admin/gallery/*`, `/api/revalidate`) | Dual-mode design: connects to external REST endpoints (`/api/global/*`) when configured, with automatic fallback to in-memory singleton mock APIs (`globalThis._mockDb`) and Next.js 16 tag revalidation (`revalidateTag(tag, "max")`). |
| Third-Party Integrations | FlagCDN, YouTube Embed/Thumbnails, Google Maps Embeds, Unsplash | Reliable cross-platform country flags, video story playback, and interactive branch office maps. |

```mermaid
flowchart TD
    User["Students & Visitors (Public Portal)"]
    Admin["Content Editors & Admins (Admin CMS)"]
    subgraph NextApp["Next.js 16 App Router (React 19 + Tailwind CSS v4)"]
        PublicPages["Public Routes: Home, Course Finder, Destinations, Blog, Events, FAQ, Contact"]
        AdminUI["Admin Routes: /admin/section, /admin/c/collection, /admin/gallery, /admin/settings"]
        AdminConfig["Schema Config: src/config/admin.config.js (RHF + Zod + TipTap + dnd-kit)"]
        CMSLayer["CMS Normalization Layer: src/lib/cms.js (getSectionData, getCollectionData)"]
        AdminClient["HTTP Client: src/lib/admin-api.js (Axios + 401 Interceptor + React Query)"]
        Middleware["Auth Middleware: src/proxy.js (Cookie Token Guard)"]
    end
    subgraph InternalAPI["Next.js Route Handlers (Mock & Media Layer)"]
        MockAPI["Mock CMS API: /api/mock/sections, /api/mock/collections, /api/mock/auth"]
        MockDB["In-Memory Store: globalThis._mockDb"]
        GalleryAPI["Media Gallery API: /api/admin/gallery/folder & file"]
        RevalidateAPI["Cache Revalidation: /api/revalidate (revalidateTag)"]
    end
    subgraph ExternalServices["Live Backend & Third-Party Services"]
        LiveAPI["Live REST Backend: /api/global/settings, /api/global/section/show, /api/global/*/all"]
        FlagCDN["FlagCDN & Media: flagcdn.com, YouTube, Unsplash, Google Maps"]
    end
    User --> Middleware
    Admin --> Middleware
    Middleware --> PublicPages
    Middleware --> AdminUI
    PublicPages --> CMSLayer
    PublicPages --> FlagCDN
    AdminUI --> AdminConfig
    AdminUI --> AdminClient
    AdminUI --> GalleryAPI
    AdminUI --> RevalidateAPI
    CMSLayer -->|"Primary Fetch (no-store)"| LiveAPI
    CMSLayer -->|"Fallback on 404 or Mock Mode"| AdminClient
    AdminClient -->|"NEXT_PUBLIC_USE_MOCK=false"| LiveAPI
    AdminClient -->|"Mock Mode"| MockAPI
    MockAPI --> MockDB
```

### 3. Key Features & User Flows

**Student-Facing Portal (`src/app/(user)/*`)**

- **Dynamic Landing Page (`/`):** Video/slide hero banner, proven track-record metrics, global partner slider, step-by-step study abroad guide, interactive region-filtered Top Countries cards, featured YouTube video stories, testimonials, FAQs, and configurable consultation popup modal.
- **Course & Institution Finder (`/course-finder` & `/course-finder/[id]`):** Multi-criteria search banner (Study Area, Destination, Study Level) using a searchable common Select component, paired with a collapsible sidebar filter (Countries, Study Area, Study Level, Institute Type, text search, sorting) and detailed institution pages showing courses, tuition, entry requirements, and scholarships.
- **Destination Guides (`/destinations/[slug]`):** Country-specific pages featuring overview stats, tuition/cost tables (RichTable), admission & English standards, visa & post-study work rights, scholarships, intakes timeline, and partner universities.
- **Content & Lead Flows:** Blog (`/blog`, `/blog/[slug]`), Events (`/events`, `/events/[slug]` with upcoming/past status), Testimonials (`/testimonials`), Services (`/services`), FAQ (`/faq`), Contact (`/contact` with interactive multi-office map selector), Consultation Booking (`/book-consultation`, `/book-appointment`), and Legal pages (`/privacy-policy`, `/terms`).

**Admin CMS Panel (`src/app/admin/*`)**

- **Schema-Driven Navigation & Editors:** Driven entirely by `src/config/admin.config.js`, supporting singleton section editors (`/admin/[section]`) and full CRUD collection managers (`/admin/c/[collection]`, `/new`, `/[id]`).
- **Media Gallery (`/admin/gallery`):** Folder creation/deletion, file upload with compression/cropping, and media picker integration.
- **Global Settings & Auth (`/admin/settings`, `/admin/login`):** Brand logos, footer/contact info, social links, consultation popup toggles, global SEO/scripts, and cookie-based auth with 401 redirect handling.

### 4. Deep Dive: Technical Challenges & Solutions

#### Challenge 1: Integrating a Heterogeneous Live CMS API Without Breaking Existing UI Contracts

**Problem:** When connecting the frontend to an external live backend (`https://api.creativeeducationbd.com`), multiple structural mismatches surfaced:

- Section keys differed (`"home-hero"` vs `home_hero`, `"contact-us"` vs `contact_hero`).
- `home_hero` returned a metadata object alongside files and items; naive `content ?? metadata ?? data` extraction caused metadata to shadow the actual video files and items.
- Collection endpoints (`/api/global/event/all`, `/api/global/blog/all`, `/api/global/testimonial/all`, `course_finder_institutions`) nested fields inside metadata or returned `{ from, to }` objects for `event.date` and `event.time`, which caused React rendering errors (Objects are not valid as a React child) and missing fields.
- Unimplemented live endpoints returned 404.

**Solution** (`src/lib/cms.js`, `src/app/(user)/course-finder/[id]/page.jsx`):

- Built `LIVE_KEY_MAP` and `LIVE_COLLECTION_ENDPOINTS` to route frontend keys to their corresponding backend endpoints.
- Implemented `normalizeLiveSection` and `normalizeLiveCollection` to flatten metadata, convert `{ from, to }` date/time objects into formatted strings, derive `studyAreas` and `studyLevels` from `popularCourses`, extract YouTube IDs for auto-thumbnails, and merge safely with fallback data on 404 or network failure.
- Added `resolveInstitution(id)` on `/course-finder/[id]` so live-only institution slugs render dynamically without hitting Not Found.

#### Challenge 2: Cross-Platform Country Flag Rendering & Alias-Aware Filtering

**Problem:** Unicode flag emojis (🇺🇸, 🇨🇦) render as plain two-letter text codes (US, CA) on Windows browsers, while countries absent from a small emoji map fell back to 🌍. Additionally, clicking "UK" in the Course Finder sidebar returned 0 results for "United Kingdom" institutions due to exact string matching.

**Solution** (`src/components/Shared/CountryFlag.jsx`, `src/lib/cms.js`, `src/views/website/course-finder/hooks/useCourseFinder.js`):

- Created `getCountryFlagUrl(countryName, flagMedia)` and a reusable `<CountryFlag />` component that prioritizes admin-uploaded flag media and automatically falls back to ISO-mapped FlagCDN assets (`flagcdn.com/w40/{iso}.png`) with `onError` resilience.
- Implemented `COUNTRY_ALIASES` normalization (uk ↔ united kingdom, usa ↔ united states, uae ↔ united arab emirates, korea ↔ south korea) and case-insensitive partial matching for Study Area and Study Level filters.

#### Challenge 3: Eliminating Scroll Jank, Popover Layout Shift, and Menu Overflow

**Problem:**

- The Top Countries grid rendered 9–12 simultaneous `autoPlay` `<video>` elements with CSS `brightness-90` filters, causing heavy GPU/CPU decoding lag while scrolling.
- Opening the common Select dropdown (`SelelctResponsiveWrapper.jsx`) used Radix `<Popover modal={true}>`, which locked body scroll and removed the page scrollbar, visibly shifting/squeezing the search card horizontally.
- As countries grew to 20+, the Navbar Destinations dropdown became excessively tall.

**Solution:**

- Refactored `DestinationCard` in `DestinationsSection.jsx` to use `preload="metadata"` with `onMouseEnter`/`onMouseLeave` imperative `play()`/`pause()` via `useRef`, removing `autoPlay` and heavy filter repaints.
- Switched `<Popover modal={false}>` in `SelelctResponsiveWrapper.jsx` and applied the `.no-scrollbar` utility to `CommandList` and the Navbar dropdown.
- Converted the Navbar Destinations menu into an adaptive 1/2/3-column grid (`grid-cols-2` / `grid-cols-3`) capped at `max-h-[70vh]`.

### 5. Database Schema & Data Flow

The CMS models data into two primary abstractions:

- **Singleton Sections (`sections`):** Keyed by module name (e.g., `home-hero`, `stats-overview`, `ceo-message`, `our-team`, `course-finder-filters`, `contact-hero`, `settings`). Each record holds `title`, `subtitle`, `description`, `files` (media array/object), `items` (repeatable sub-blocks), and `metadata` (section-specific structured fields).
- **Collections (`collections`):** Dynamic entity lists (`countries`, `institutions`, `blogs`, `events`, `testimonials-items`, `faq`, `featured-videos`) with `id`/`_id`, `slug`, media attachments, timestamps, and metadata.

**Data Flow**

```text
Admin CMS UI (admin.config.js + React Hook Form + Zod)
        │  CRUD via adminClient (Axios + 401 Interceptor)
        ▼
Live Backend API (/api/global/*)  ──(on 404 / mock mode)──▶  Next.js Mock API (/api/mock/* + globalThis._mockDb)
        │
        ▼  fetch(..., { cache: "no-store" })
Normalization Layer (src/lib/cms.js: normalizeLiveSection / normalizeLiveCollection)
        │
        ▼  Unified Props + Safe Fallbacks
Next.js App Router Pages & React Client Hooks (useCourseFinder, useBlog, useEvents, etc.)
```

### 6. Code Quality, Security & Scalability

**Strengths Observed in the Repo**

- **Single Source of Truth for Admin UI:** `src/config/admin.config.js` drives navigation, form fields, and validation schemas, minimizing duplicated CRUD boilerplate.
- **XSS Protection:** `isomorphic-dompurify` is included in dependencies for sanitizing rich-text HTML content before rendering.
- **Graceful Degradation:** Every CMS-bound section/hook merges live data over safe defaults (`{ ...fallback, ...normalized }`) and guards missing icons/media URLs (`getMediaUrl`), preventing blank screens during partial backend rollouts.
- **Clean Auth Interceptor:** `adminClient` normalizes API error messages and automatically redirects unauthenticated `/admin/*` requests to `/admin/login?redirect=...`.

**Realistic Future Improvements for Scaling**

- **TypeScript Migration & Strict API Contracts:** Migrating `.js`/`.jsx` files (especially `cms.js` normalizers and `admin.config.js`) to TypeScript with shared Zod schemas would catch backend payload drift at build/runtime.
- **Server-Side Caching & Webhook Revalidation:** Replacing `cache: "no-store"` in `getSectionData`/`getCollectionData` with tagged `fetch(..., { next: { tags: [...] } })` connected to the existing `/api/revalidate` endpoint would dramatically reduce backend API calls and improve TTFB.
- **Server-Side Pagination & Search for Course Finder:** Currently `useCourseFinder` filters the institutions list client-side; moving search, country/area filtering, and pagination to backend query parameters will keep performance fast as the catalog scales from \~30 to 1,000+ institutions.

### 7. Resume Bullet Points (STAR Method)

- **Engineered a Dual-Mode CMS Integration & Normalization Layer:** Architected `cms.js` and `admin-api.js` in Next.js 16 / React 19 to unify 15+ heterogeneous live REST endpoints (`/api/global/*`) with an in-memory mock fallback (`/api/mock/*`), normalizing nested metadata, date/time objects, and dynamic institution routes with zero runtime UI crashes.
- **Built a Schema-Driven Admin CMS & Media Pipeline:** Implemented a declarative configuration engine (`admin.config.js`) driving dynamic singleton and collection CRUD forms, TipTap/Jodit rich-text editing, drag-and-drop sorting (`@dnd-kit`), and compressed/cropped image uploads via Next.js Route Handlers.
- **Optimized Frontend Rendering & Cross-Platform UX:** Eliminated scroll jank in the destination showcase by replacing 12 concurrent `autoPlay` videos with `preload="metadata"` hover-triggered playback, resolved Radix Popover scroll-lock layout shifts (`modal={false}`), and built an adaptive multi-column navigation menu.
- **Delivered an Alias-Aware Course & Institution Finder:** Developed multi-facet filtering (Study Area, Destination, Study Level, Institute Type) with country alias resolution (UK ↔ United Kingdom, USA ↔ United States), searchable common Select dropdowns, and a hybrid Admin-Upload + FlagCDN `<CountryFlag />` component for consistent cross-OS flag rendering.

## Agami JOBS

### 1. Project Overview & Elevator Pitch

Agami JOBS (`agami-jobs`) is a full-featured, responsive recruitment and career marketplace web application built for the Bangladesh tech and enterprise job market. It connects job seekers with verified enterprise employers (e.g., Grameenphone Ltd., bKash Limited) through localized job discovery (BDT ৳ compensation ranges, Dhaka/remote hub filtering, and Bangla/Latin typography support), transparent CV-to-role match scoring, and a unified candidate portal.

**Core Problem Solved:** Job seekers often juggle disconnected job boards, static PDF resumes, and opaque application statuses. Agami JOBS consolidates job discovery, interactive CV match visualization, structured profile editing with multi-template CV export, application/interview tracking, and employer messaging into a single cohesive workflow.

### 2. System Architecture & Tech Stack

The application follows a feature-sliced Next.js App Router architecture, separating route entry points (`src/app/`), domain modules (`src/views/<feature>/{components,hooks,utils}`), shared UI primitives (`src/components/`), and state/network utilities (`src/lib/`, `src/store/`, `src/providers/`).

- **Framework & Runtime:** Next.js 16.3.5 (App Router, `next.config.mjs` with `reactCompiler: true` via `babel-plugin-react-compiler` and conditional `output: "standalone"` for non-Vercel deployments) + React 19.2.8.
- **Styling & UI System:** Tailwind CSS v4 (`@tailwindcss/postcss`, `tw-animate-css`), Radix UI primitives (dialog, select, dropdown-menu, popover, tooltip, switch, collapsible), shadcn / class-variance-authority (cva), vaul (mobile bottom-sheet drawers), lucide-react icons, and sonner toast notifications.
- **Motion & Data Visualization:** framer-motion (^13.4.0) for viewport-aware and hover-triggered SVG animations and mobile drawers; chart.js (^4.6.1) for candidate dashboard analytics.
- **Forms, Media & Validation:** react-hook-form (^7.86.0), @hookform/resolvers, zod (^4.4.3), yup (^1.7.1), react-phone-number-input, jodit-react, react-advanced-cropper, and browser-image-compression.
- **State & Network Infrastructure:**
  - Client/Auth State: zustand (^5.0.15) (`useAuthStore`, `useMenuStore`) with js-cookie (`authCookieStorage.js`).
  - Async/HTTP Layer: @tanstack/react-query (^5.102.4) via `QueryProvider`, paired with axios (`src/lib/axiosInstance.js` supporting `AbortController` signal, upload/download progress callbacks, and `withCredentials: true`) and crypto-js helpers (`src/lib/encryptDecrypt.js`).
- **Routing & Edge Guard:** `src/proxy.js` middleware handling cookie-based `auth_token` checks and locale prefix stripping (en, bn, fr).
- **Current Backend/Database Status:** No server-side database or live backend API is connected in this repository yet (`axiosInstance.js` currently targets `https://jsonplaceholder.typicode.com` as a placeholder). All domain pages are powered by structured client-side datasets in `src/views/*/utils/` and `src/data/`.

```mermaid
flowchart TD
    User["User Browser / Mobile Client"] --> Proxy["Edge Middleware (src/proxy.js)<br/>Cookie auth_token & Locale Routing"]
    Proxy --> AppRouter["Next.js 16 App Router (src/app/)<br/>20+ Static & Dynamic Routes"]
    subgraph RootShell["Root Shell (src/app/layout.js)"]
        QueryProvider["QueryProvider (@tanstack/react-query)"]
        GlobalNav["Shared Chrome<br/>Navbar, DashboardMobileNav, Footer"]
        QueryProvider --> GlobalNav
    end
    AppRouter --> RootShell
    subgraph FeatureModules["Feature-Sliced Views (src/views/feature/)"]
        PublicViews["Public Discovery<br/>Home, Jobs, Companies, Company Details, Categories, Blog"]
        PortalViews["Candidate Portal<br/>Dashboard, Profile & CV Export, Applied/Saved Jobs, Interviews, Messages"]
        FeatureHooks["Domain Hooks (hooks/)<br/>useJobs, useCompanies, useCompanyDetails, useProfileSettings, useJobCard"]
        FeatureData["Domain Datasets & Utilities (utils/)<br/>companyDetailsData, jobsData, profileData, cvTemplateRenderer"]
    end
    GlobalNav --> PublicViews
    GlobalNav --> PortalViews
    PublicViews --> FeatureHooks
    PortalViews --> FeatureHooks
    FeatureHooks --> FeatureData
    subgraph SharedUI["Shared UI & Libraries"]
        Primitives["UI Primitives (src/components/)<br/>Radix UI, shadcn/cva, Vaul Drawers, Sonner"]
        MotionCharts["Visual & Form Engines<br/>Framer Motion, Chart.js, React Hook Form, Zod/Yup"]
    end
    PublicViews --> SharedUI
    PortalViews --> SharedUI
    subgraph StateAndNetwork["State & Network Infrastructure"]
        Zustand["Zustand Stores (src/store/)<br/>useAuthStore, useMenuStore + js-cookie"]
        Axios["HTTP Client (src/lib/axiosInstance.js)<br/>Axios + crypto-js + Placeholder API"]
    end
    FeatureHooks --> Zustand
    FeatureHooks -. "Ready for live API integration" .-> Axios
    QueryProvider --> Axios
```

### 3. Key Features & User Flows

**Public Discovery & Marketplace**

- **Homepage (`/`):** Hero search, featured job listings, and a pause-on-hover company logo marquee slider.
- **Browse Jobs (`/jobs`) & Job Details (`/jobs/[id]`, `/jobs/[id]/apply`):** Multi-criteria filtering, list/grid view switching, animated CV Match Score rings, bookmarking, and a dedicated job application flow.
- **Companies Directory (`/companies`) & Branded Company Profiles (`/companies/[id]`):**
  - Clickable `CompanyCard` and `CompanySpotlightCard` routing to `/companies/[id]` while isolating nested View X Openings button clicks.
  - Branded company details page featuring a hero banner, verified/stock ticker/affiliate badges, follow toggle, 6-card metrics grid, mission & award summary, searchable/filterable Active Career Opportunities (department tabs, experience level, workplace mode, sorting, and numbered pagination), Life & Total Rewards, and a 4-step Selection Process.
- **Categories (`/categories`), Blog (`/blog`, `/blog/[id]`), About (`/about`), & Product (`/product`).**

**Candidate Portal**

- **Dashboard (`/dashboard`):** Stat cards, Application Activity & CV Analytics (chart.js), Profile Strength indicator, Interview Invitations breakdown, and an animated `DashboardMobileNav`.
- **Profile & CV Export (`/profile`):** View/Edit mode toggle (Edit → Public Profile & Save), personal details, dynamic Work Experience add/edit/delete sub-form, skills tag manager, availability & salary preferences, and a slide-over CV Template Selector (`CvTemplateModal`) with instant formatted CV export.
- **Applied Jobs (`/applied-jobs`), Saved Jobs (`/saved-jobs`), Interviews (`/interviews`), & Messages (`/messages`):** Status-badged application tracking, saved-job filtering by minimum CV match score, interview scheduling, and split-pane candidate-employer messaging with file attachment support.

### 4. Deep Dive: Technical Challenges & Solutions

#### Challenge 1: Device-Aware, Accessible Animated CV Match Ring

**Problem:** Job cards display a circular SVG `CvMatchRing` (0% → score%). On desktop mouse devices, the ring should stay hidden until card hover to reduce visual noise; on touchscreens/mobile (`hover: none` or `< 1024px`), hover doesn't exist, so the ring must animate automatically when scrolled into view—while respecting `prefers-reduced-motion`.

**Solution:**

- Defined a custom Tailwind v4 media variant in `globals.css`: `@custom-variant mouse-lg (@media (min-width: 1024px) and (hover: hover) and (pointer: fine));`
- `useJobCard.js` tracks both `isHovered` and `useInView(cardRef, { once: true, amount: 0.5 })`.
- `JobListItemCard.jsx` renders a `mouse-lg:hidden` badge (`mode="inView"`) for touch/small screens and a `hidden mouse-lg:flex` gauge (`mode="hover"`) for desktop pointer devices.
- `useCvMatchRing.js` checks `useReducedMotion()` and uses framer-motion's `animate(0, score, ...)` to synchronize the numeric readout with the SVG `strokeDashoffset`.

#### Challenge 2: XSS-Safe, Multi-Template Client-Side CV Generation

**Problem:** Candidates needed to edit their profile, choose from predefined CV templates in a responsive slide-over drawer (`CvTemplateModal`), and export a styled CV without a backend PDF service—while preventing HTML/script injection from user-entered fields (bio, job titles, skills).

**Solution:**

- `cvTemplateRenderer.js` sanitizes every interpolated user field through `escapeHtml()` (`&`, `<`, `>`, `"`, `'`) before composing template-specific CSS/HTML (`TEMPLATE_STYLES`).
- `useProfileSettings.js` orchestrates main profile state (react-hook-form), nested `experienceForm` state, skills list mutations, and responsive drawer detection (`window.matchMedia("(min-width: 1024px)")`).

#### Challenge 3: Multi-Faceted Client Filtering & Event Isolation on Clickable Cards

**Problem:** Keeping search keywords, department tabs, experience levels, workplace modes, sorting, and pagination synchronized across desktop controls and mobile vaul filter sheets—while making entire company cards clickable without breaking nested CTA links.

**Solution:**

- `useCompanies.js` and `useCompanyDetails.js` compute `filteredCompanies` / `filteredOpenings` inside `useMemo` pipelines and reset `currentPage` to 1 on any filter change.
- `CompanyCard.jsx` attaches `router.push(companyHref)` to the outer card container while wrapping the View X Openings `<Button>` in `onClick={(e) => e.stopPropagation()}` so card navigation and filtered job-board navigation remain independent.

### 5. Data Models & Flow

Because there is no backend database in this repository, data is modeled as typed-shape JavaScript objects in `src/views/*/utils/*Data.js` and flows unidirectionally:

**Core Entities**

- **Company Profile** (`COMPANY_DETAILS_DATA` / `DEFAULT_COMPANIES`): `id`, `name`, `initials`, `logoBg`, `verified`, `ticker`, `affiliate`, `followersCount`, `badge`, `stats[]` (`label`, `value`, `subtext`), `rewards[]`, `selectionProcess[]`.
- **Job Opening** (`BROWSE_JOBS_DATA` / `openings[]`): `id`, `title`, `department`, `location`, `workType`, `matchScore`, `salary`, `tags[]`, `postedTime`, `isFeatured`, `isSaved`.
- **Candidate Profile** (`INITIAL_PROFILE_DATA`): Personal details, `workExperiences[]`, `skills[]`, availability, and salary preferences.

**Data Flow:** `utils/*Data.js` (initial state) → Feature Hooks (`useCompanyDetails`, `useCompanies`, `useProfileSettings`, `useMessages`) via `useState` / `useMemo` / react-hook-form → Presentational Components (`CompanyOpeningsSection`, `JobListItemCard`, `CvTemplateModal`). `QueryProvider` (@tanstack/react-query), `axiosInstance`, and `useAuthStore` (zustand + js-cookie) sit at the app root ready to swap in live API queries.

### 6. Code Quality, Security & Scalability

**Strengths Observed**

- **Modular Separation:** Consistent `components` / `hooks` / `utils` colocation inside each `src/views/<feature>/` folder keeps JSX components declarative and state logic isolated.
- **Performance & Compiler Readiness:** `reactCompiler: true` in `next.config.mjs`, memoized filter/pagination selectors, and hardware-accelerated CSS marquee animations with `prefers-reduced-motion` fallbacks.
- **Defensive Rendering:** `escapeHtml()` in CV HTML generation, Finite / bounds validation on `matchScore` (0–100) in `useJobCard`, and `aria-label` attributes on interactive icon buttons and SVG rings.

**Realistic Future Improvements**

- **Live Backend & Server-Side Pagination:** Replace static `utils/*Data.js` arrays and the placeholder `jsonplaceholder.typicode.com` base URL in `axiosInstance.js` with environment-configured REST/GraphQL endpoints consumed via @tanstack/react-query hooks (`useQuery`/`useMutation`) and server-side filtering/pagination.
- **Enforce Route Protection & Session Security:** Populate `protectedRoutes` in `src/proxy.js` (currently `[]` for preview), validate `auth_token` server-side, and uncomment/harden zustand cookie rehydration in `useAuthStore.jsx`.
- **Automated Test Coverage:** Add Vitest + React Testing Library tests for filter/pagination hooks and `escapeHtml`/`renderCvTemplateHtml`, plus Playwright E2E tests covering `/companies/[id]` filtering, `/jobs/[id]/apply`, and `/profile` CV export.

### 7. Resume Bullet Points

- Architected a modular Next.js 16 (App Router) and React 19 recruitment marketplace (`agami-jobs`) using a feature-sliced `components`/`hooks`/`utils` pattern across 20+ routes, enabling rapid feature iteration and clean separation between UI and state logic.
- Engineered a device-aware, accessible CV Match Score visualization (`CvMatchRing`) combining a custom Tailwind v4 fine-pointer media variant (`mouse-lg`) with Framer Motion `useInView` and `useReducedMotion` hooks to deliver hover-activated gauges on desktop and scroll-triggered animations on mobile.
- Built an interactive Candidate Profile & CV Export workflow using react-hook-form, dynamic nested work-experience sub-forms, a slide-over template selector, and an XSS-sanitized HTML CV renderer (`escapeHtml`) supporting multiple exportable resume themes.
- Implemented branded Enterprise Employer detail pages (`/companies/[id]`) featuring multi-dimensional memoized filtering (keyword, department, experience level, workplace mode), numbered pagination, and event-isolated clickable company cards.

## BookingGlobalDr.com — 5-Portal Healthcare & Medical Tourism UI Architecture

**Role:** Lead Frontend UI Engineer (Figma-to-Code)

**Scope:** UI Engineering, Component Architecture, Responsive Layouts, Client-Side Routing & API-Ready State Design across all 5 repositories (Backend API integration handled by a separate integration engineer).

### 1. Executive Summary & Problem Statement

Healthcare journeys and cross-border medical tourism are typically fragmented across disconnected interfaces: patients browse unverified directories, book telehealth in one app, schedule home blood draws in another, and coordinate international hospital quotes and visa letters over email.

**BookingGlobalDr.com** unifies these experiences into a cohesive five-portal web ecosystem across five repositories:

1. **Public Web & Patient Portal (`global-doctors`):** SEO-ready public discovery pages (doctors, global hospitals, lab tests, healthcare store) and an authenticated Patient Portal (instant & specialist telehealth, live virtual waiting room, home diagnostics, online pharmacy, medical tourism enquiries/visa wizard, and Health Vault).
2. **Doctors Portal (`global-doctors-doctor-portal`):** Clinician workspace for availability toggles, consultation schedules, live patient queue triage, video consultation UI, digital prescription authoring, and earnings/payouts.
3. **Hospital Portal (`global-doctors-hospital-portal`):** Hospital operations console for international patient inquiry triage, custom surgical package quotes, medical visa invitation letters, ICU capacity, and in-house lab report publishing.
4. **Lab / Diagnostics Portal (`global-doctors-lab-portal`):** Diagnostic operations console for test/package catalog management, test booking views, and a 3-step diagnostic report upload and publishing UI.
5. **Admin Portal (`global-doctors-admin-portal`):** Platform operations console for provider verification queues (doctors, hospitals, labs), patient/appointment oversight, pharmacy inventory/expiry alerts, and financial ledgers.

My responsibility as **Lead Frontend UI Engineer** was translating the complete Figma design system into production-ready, responsive UI across all 5 portals—structuring client-side routing, reusable component kits, and decoupled, API-ready frontend state hooks so the integration engineer could wire live `/v1/*` APIs, SSE streams, and WebRTC cleanly without refactoring UI layers.

### 2. Multi-Portal Architecture & Tech Stack Decisions

#### Why Next.js for the Public & Patient Portal (`global-doctors`)

The patient-facing application (`global-doctors/package.json`) uses **Next.js `16.3.3`** (App Router, `reactCompiler: true`), **React `19.2.8`**, **Tailwind CSS v4**, **Radix UI / shadcn/ui**, **React Hook Form + Yup/Zod**, and **`next-intl`** (`en` / `bn`).

- **SEO & Fast First Paint:** Public pages (`/doctor-appointments/[id]`, `/global-hospitals/[id]`, `/lab-test/[id]`, `/healthcare-products/[id]`) are structured as thin Server Component route wrappers rendering modular view layers under `src/views/{website,patient-dashboard,payment-result}/*`, enabling clean SSR/metadata handoff.
- **Unified Patient Experience:** Houses both public discovery and the authenticated `/patient/*` dashboard (including `/patient/waiting-room`, `/patient/call/[id]`, `/patient/health-vault/*`, and `/patient/hospitals/[id]/medical-visa`) in one cohesive shell.

#### Why Dedicated React.js SPAs for the 4 Operational Portals

The Doctor, Hospital, Lab, and Admin portals are built as four independent **Vite `^6.2.0` + React `^19.2.0` SPAs** using **React Router** (`v6.30.0` / `v7.18.5`), **Tailwind CSS v4**, **Radix UI / shadcn/ui**, **Zustand**, **TanStack Query**, **Framer Motion**, and **Chart.js**.

- **Role & Bundle Isolation:** Clinical, hospital, laboratory, and admin workflows require zero public SEO and should not ship patient storefront code or cross-role UI into a single bundle.
- **Consistent Cross-Repo Design System & Handoff Structure:** All four SPAs share an identical architectural blueprint—`src/components/ui/` (Radix + shadcn primitives), `src/components/common/` (standardized form inputs, tables, file uploaders), `src/components/layout/` (`AdminLayout`, `Sidebar`, `Navbar`), and `src/pages/<feature>/{components, hooks, utils, Page.jsx}`. Keeping JSX presentation strictly separated from custom state hooks (`hooks/`) and mock data/columns (`utils/{data, columns, constants, schema}.js`) allowed the backend integration engineer to swap mock state for live API calls on a per-feature basis.

| Portal | Repo | Framework | UI & Styling Stack | Frontend State & Form Tooling |
| :-- | :-- | :-- | :-- | :-- |
| **Public & Patient** | `global-doctors` | Next.js `16.3.3` (App Router) | Tailwind v4, Radix UI, shadcn, `framer-motion` | Zustand, React Hook Form, `next-intl` |
| **Doctor Portal** | `global-doctors-doctor-portal` | Vite `^6.2.0` + React `^19.2.0` | Tailwind v4, Radix UI, shadcn, `chart.js` | Zustand, React Hook Form, `use-intl` |
| **Hospital Portal** | `global-doctors-hospital-portal` | Vite `^6.2.0` + React `^19.2.0` | Tailwind v4, Radix UI, shadcn, `jodit-react` | Zustand, React Hook Form, `use-intl` |
| **Lab Portal** | `global-doctors-lab-portal` | Vite `^6.2.0` + React `^19.2.0` | Tailwind v4, Radix UI, shadcn, `chart.js` | Zustand, React Hook Form, `use-intl` |
| **Admin Portal** | `global-doctors-admin-portal` | Vite `^6.2.0` + React `^19.2.0` | Tailwind v4, Radix UI, shadcn, `chart.js` | Zustand, React Hook Form, `use-intl` |

### 3. End-to-End Cross-Portal Workflows (UI & State Handoff)

Each core user journey was designed with matching UI states and data contracts across the Patient Next.js app and the corresponding operational SPA:

#### A. Telehealth & Live Queue Flow

- **Patient UI (`global-doctors`):** Built the instant & specialist doctor discovery views (`/patient/find-doctor/*`), the live virtual waiting room UI (`/patient/waiting-room` with queue position, people ahead, estimated wait time, and pre-call camera/mic test modal), and the video consultation stage (`/patient/call/[id]`) with in-call chat drawer. *(Backend engineer wired live status polling, `fetch` SSE queue/chat streams, and `livekit-client` rooms into the view hooks.)*
- **Doctor UI (`global-doctors-doctor-portal`):** Built `TodayAvailabilityCard` (`src/pages/doctors/schedule/components/TodayAvailabilityCard.jsx`) with the `On-Duty` Radix `Switch`, `PatientQueuePage` (`src/pages/patient-queue/PatientQueuePage.jsx`) split-pane queue list & detail panel, `VideoConsultationPage` (`src/pages/consultation/VideoConsultationPage.jsx`) with `CallControlsBar` and inline `DigitalPrescriptionPanel`, and `AddMedicineModal` (`src/pages/prescriptions/components/AddMedicineModal.jsx`) featuring a live penicillin-allergy conflict alert banner.

#### B. Home Diagnostics & Health Vault Flow

- **Patient UI (`global-doctors`):** Built the diagnostic test catalog, postcode coverage & collection-slot booking UI (`/lab-test`, `/patient/diagnostic-tests`), order tracking views (`/patient/lab-orders/[id]`), and the **Health Vault** (`/patient/health-vault/{medical-records, documents, lab-reports, prescriptions, dicom-images, manage-access}`) including consent-sharing modals.
- **Lab UI (`global-doctors-lab-portal`):** Built `TestBookingsPage` (status badges for `confirmed`, `sample_collected`, `in_progress`, `report_published`), `TestCatalog` (test & bundle configuration persisted in `sessionStorage`), and `ReportsPage` (`src/pages/reports/ReportsPage.jsx`), which implements a 3-step report publishing UI (`ManageReportStep1Upload` → `ManageReportStep2Review` → `ManageReportStep3Publishing`) with URL-driven state and retryable failure/success screens.

#### C. Medical Tourism & Hospital Coordination

- **Patient UI (`global-doctors`):** Built the global hospital directory (`/global-hospitals`), medical tourism enquiry & quotation detail views (`/patient/enquiries`, `/patient/quotations/[id]`), and the 4-step Medical Visa wizard (`/patient/hospitals/[id]/medical-visa`).
- **Hospital UI (`global-doctors-hospital-portal`):** Built `PatientInquiriesPage` (`src/pages/patient-inquiries/PatientInquiriesPage.jsx`) with country/status filtering and coordinator assignment UI, `SurgicalPackagesPage` (`src/pages/surgical-packages/SurgicalPackagesPage.jsx`) with `AddCustomPackageSheet` (itemized surgeon, room, ICU, medicine, and stay-day quote builder with `BDT`/`USD`/`EUR`/`INR` formatting), and `VisaLettersPage` + `useCreateVisaTemplate` (`src/pages/visa-letters/templates/create/hooks/useCreateVisaTemplate.js`) with a `jodit-react` letterhead editor and `{VARIABLE}` smart-tag chip insertion.
- **Admin UI (`global-doctors-admin-portal`):** Built the 5-state provider verification queue (`/doctors/verification` via `useDoctorVerification` and `ReviewCredentialsView`), partner status management for `/hospitals/:id` and `/labs/:id`, and pharmacy batch/expiry alert tables (`/pharmacy`).

### 4. Deep Dive: Engineering Challenges & Code-Level Solutions

#### Challenge 1: Maintaining Design System & Layout Consistency Across 5 Independent Repositories

**Problem:** Shipping 5 separate frontends (1 Next.js App Router app + 4 Vite React SPAs) risks visual drift, inconsistent form validation UX, and duplicated responsive shell bugs across breakpoints.

**UI Engineering Solution:**

- **Standardized Component & Layout Architecture:** Replicated a unified Tailwind CSS v4 + Radix UI / shadcn/ui primitive layer (`src/components/ui/`) and feature-layered structure (`components/`, `hooks/`, `utils/`) across all 4 SPAs.
- **Responsive Shell & Breakpoint Guard (`AdminLayout.jsx`, `Sidebar.jsx`):** Built `AdminLayout` with `window.resize` and `matchMedia` listeners (`(min-width: 1280px)` and `(min-width: 768px) and (max-width: 1279px)`) to auto-collapse the sidebar on smaller laptops/tablets while persisting desktop user preference in `localStorage` (`hospital_sidebar_collapsed`), paired with `MobileSidebarGuard` to auto-close the mobile Radix `Sheet` drawer when resizing past `768px`.
- **Centralized Lazy Modal Stack (`src/lib/easyModal/`):** Built a Zustand-backed modal store (`useModalStore`) + `React.lazy` `registry.js` that coordinates `ANIMATION_DURATION = 300` ms before unmounting modals, keeping dialogs lightweight and consistent across all SPAs.

#### Challenge 2: API-Ready Multi-Step Steppers, URL State Sync & Developer Handoff

**Problem:** Complex clinical workflows (3-step lab report publishing, multi-tab hospital/doctor/patient profiles, 3-step doctor onboarding, and 4-step medical visa forms) must survive browser refreshes and provide clean hook boundaries so the backend engineer can plug in mutations without rewriting UI components.

**UI Engineering Solution:**

- **URL + `sessionStorage` State Synchronization:** In hooks like `useReports` (`lab-portal`), `useDoctorSchedule` & `usePatientClinicalHistory` (`doctor-portal`), `usePatientInquiries` & `useSurgicalPackages` (`hospital-portal`), and `useHospitalProfile` & `usePharmacy` (`admin-portal`), active tabs, selected records, and stepper phases are synced between React state, React Router `useSearchParams` (`?tab=`, `?day=`, `?step=`, `?orderId=`), and `sessionStorage`.
- **Clean Form Wrapper & Reset Prevention (`useFormik.js`):** Wrapped `react-hook-form` + `yup`/`zod` in `useFormik.js` and `FormikWrapper` for consistent field-level error rendering. When `useFormik`'s `values: props.defaultValues || {}` caused edits to reset on re-render in multi-step forms, feature hooks (`useAddDoctor.js`, `useHospitals.js`, `usePharmacy.js`) explicitly passed `values: undefined` to preserve user input across steps.

#### Challenge 3: Client-Side Media Validation, Cropping & Bilingual (`en`/`bn`) Localization

**Problem:** Healthcare portals handle diverse user uploads (profile photos, clinical attachments, 10MB diagnostic PDFs) and must support both English and Bengali—including localized numerals and dates across dashboards, tables, and charts.

**UI Engineering Solution:**

- **Client-Side File & Media Pre-Processing (`FileInput.jsx`, `FieldFileInput.jsx`):** Built drag-and-drop upload components with MIME/size filtering, `URL.createObjectURL` / `URL.revokeObjectURL` memory cleanup, off-screen `<video>` metadata duration/size validation (`<= 300s`, `<= 50MB`), web-worker image compression via `browser-image-compression` (`maxSizeMB: 1`, `maxWidthOrHeight: 1920`), and interactive cropping via `react-advanced-cropper` (`CircleStencil` / `RectangleStencil`).
- **Modular i18n & Bengali Digit Localization (`src/i18n/`, `src/lib/format.js`):** Configured `next-intl` in `global-doctors` and lazy `import.meta.glob` JSON message loading (`loadMessages.js` + Zustand `useLocaleStore`) in the SPAs, paired with `formatDigits`, `formatNumber`, and `formatDateLabel` to dynamically localize Latin numerals and date strings into Bengali (`bn-BD` / Unicode `0x09E6`) across all metrics and tables.

### 5. Visual Architecture & Sequence Diagrams

#### System Architecture Diagram (Frontend UI Layer & Integration Boundary)

```mermaid
flowchart TB
    subgraph UI["Frontend UI & State Layer (My Ownership: Figma-to-Code)"]
        P["Public & Patient Portal<br/>(Next.js 16 App Router + SSR Views)"]
        D["Doctors Portal<br/>(React 19 + Vite SPA)"]
        H["Hospital Portal<br/>(React 19 + Vite SPA)"]
        L["Lab / Diagnostics Portal<br/>(React 19 + Vite SPA)"]
        A["Admin Portal<br/>(React 19 + Vite SPA)"]
        DS["Shared UI Architecture<br/>(Tailwind v4 + Radix/shadcn + RHF + easyModal + en/bn i18n)"]
    end
    subgraph Handoff["API-Ready Hook & Data Boundary"]
        HK["Decoupled Feature Hooks & Schemas<br/>(hooks/* + utils/{data,schema,columns}.js)"]
    end
    subgraph Backend["Backend Integration Layer (Integration Engineer)"]
        API["REST APIs (/v1/* & /api/admin/*)"]
        SSE["SSE Streams & LiveKit WebRTC"]
        EXT["Object Storage & SSLCommerz"]
    end
    P & D & H & L & A --- DS
    P & D & H & L & A --> HK
    HK -.->|Integrated by Backend Team| API
    P -.->|Integrated by Backend Team| SSE
    P -.->|Integrated by Backend Team| EXT
```

#### Cross-Portal Sequence Diagram (UI Flow Across the 5 Portals)

```mermaid
sequenceDiagram
    autonumber
    actor Patient
    participant PP as Patient Portal UI (Next.js)
    participant AP as Admin Portal UI (SPA)
    participant BE as Backend APIs / Real-Time Layer
    participant DP as Doctor Portal UI (SPA)
    participant LP as Lab Portal UI (SPA)
    participant HP as Hospital Portal UI (SPA)
    Note over AP,BE: 1. Provider Onboarding UI
    AP->>BE: Review & Approve Doctor/Hospital/Lab (/doctors/verification)
    Note over Patient,DP: 2. Telehealth & Live Queue UI Flow
    Patient->>PP: Join Instant Queue (/patient/waiting-room)
    PP-->>BE: Subscribe Queue State & Video Room
    DP->>BE: Toggle On-Duty & Start Call (/patient-queue -> /consultation)
    PP-->>DP: Render Consultation Stage & Digital Prescription UI
    Note over Patient,LP: 3. Home Diagnostics & Health Vault UI Flow
    Patient->>PP: Book Home Test (/patient/diagnostic-tests)
    LP->>LP: Track Booking & Complete 3-Step Report Upload UI (/reports)
    LP->>BE: Trigger Publish Report State
    BE-->>PP: Display Report in Health Vault (/patient/health-vault/lab-reports)
    Note over Patient,HP: 4. Medical Tourism & Hospital UI Flow
    Patient->>PP: Submit Enquiry & 4-Step Medical Visa Wizard
    HP->>HP: Triage Case, Build Custom Quote & Edit Visa Letterhead
    HP->>BE: Issue Treatment Quote & Visa Letter
    BE-->>PP: Render Quote Acceptance & Letter Download UI
```

### 6. Portfolio & Resume Highlights

- **Led Figma-to-Code UI Engineering Across a 5-Portal Healthcare Ecosystem:** Built pixel-perfect, responsive interfaces across a **Next.js 16 (App Router)** Public & Patient Portal and four **React 19 + Vite** operational SPAs (Doctor, Hospital, Lab, Admin) using Tailwind CSS v4, Radix UI, and shadcn/ui.
- **Architected Reusable Cross-Repo UI Systems & Responsive Shells:** Engineered a shared component architecture featuring `AdminLayout` breakpoint-aware sidebar auto-collapse, a lazy Zustand-backed modal stack (`easyModal`), `react-hook-form` + `yup`/`zod` validation wrappers, and `en`/`bn` localization with dynamic Bengali numeral/date formatting (`formatDigits`).
- **Built Complex Clinical & Operational UI Workflows:** Implemented interactive, URL- and `sessionStorage`-synchronized multi-step UIs including a 3-step diagnostic report publisher (`Lab Portal`), a smart-tag `jodit-react` medical visa letterhead builder and itemized surgical quote drawer (`Hospital Portal`), a live queue & prescription pad with penicillin-allergy conflict alerts (`Doctor Portal`), and a 5-state provider verification queue (`Admin Portal`).
- **Designed Clean API-Ready Handoff Boundaries:** Structured every portal feature with strict separation between JSX presentation (`components/`), state/form hooks (`hooks/`), and mock schemas/columns (`utils/`), alongside client-side image compression/cropping (`FileInput`)—enabling seamless backend API, SSE, and LiveKit integration by the integration team without UI refactoring.

## Samorf ("Wear your story") — Full-Stack Product & Engineering Case Study

> **Solo-Built 3-Tier E-Commerce Ecosystem** for a boutique fashion designer brand in Bangladesh. Repositories: `samorf` (Customer Storefront) · `samorf-admin` (Admin Dashboard) · `samorf-backend` (REST API & PostgreSQL)

### 1. Product Overview & Business Context

**Samorf** is a boutique fashion designer label operating in Bangladesh with a core philosophy of small-batch, artisanal drops (**"Made once, never restocked"**). Unlike mass-market e-commerce templates, the platform was engineered around four specific business and cultural requirements:

1. **Limited-Batch Exclusivity & Scarcity:**
   - Products support numbered editions (`exclusiveMade` / `exclusiveLeft` in `prisma/schema.prisma`) and low-stock urgency tags (`lastLeft`), rendered in the storefront (`ExclusiveSection.tsx`, `ProductView.tsx`) with live remaining-piece progress bars (`scaleX(left / made)`) and badge priority (`Exclusive` → `−{off}%` → `Last {lastLeft}` → `New` in `lib/format.ts`).
2. **Trust-First Cash on Delivery (COD) for Bangladesh:**
   - Online card penetration is low and buyer skepticism is high in Bangladesh's boutique apparel market. Checkout (`CheckoutForm.tsx`) is 100% **Cash on Delivery** with explicit expectation-setting (*"You pay the delivery person when the order arrives. We call you first to confirm."*), BDT (`৳`) currency formatting, phone validation normalized to Bangladesh mobile prefixes (`/^01[3-9]\d{8}$/` in `lib/orders.ts` and `src/app/utils/phone.ts`), and autocomplete across all **64 Bangladesh districts**.
   - To unify website orders with social-commerce DMs, the Admin Panel supports manual order entry (`app/(panel)/orders/new/page.tsx`) tagged by `OrderSource` (`website`, `facebook`, `instagram`, `whatsapp`, `custom`) and courier dispatch (`Pathao`, `Steadfast`, `RedX`, `Other`).
3. **Fit Confidence via WhatsApp & Flat-Lay Guides:**
   - Boutique garments carry higher return risk if sizing is unclear. On the Product Detail Page (`ProductView.tsx`), a direct **"Ask about fit"** CTA next to the size selector opens a pre-formatted WhatsApp link (`whatsappUrl(settings.whatsapp)` formatting `017...` → `https://wa.me/88017...`), while editorial copy (`LOOK_CLOSER_FEATURES`) highlights flat-lay cm measurements. *(Note: Dedicated `/size-guide` and `/track` routes are currently static placeholders in `Footer.tsx`; post-checkout order details are surfaced via `OrderSuccess.tsx` backed by `sessionStorage`.)*
4. **Showcasing Hand-Finished Embroidery & Design Craft:**
   - To bridge the tactile gap of online shopping, the storefront pairs a **Studio Rack** interactive garment rail, a **3.6× circular fabric magnifier lens** on product cards, a **2× pointer-tracked zoom** on product pages, and an interactive **Sketch-to-Piece comparison slider** (`SketchReveal.tsx`) contrasting the designer's original sketch (`product.sketch`) against the finished garment.

### 2. 3-Tier System Architecture

The ecosystem is split into three independently deployable applications communicating over HTTPS + JSON:

| Layer | Stack | Responsibility |
| :-- | :-- | :-- |
| **Customer Storefront (`samorf`)** | Next.js `16.4.6` (App Router, ISR), React `19.3.1`, Tailwind CSS v4, `motion` (`14.14.0`), Zustand `5.1.0`, TanStack Query `5.108.3` | Public catalog, interactive Studio Rack & zoom UI, persistent cart (`samorf_cart_v2`), coupon validation, and COD checkout. |
| **Admin Panel (`samorf-admin`)** | Next.js `16.4.6`, React `19.3.1`, Tailwind CSS v4, TanStack Query `5.108.4`, `html2canvas-pro`, `jspdf` | Protected back-office for inventory/size-stock management, numbered exclusives, multi-channel COD order fulfillment, coupon rules, and A4 PDF invoice generation. |
| **Backend API (`samorf-backend`)** | Express `4.22.3`, TypeScript, Prisma `6.19.3`, PostgreSQL, Zod, `bcryptjs`, `jsonwebtoken`, `multer`, Cloudinary SDK v2, `helmet`, `express-rate-limit` | REST API (`/api/v1`), atomic stock/coupon transactions, order state machine, rate-limited public endpoints, JWT auth, and Cloudinary media streaming. |

#### Cross-Domain Auth & Security

- **Backend (`src/app.ts`, `auth.controller.ts`, `auth.ts`):** Configured with `app.set("trust proxy", 1)` for reverse-proxy IP accuracy, `helmet()`, `cors({ origin: config.corsOrigins, credentials: true })`, and `express-rate-limit` (`loginLimiter`: 10 req/15m, `couponLimiter`: 40 req/15m, `orderLimiter`: 20 req/60m).
- **Dual Cookie + Bearer Token Flow:** Upon `POST /api/v1/auth/login`, the backend verifies credentials with `bcryptjs`, signs a 7-day JWT (`{ id, email }`), sets an `httpOnly` cookie (`samorf_admin_token`, `sameSite: "none"`, `secure: true` in production), **and** returns `{ admin, token }` in the JSON payload.
- **Admin Client (`lib/http.ts`, `components/AuthGate.tsx`):** Every admin request sends `credentials: "include"` **and** attaches `Authorization: Bearer <token>` from `localStorage` (`samorf_admin_token`) if present—ensuring uninterrupted auth even when browsers block third-party cookies across separate frontend/API domains. Any `401` response clears the token, emits a `samorf:unauthorized` event, and redirects to `/login?from=...`.

#### Cloudinary Image Pipeline

1. **Client Validation (`components/ImageUpload.tsx`):** Restricts uploads to `image/jpeg`, `image/png`, and `image/webp` under `5 MB`, then posts `FormData` via `uploadImage()` (`lib/api.ts`) without manually setting `Content-Type` so `fetch` generates the multipart boundary.
2. **In-Memory Streaming (`upload.ts`, `upload.service.ts`):** `multer.memoryStorage()` buffers the file (enforcing the 5 MB limit) and pipes `file.buffer` directly into `cloudinary.uploader.upload_stream({ folder: "samorf", resource_type: "image" })`, returning `{ url, publicId, width, height }` without touching local disk (making it serverless-safe on Vercel).
3. **Delivery:** Both `samorf` and `samorf-admin` whitelist `https://res.cloudinary.com` in `next.config.ts` for `next/image` optimization.

#### Database Schema Design (`prisma/schema.prisma`)

- **Products & Variants (`Product`, `ProductSize`):** `Product` stores pricing (`price`, `comparePrice`), editorial fields (`sketch`, `designerNote`, `railImage`, `showOnRail`), scarcity counters (`lastLeft`, `exclusiveMade`, `exclusiveLeft`), `colors` (`String[]`), and `shades` (`Json` array of `{ hex, name, image }`). Inventory is normalized into `ProductSize` with a composite primary key `@@id([productId, size])` and `stock` integer—reflecting the boutique's rule that stock is tracked per size for the garment while shades share the size pool.
- **COD Orders & Audit Trail (`Order`, `OrderItem`, `OrderEvent`):** `Order` uses human-readable IDs (`SM10000`–`SM99999`), captures `OrderSource`, `district`, `courier`, `trackingId`, `discount`, and stores `couponCode` as plain text (not a foreign key) so historical order records remain intact if a coupon is later deleted. Every status transition (`new → confirmed → packed → shipped → delivered | cancelled | returned`) appends an immutable `OrderEvent` row.
- **Singleton Store Settings (`Setting`):** Single-row (`id = 1`) configuration for WhatsApp/social handles, announcement bar, `deliveryFee` (default `80`), and `freeDeliveryOver` (default `3000`).

### 3. Deep Dive: Interactive UI & Animation Challenges

#### A. "Samorf Studio Rack" (`WardrobeRail`)

Located in `views/home/components/WardrobeRail/` and `views/home/hooks/useWardrobeRail.ts`, the Studio Rack simulates a physical steel garment rail where hovering a piece parts neighboring hangers and tilts the garment in 3D space, and clicking opens a quick-shop detail view.

**Challenge 1 — Avoiding React Re-Renders During 60fps 3D Physics**

- *Hurdle:* Updating React state on every `mousemove` or animation frame across 6+ garments with 3D transforms and dynamic drop-shadows would trigger heavy Virtual DOM reconciliation and cause jank on mid-range devices.
- *Solution:* `useWardrobeRail.ts` runs a dedicated `requestAnimationFrame` spring-damper loop (`step()`, lines 136–215) that reads mutable refs (`hoveredRef`, `pointerTiltRef`, `itemStateRef`) and mutates DOM style properties directly via element ref arrays (`slotRefs`, `moverRefs`, `hangerRefs`, `shadowRefs`).
- *Physics & 3D Math:* Hover progress `p ∈ [0, 1]` and horizontal displacement `x` are driven by velocity-damped springs (`0.08` / `0.085` stiffness, `0.78` damping). When a garment is hovered, neighbors part outward by `dir * 80 * falloff` (`falloff = Math.max(0.45, 1 - absDist * 0.14)`), while the active garment lifts (`-8px`), pops forward (`translate3d(..., 42px)` inside `[perspective:1400px]` / `[transform-style:preserve-3d]`), scales (`1.11`), and rotates toward the cursor (`smoothTiltRef` lerped at `0.12`) with synchronized `brightness()` and `drop-shadow()` shifts.

**Challenge 2 — Mobile Touch Physics vs. Vertical Page Scroll**

- *Hurdle:* A hover-driven horizontal rail does not translate to touchscreens, and naive horizontal swipe listeners can hijack vertical page scrolling.
- *Solution:* `WardrobeMobileRail.tsx` swaps to a `motion.button` carousel with spring physics (`stiffness: 190, damping: 26, mass: 0.9`), fanning side garments at `x: offset * 142`, `scale: 0.82`, and `rotateY: ±58°`. Touch swipe (`onTouchStart` / `onTouchEnd`) requires `Math.abs(dx) > 32` paired with Tailwind's `touch-pan-y` so vertical scrolling stays native. Auto-advance (`3200ms`) pauses for `6000ms` on any user touch and respects `useReducedMotion()`.

**Challenge 3 — Next.js SSR Hydration & Focus Restoration**

- *Hurdle:* Rendering desktop vs. mobile rails via `window.innerWidth` or `useMediaQuery` causes SSR/CSR hydration mismatches in Next.js.
- *Solution:* Both `WardrobeDesktopRail` (`mob:hidden`) and `WardrobeMobileRail` (`hidden mob:flex`) are rendered in the DOM and toggled purely via CSS breakpoints. When closing the quick-shop `WardrobeDetailView`, `closeDetail()` checks `desktopSlot.offsetParent !== null` to return keyboard focus to the active viewport's button.

#### B. Fabric Magnifier Lens, Pointer Zoom & Sketch-to-Piece Reveal

- **3.6× Circular Hover Lens (`components/ProductCard.tsx`):**
  - Tracks `onPointerMove` only when `e.pointerType === "mouse"` (explicitly skipping touch so mobile taps navigate cleanly). Computes normalized cursor percentages (`px`, `py`) relative to `getBoundingClientRect()` and positions a `112×112px` (`w-28 h-28`) circular overlay with `background-size: 360%` and `background-position: ${px}% ${py}%`—avoiding duplicate `<Image>` mounts or canvas redraws.
- **2× Product Detail Zoom (`views/product/hooks/useProductDetails.ts`, `ProductView.tsx`):**
  - Shifts `transform: scale(2)` and `transformOrigin: ${zoom.x}% ${zoom.y}%` on mouse move, plus a one-click **"Close-up view"** thumbnail mode (`scale(1.6)` anchored at `50% 35%`).
- **Accessible Sketch-to-Piece Wipe (`SketchReveal.tsx`, `useSketchCompare.ts`):**
  - Uses `clipPath: inset(0 0 0 ${pos}%)` driven by pointer drag and backed by a native `<input type="range">` for full keyboard accessibility.

### 4. Backend & Full-Stack Engineering Challenges

#### 1. Preventing Overselling on Limited-Edition Stock & Coupons

**Problem:** When two buyers simultaneously check out the last piece of a numbered drop (e.g., *"Only 12 made"* / *"1 left"*) or the final redemption of a limited coupon, a naive `read → check → decrement` flow suffers from race conditions (TOCTOU).

**Solution (`src/app/modules/order/order.service.ts`, `placeOrder`):**

- Executes the entire order creation inside `prisma.$transaction(..., { maxWait: 10000, timeout: 25000 })`, merging duplicate cart lines first.
- **Atomic Conditional Decrement:** Uses `tx.productSize.updateMany({ where: { productId, size, stock: { gte: line.qty } }, data: { stock: { decrement: line.qty } } })`. PostgreSQL row-level locking ensures only one concurrent transaction can match `stock >= qty`; if `taken.count === 0`, the server throws HTTP `409 Conflict` with the exact remaining count.
- **Coupon Row Locking:** Before validating `usageLimit` or `perPhoneLimit`, the transaction executes `SELECT "code" FROM "Coupon" WHERE "code" = ${options.couponCode} FOR UPDATE`, serializing concurrent checkouts on the same promo code.
- **Optimistic Status Transitions & Stock Restoration:** `updateOrderStatus` checks `where: { id, status: order.status }` in `updateMany` (throwing `409` on concurrent admin edits) and automatically restores both `ProductSize.stock` and `Product.exclusiveLeft` (capped at `exclusiveMade` via `LEAST(...)`) when an order moves to `cancelled` or `returned`.

#### 2. Cross-Domain Auth Between Decoupled Admin & API Deployments

**Problem:** Deploying `samorf-admin` and `samorf-backend` on separate origins/subdomains makes `httpOnly` cookies vulnerable to modern browsers' third-party cookie blocking, while pure `localStorage` tokens lack `httpOnly` protection when same-site cookies *are* supported.

**Solution:** Implemented a **dual-transport JWT strategy**: `POST /auth/login` sets an `httpOnly; SameSite=None; Secure` cookie (`samorf_admin_token`) **and** returns the JWT in the response body. `auth()` middleware (`src/app/middlewares/auth.ts`) checks `req.cookies?.[AUTH_COOKIE]` first and falls back to `Authorization: Bearer <token>`, while `samorf-admin/lib/http.ts` sends `credentials: "include"` alongside the `Bearer` header.

#### 3. Resilient Next.js Builds & ISR with Live Backend Data

**Problem:** Storefront product and category pages need fast static/cached delivery, but new drops added in `samorf-admin` must appear without redeploying `samorf`, and `next build` must not crash if the API is temporarily unreachable during CI.

**Solution:** `lib/api.ts` configures `GET` fetches with `next: { revalidate: 60 }` (60-second ISR) and `POST` mutations with `cache: "no-store"`. Dynamic routes (`/product/[id]`, `/category/[slug]`) set `export const dynamicParams = true` and wrap `generateStaticParams()` in `try/catch` returning `[]` on failure—guaranteeing zero-downtime builds while allowing newly published products to render on-demand.

### 5. Visual Architecture Diagram

```mermaid
flowchart LR
  subgraph Admin["Admin Panel (Next.js)"]
    A1["ProductEditor & ImageUpload"]
    A2["Orders & A4 PDF Invoice"]
  end
  subgraph Cloud["Media CDN"]
    C1["Cloudinary (samorf folder)"]
  end
  subgraph Backend["Backend API (Express + Prisma)"]
    B1["POST /admin/upload (Multer MemoryStream)"]
    B2["Auth Middleware (Cookie + Bearer JWT)"]
    B3["POST /orders ($transaction + updateMany gte + FOR UPDATE)"]
    B4[("PostgreSQL (Product, ProductSize, Order, Coupon)")]
  end
  subgraph Storefront["Customer Storefront (Next.js ISR)"]
    S1["SSR/ISR Pages (revalidate: 60s)"]
    S2["Studio Rack, 3.6x Lens, SketchReveal"]
    S3["Zustand Cart + COD Checkout (BD Phone & 64 Districts)"]
  end
  A1 -->|"Multipart FormData (<=5MB)"| B1
  B1 -->|"upload_stream"| C1
  C1 -->|"secure_url"| A1
  A1 -->|"Save Product + Sizes + Shades"| B2
  B2 --> B4
  B4 -->|"GET /products, /campaigns, /settings"| S1
  C1 -->|"Optimized next/image"| S2
  S1 --> S2 --> S3
  S3 -->|"POST /coupons/validate & POST /orders"| B3
  B3 -->|"Atomic stock decrement + SMxxxxx ID"| B4
  B4 -->|"OrderEvent lifecycle + PDF Bill"| A2
```

### 6. Resume & Portfolio Bullet Points

- **Architected and shipped a 3-tier full-stack e-commerce platform** for a boutique fashion brand using Next.js 16 (App Router + ISR), Express/TypeScript, Prisma, and PostgreSQL—spanning a customer storefront, a role-protected admin dashboard, and a rate-limited REST API.
- **Engineered a 60fps interactive "Studio Rack" 3D garment rail and 3.6× fabric magnifier lens** using a `requestAnimationFrame` spring-damper physics loop with direct DOM ref mutations, CSS 3D perspective transforms, `touch-pan-y` mobile swipe carousels, and SSR-safe responsive rendering.
- **Prevented overselling on limited-edition drops and promo codes** by implementing PostgreSQL transactions (`prisma.$transaction`) with atomic conditional size-stock decrements (`stock >= qty`), `SELECT ... FOR UPDATE` coupon row locking, optimistic order status transitions, and automated stock restoration on cancellations/returns.
- **Built an end-to-end Bangladesh-tailored COD operations suite** featuring dual cookie/Bearer cross-domain JWT auth, serverless-safe Multer-to-Cloudinary image streaming, 64-district checkout validation, multi-channel manual order entry, and client-side A4 PDF invoice generation (`html2canvas-pro` + `jspdf`).

## GearUp — Full-Stack Software Engineering Case Study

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

```mermaid
sequenceDiagram
    actor User as Customer (Browser)
    participant Cart as Zustand Cart (localStorage)
    participant Proxy as Next.js Proxy & Server Actions
    participant API as Express 5 API (/api/*)
    participant DB as PostgreSQL (Prisma)
    participant SSL as SSLCommerz Gateway
    User->>Proxy: Request /dashboard or /cart
    Proxy->>Proxy: Verify accessToken cookie (refresh if expired)
    User->>Cart: Add gear items & select date range
    User->>Proxy: Click "Place Order" (createRentalOrder Action)
    Proxy->>API: POST /api/rentals (Cookie: accessToken)
    API->>API: auth(CUSTOMER) + Zod validation
    API->>DB: $transaction: Check & decrement stock, create RentalOrder (PLACED)
    DB-->>API: RentalOrder created
    API-->>Proxy: 201 Created
    Proxy-->>User: Redirect to /dashboard/orders
    Note over User,SSL: Provider confirms order (PLACED -> CONFIRMED)
    User->>Proxy: Click "Pay Now" (createPayment Action)
    Proxy->>API: POST /api/payments/create
    API->>SSL: sslcz.init(amount, tran_id, callback URLs)
    SSL-->>API: GatewayPageURL
    API->>DB: Create Payment (PENDING)
    API-->>User: Redirect to SSLCommerz GatewayPageURL
    User->>SSL: Complete payment
    SSL->>API: POST /api/payments/confirm (val_id, status)
    API->>SSL: sslcz.validate(val_id)
    SSL-->>API: VALID / VALIDATED
    API->>DB: $transaction: Payment -> COMPLETED, RentalOrder -> PAID
    API-->>User: Redirect to /payment/success
```

### 7. Resume Bullet Points (STAR Method)

- **Architected a full-stack multi-role gear rental marketplace (GearUp)** using **Next.js 16 (App Router), Express 5, TypeScript, and PostgreSQL (Prisma ORM)**, supporting distinct Customer, Provider, and Admin workflows with Zod-validated REST APIs.
- **Prevented inventory overselling and order state corruption** by implementing atomic `prisma.$transaction` stock reservations/restorations and a server-side rental lifecycle state machine (`PLACED` → `CONFIRMED` → `PAID` → `PICKED_UP` → `RETURNED`).
- **Engineered a dual-token JWT + Google OAuth 2.0 authentication system** using `httpOnly` cookies, Passport.js, and a Next.js `proxy.ts` edge interceptor that transparently refreshes expired access tokens and enforces role-based dashboard routing.
- **Integrated SSLCommerz payment processing** with server-side `val_id` transaction verification inside Prisma transactions to atomically synchronize `Payment` and `RentalOrder` statuses upon checkout completion.

## NestHive — Full-Stack Software Engineering Case Study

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

```mermaid
sequenceDiagram
    autonumber
    actor Owner
    actor Admin
    actor Tenant
    participant FE as nesthive-frontend<br/>(Next.js 16 + Zustand + RQ)
    participant BE as nesthive-backend<br/>(Express 5 + Prisma 7)
    participant Redis as Redis Cache
    participant Cloud as Cloudinary
    participant bKash as bKash API
    participant DB as PostgreSQL
    rect rgb(240, 248, 255)
        Note over Owner,DB: Phase 1: Owner KYC Verification & Listing Publication
        Owner->>FE: Upload NID & KYC Docs (/owner/kyc)
        FE->>BE: POST /api/v1/owner/submit-kyc (multipart)
        BE->>Cloud: upload_stream(buffer) -> secure_url
        BE->>DB: Update Owner (PENDING) + create Document[]
        Admin->>FE: Approve KYC (/admin/kyc)
        FE->>BE: PATCH /api/v1/admin/owners/:id/kyc (APPROVED)
        BE->>DB: Update Owner + write AuditLog
        Owner->>FE: Create & Publish Property/Room
        FE->>BE: PATCH /api/v1/room/:id/publish
        BE->>DB: Verify Owner APPROVED -> Room status = PUBLISHED
    end
    rect rgb(245, 255, 245)
        Note over Tenant,DB: Phase 2: Discovery, Application & Owner Approval
        Tenant->>FE: Filter Rooms (/browse) & Apply
        FE->>BE: POST /api/v1/application
        BE->>DB: Check PUBLISHED & no duplicate -> Application (PENDING)
        Owner->>FE: Review & Approve Application (/owner/applications)
        FE->>BE: PATCH /api/v1/application/:id/status (APPROVED)
        BE->>DB: Set Application APPROVED + paymentDeadline
    end
    rect rgb(255, 248, 240)
        Note over Tenant,DB: Phase 3: bKash Checkout & Concurrency-Safe Lease Activation
        Tenant->>FE: Pay Upfront Deposit (Rent + Security Deposit)
        FE->>BE: POST /api/v1/payment/initiate-deposit
        BE->>Redis: getBkashIdToken() (cached / refresh if TTL <= 600s)
        BE->>bKash: POST /tokenized/checkout/create
        bKash-->>BE: paymentID + bkashURL
        BE->>DB: Create Payment (UNPAID)
        BE-->>FE: Return bkashURL (redirect Tenant to bKash)
        Tenant->>bKash: Authorize Payment -> Redirect to /bkash/callback
        FE->>BE: POST /api/v1/payment/bkash/execute
        BE->>bKash: POST /tokenized/checkout/execute
        BE->>DB: BEGIN $transaction (re-read Room.occupantCount)
        alt Room.occupantCount >= Room.capacity (Race Condition)
            BE->>bKash: refundBkashPayment()
            BE->>DB: Payment -> REFUNDED, Application -> REJECTED
            BE-->>FE: 409 Conflict (Auto-refunded)
        else Capacity Available
            BE->>DB: Payment -> PAID, Create Lease (ACTIVE) & RoomOccupant
            BE->>DB: Increment Room.occupantCount (+1)
            BE-->>FE: 200 OK (Lease Activated -> /payment/success)
        end
    end
```

### 7. Resume Bullet Points

- **Architected and shipped NestHive, a 4-role full-stack shared-housing and lease management platform** across Next.js 16 (React 19, TypeScript, Tailwind CSS 4, Zustand, TanStack Query v5) and Express 5 (Prisma 7, PostgreSQL, Redis), modeling 19 relational entities covering KYC verification, room-capacity leasing, utility splitting, and maintenance workflows.
- **Engineered a concurrency-safe bKash Tokenized Checkout & auto-refund pipeline** using Prisma `$transaction` capacity re-checks and Redis-cached OAuth token/refresh management (`TTL`-aware proactive refresh), preventing double-bookings on shared rooms and automatically issuing gateway refunds on race conditions.
- **Implemented end-to-end authentication and split-layer RBAC** combining bcryptjs, Redis-staged 6-digit OTP email verification (Nodemailer + EJS), Google OAuth 2.0, dual JWTs, Next.js edge route guarding (`proxy.ts`), and Express role/status middleware (`ADMIN`, `MANAGER`, `OWNER`, `TENANT`).
- **Built a weighted roommate-matching engine and multi-criteria room search** using dynamic Prisma `AND`/`OR` query composition, `EQUAL`/`CUSTOM` monthly utility bill splitting with rounding-tolerance validation, and Cloudinary-backed KYC/document upload pipelines via Multer memory streams.
