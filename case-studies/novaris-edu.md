- **Period:** 2026
- **Company:** Soft Valley
- **My Role:** Frontend Developer
- **Live:** [http://novarisedu.com/](http://novarisedu.com/)

---

### 1. Project Overview & Elevator Pitch

Novaris Education is a full-stack international education consultancy web platform and custom Schema-Driven Admin CMS built with Next.js 16 and React 19.

**Target Audience**

- **Prospective International Students** researching study destinations, comparing universities, filtering courses by academic level/discipline, checking scholarship/visa rules, and booking counseling appointments.
- **Education Consultancy Admins & Content Editors** managing landing sections, university catalogs, country guides, blog articles, events, testimonials, FAQs, media galleries, and global SEO/popup settings without developer intervention.

**Core Problem Solved:** Study-abroad consultancies typically suffer from fragmented static brochures where university catalogs, visa updates, and country guides quickly go stale. Novaris Education unifies a high-conversion student discovery portal (with an interactive Course & Institution Finder) with a declarative, zero-boilerplate Admin CMS and a resilient API normalization layer capable of running against either a live backend or a built-in mock persistence engine.

### 2. System Architecture & Tech Stack

The application uses a modular feature-based architecture (`src/app`, `src/views`, `src/components`, `src/lib`, `src/config`) powered by Next.js App Router with standalone output (`output: "standalone"`) and React Compiler enabled (`reactCompiler: true`).

| Layer                    | Technologies Used                                                                                         | Why It Fits                                                                                                                                                                                                                             |
| ------------------------ | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend Framework       | Next.js 16.1.6 (App Router, Turbopack), React 19.2.8                                                      | Combines SSG (`generateStaticParams`) for known destination/blog/event routes with on-demand SSR for dynamic live institution slugs (`/course-finder/[id]`) and client-side interactivity.                                              |
| Styling & UI System      | Tailwind CSS v4, Radix UI / shadcn/ui, Framer Motion, Lucide React                                        | Utility-first styling with accessible primitives (Popover, Drawer, Dialog, Collapsible, Switch) and smooth GPU-friendly motion components.                                                                                              |
| Forms, State & Data      | React Hook Form, Zod / Yup, TanStack React Query v5, Zustand v5, Axios                                    | Declarative schema validation for dynamic CMS forms, cached admin data fetching (`useApi`), lightweight client state, and centralized HTTP interceptors (`adminClient`).                                                                |
| Rich Content & Media     | TipTap v3, Jodit React, isomorphic-dompurify, @dnd-kit, react-advanced-cropper, browser-image-compression | Supports rich HTML authoring (including tables), XSS-safe sanitization, drag-and-drop item reordering, and client-side image cropping/compression before gallery upload.                                                                |
| Backend & Persistence    | Live REST CMS API + Next.js Route Handlers (`/api/mock/*`, `/api/admin/gallery/*`, `/api/revalidate`)     | Dual-mode design: connects to external REST endpoints (`/api/global/*`) when configured, with automatic fallback to in-memory singleton mock APIs (`globalThis._mockDb`) and Next.js 16 tag revalidation (`revalidateTag(tag, "max")`). |
| Third-Party Integrations | FlagCDN, YouTube Embed/Thumbnails, Google Maps Embeds, Unsplash                                           | Reliable cross-platform country flags, video story playback, and interactive branch office maps.                                                                                                                                        |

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

### 5. Database Schema

The CMS models data into two primary abstractions:

- **Singleton Sections (`sections`):** Keyed by module name (e.g., `home-hero`, `stats-overview`, `ceo-message`, `our-team`, `course-finder-filters`, `contact-hero`, `settings`). Each record holds `title`, `subtitle`, `description`, `files` (media array/object), `items` (repeatable sub-blocks), and `metadata` (section-specific structured fields).
- **Collections (`collections`):** Dynamic entity lists (`countries`, `institutions`, `blogs`, `events`, `testimonials-items`, `faq`, `featured-videos`) with `id`/`_id`, `slug`, media attachments, timestamps, and metadata.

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

## Preview

![Novaris Education Screen 1](/screenshots/novaris-edu-1.png)

![Novaris Education Screen 2](/screenshots/novaris-edu-2.png)

![Novaris Education Screen 3](/screenshots/novaris-edu-3.png)

![Novaris Education Screen 4](/screenshots/novaris-edu-4.png)

![Novaris Education Screen 5](/screenshots/novaris-edu-5.png)
