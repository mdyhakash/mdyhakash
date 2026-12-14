- **Period:** 2026
- **Company:** Soft Valley
- **My Role:** Frontend Developer
- **Live:** [creativeeducationbd.com](https://creativeeducationbd.com/)

---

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

### 6. Code Quality, Security & Scalability

**Strengths Observed**

- **Server-Side CRM Proxying:** External CRM URLs and headers are kept behind Next.js Route Handlers (`/api/lead`, `/api/base-filter`).
- **Modular Component Architecture:** Clean separation between `views/` (public UI), `app/_components/admin/` (admin modules), `components/shared/` (Navbar, Footer, LeadForm), and `components/common/` (Select, Formik wrappers, FileUploaderInGallery).
- **Build & Verification Discipline:** Verified across 44 Next.js routes with Turbopack production builds (`npm run build`).

**Recommended Future Improvements**

- **End-to-End TypeScript Migration:** Gradually migrate `.js`/`.jsx` modules to `.ts`/`.tsx` to catch payload shape mismatches (like unmapped Prisma fields) at compile time.
- **Automated Integration Tests:** Add Playwright/Vitest tests covering LeadForm CRM payload construction, 422 fallback behavior, and CourseFinderPage filter state transitions.
- **Server-Side Pagination & Filtering for Institutions:** Move institution filtering/pagination from client-side array slicing to backend query params as the partner catalog scales.

## Preview

![Creative Education Consultancy Screen 1](/screenshots/creative-edu-1.png)

![Creative Education Consultancy Screen 2](/screenshots/creative-edu-2.png)

![Creative Education Consultancy Screen 3](/screenshots/creative-edu-3.png)

![Creative Education Consultancy Screen 4](/screenshots/creative-edu-4.png)

![Creative Education Consultancy Screen 5](/screenshots/creative-edu-5.png)
