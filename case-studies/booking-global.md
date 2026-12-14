- **Period:** Oct – Dec 2026
- **Company:** Soft Valley
- **My Role:** Lead Frontend UI Engineer (Figma-to-Code)
- **Live:** [BookingGlobalDr.com](https://bookingglobaldr.com)

---

**Scope:** UI Engineering, Component Architecture, Responsive Layouts, Client-Side Routing & API-Ready State Design across all 5 repositories (Backend API integration handled by a separate integration engineer).

### 1. Executive Summary & Problem Statement

Healthcare journeys and cross-border medical tourism are typically fragmented across disconnected interfaces: patients browse unverified directories, book telehealth in one app, schedule home blood draws in another, and coordinate international hospital quotes and visa letters over email.

**BookingGlobalDr.com** unifies these experiences into a cohesive five-portal web ecosystem across five repositories:

1. **Public Web & Patient Portal:** SEO-ready public discovery pages (doctors, global hospitals, lab tests, healthcare store) and an authenticated Patient Portal (instant & specialist telehealth, live virtual waiting room, home diagnostics, online pharmacy, medical tourism enquiries/visa wizard, and Health Vault).
2. **Doctors Portal:** Clinician workspace for availability toggles, consultation schedules, live patient queue triage, video consultation UI, digital prescription authoring, and earnings/payouts.
3. **Hospital Portal:** Hospital operations console for international patient inquiry triage, custom surgical package quotes, medical visa invitation letters, ICU capacity, and in-house lab report publishing.
4. **Lab / Diagnostics Portal:** Diagnostic operations console for test/package catalog management, test booking views, and a 3-step diagnostic report upload and publishing UI.
5. **Admin Portal:** Platform operations console for provider verification queues (doctors, hospitals, labs), patient/appointment oversight, pharmacy inventory/expiry alerts, and financial ledgers.

My responsibility as **Lead Frontend UI Engineer** was translating the complete Figma design system into production-ready, responsive UI across all 5 portals—structuring client-side routing, reusable component kits, and decoupled, API-ready frontend state hooks so the integration engineer could wire live `/v1/*` APIs, SSE streams, and WebRTC cleanly without refactoring UI layers.

### 2. Multi-Portal Architecture & Tech Stack Decisions

#### Why Next.js for the Public & Patient Portal

The patient-facing application (the application) uses **Next.js `16.3.3`** (App Router, `reactCompiler: true`), **React `19.2.8`**, **Tailwind CSS v4**, **Radix UI / shadcn/ui**, **React Hook Form + Yup/Zod**, and **`next-intl`** (`en` / `bn`).

- **SEO & Fast First Paint:** Public pages (`/doctor-appointments/[id]`, `/global-hospitals/[id]`, `/lab-test/[id]`, `/healthcare-products/[id]`) are structured as thin Server Component route wrappers rendering modular view layers under `src/views/{website,patient-dashboard,payment-result}/*`, enabling clean SSR/metadata handoff.
- **Unified Patient Experience:** Houses both public discovery and the authenticated `/patient/*` dashboard (including `/patient/waiting-room`, `/patient/call/[id]`, `/patient/health-vault/*`, and `/patient/hospitals/[id]/medical-visa`) in one cohesive shell.

#### Why Dedicated React.js SPAs for the 4 Operational Portals

The Doctor, Hospital, Lab, and Admin portals are built as four independent **Vite `^6.2.0` + React `^19.2.0` SPAs** using **React Router** (`v6.30.0` / `v7.18.5`), **Tailwind CSS v4**, **Radix UI / shadcn/ui**, **Zustand**, **TanStack Query**, **Framer Motion**, and **Chart.js**.

- **Role & Bundle Isolation:** Clinical, hospital, laboratory, and admin workflows require zero public SEO and should not ship patient storefront code or cross-role UI into a single bundle.
- **Consistent Cross-Repo Design System & Handoff Structure:** All four SPAs share an identical architectural blueprint—`src/components/ui/` (Radix + shadcn primitives), `src/components/common/` (standardized form inputs, tables, file uploaders), `src/components/layout/` (`AdminLayout`, `Sidebar`, `Navbar`), and `src/pages/<feature>/{components, hooks, utils, Page.jsx}`. Keeping JSX presentation strictly separated from custom state hooks (`hooks/`) and mock data/columns (`utils/{data, columns, constants, schema}.js`) allowed the backend integration engineer to swap mock state for live API calls on a per-feature basis.

| Portal               | Framework                       | UI & Styling Stack                             | Frontend State & Form Tooling         |
| :------------------- | :------------------------------ | :--------------------------------------------- | :------------------------------------ |
| **Public & Patient** | Next.js `16.3.3` (App Router)   | Tailwind v4, Radix UI, shadcn, `framer-motion` | Zustand, React Hook Form, `next-intl` |
| **Doctor Portal**    | Vite `^6.2.0` + React `^19.2.0` | Tailwind v4, Radix UI, shadcn, `chart.js`      | Zustand, React Hook Form, `use-intl`  |
| **Hospital Portal**  | Vite `^6.2.0` + React `^19.2.0` | Tailwind v4, Radix UI, shadcn, `jodit-react`   | Zustand, React Hook Form, `use-intl`  |
| **Lab Portal**       | Vite `^6.2.0` + React `^19.2.0` | Tailwind v4, Radix UI, shadcn, `chart.js`      | Zustand, React Hook Form, `use-intl`  |
| **Admin Portal**     | Vite `^6.2.0` + React `^19.2.0` | Tailwind v4, Radix UI, shadcn, `chart.js`      | Zustand, React Hook Form, `use-intl`  |

### 3. End-to-End Cross-Portal Workflows (UI & State Handoff)

Each core user journey was designed with matching UI states and data contracts across the Patient Next.js app and the corresponding operational SPA:

#### A. Telehealth & Live Queue Flow

- **Patient UI:** Built the instant & specialist doctor discovery views (`/patient/find-doctor/*`), the live virtual waiting room UI (`/patient/waiting-room` with queue position, people ahead, estimated wait time, and pre-call camera/mic test modal), and the video consultation stage (`/patient/call/[id]`) with in-call chat drawer. _(Backend engineer wired live status polling, `fetch` SSE queue/chat streams, and `livekit-client` rooms into the view hooks.)_
- **Doctor UI:** Built `TodayAvailabilityCard` (`src/pages/doctors/schedule/components/TodayAvailabilityCard.jsx`) with the `On-Duty` Radix `Switch`, `PatientQueuePage` (`src/pages/patient-queue/PatientQueuePage.jsx`) split-pane queue list & detail panel, `VideoConsultationPage` (`src/pages/consultation/VideoConsultationPage.jsx`) with `CallControlsBar` and inline `DigitalPrescriptionPanel`, and `AddMedicineModal` (`src/pages/prescriptions/components/AddMedicineModal.jsx`) featuring a live penicillin-allergy conflict alert banner.

#### B. Home Diagnostics & Health Vault Flow

- **Patient UI:** Built the diagnostic test catalog, postcode coverage & collection-slot booking UI (`/lab-test`, `/patient/diagnostic-tests`), order tracking views (`/patient/lab-orders/[id]`), and the **Health Vault** (`/patient/health-vault/{medical-records, documents, lab-reports, prescriptions, dicom-images, manage-access}`) including consent-sharing modals.
- **Lab UI:** Built `TestBookingsPage` (status badges for `confirmed`, `sample_collected`, `in_progress`, `report_published`), `TestCatalog` (test & bundle configuration persisted in `sessionStorage`), and `ReportsPage` (`src/pages/reports/ReportsPage.jsx`), which implements a 3-step report publishing UI (`ManageReportStep1Upload` → `ManageReportStep2Review` → `ManageReportStep3Publishing`) with URL-driven state and retryable failure/success screens.

#### C. Medical Tourism & Hospital Coordination

- **Patient UI:** Built the global hospital directory (`/global-hospitals`), medical tourism enquiry & quotation detail views (`/patient/enquiries`, `/patient/quotations/[id]`), and the 4-step Medical Visa wizard (`/patient/hospitals/[id]/medical-visa`).
- **Hospital UI:** Built `PatientInquiriesPage` (`src/pages/patient-inquiries/PatientInquiriesPage.jsx`) with country/status filtering and coordinator assignment UI, `SurgicalPackagesPage` (`src/pages/surgical-packages/SurgicalPackagesPage.jsx`) with `AddCustomPackageSheet` (itemized surgeon, room, ICU, medicine, and stay-day quote builder with `BDT`/`USD`/`EUR`/`INR` formatting), and `VisaLettersPage` + `useCreateVisaTemplate` (`src/pages/visa-letters/templates/create/hooks/useCreateVisaTemplate.js`) with a `jodit-react` letterhead editor and `{VARIABLE}` smart-tag chip insertion.
- **Admin UI:** Built the 5-state provider verification queue (`/doctors/verification` via `useDoctorVerification` and `ReviewCredentialsView`), partner status management for `/hospitals/:id` and `/labs/:id`, and pharmacy batch/expiry alert tables (`/pharmacy`).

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

- **URL + `sessionStorage` State Synchronization:** In hooks like `useReports`, `useDoctorSchedule` & `usePatientClinicalHistory`, `usePatientInquiries` & `useSurgicalPackages`, and `useHospitalProfile` & `usePharmacy`, active tabs, selected records, and stepper phases are synced between React state, React Router `useSearchParams` (`?tab=`, `?day=`, `?step=`, `?orderId=`), and `sessionStorage`.
- **Clean Form Wrapper & Reset Prevention (`useFormik.js`):** Wrapped `react-hook-form` + `yup`/`zod` in `useFormik.js` and `FormikWrapper` for consistent field-level error rendering. When `useFormik`'s `values: props.defaultValues || {}` caused edits to reset on re-render in multi-step forms, feature hooks (`useAddDoctor.js`, `useHospitals.js`, `usePharmacy.js`) explicitly passed `values: undefined` to preserve user input across steps.

#### Challenge 3: Client-Side Media Validation, Cropping & Bilingual (`en`/`bn`) Localization

**Problem:** Healthcare portals handle diverse user uploads (profile photos, clinical attachments, 10MB diagnostic PDFs) and must support both English and Bengali—including localized numerals and dates across dashboards, tables, and charts.

**UI Engineering Solution:**

- **Client-Side File & Media Pre-Processing (`FileInput.jsx`, `FieldFileInput.jsx`):** Built drag-and-drop upload components with MIME/size filtering, `URL.createObjectURL` / `URL.revokeObjectURL` memory cleanup, off-screen `<video>` metadata duration/size validation (`<= 300s`, `<= 50MB`), web-worker image compression via `browser-image-compression` (`maxSizeMB: 1`, `maxWidthOrHeight: 1920`), and interactive cropping via `react-advanced-cropper` (`CircleStencil` / `RectangleStencil`).
- **Modular i18n & Bengali Digit Localization (`src/i18n/`, `src/lib/format.js`):** Configured `next-intl` in the patient portal and lazy `import.meta.glob` JSON message loading (`loadMessages.js` + Zustand `useLocaleStore`) in the SPAs, paired with `formatDigits`, `formatNumber`, and `formatDateLabel` to dynamically localize Latin numerals and date strings into Bengali (`bn-BD` / Unicode `0x09E6`) across all metrics and tables.

<!-- ### 5. Visual Architecture & Sequence Diagrams

#### System Architecture Diagram (Frontend UI Layer & Integration Boundary)

#### Cross-Portal Sequence Diagram (UI Flow Across the 5 Portals) -->

## Preview

![BookingGlobalDr.com Screen 1](/screenshots/booking-global-1.png)

![BookingGlobalDr.com Screen 2](/screenshots/booking-global-2.png)

![BookingGlobalDr.com Screen 3](/screenshots/booking-global-3.png)

![BookingGlobalDr.com Screen 4](/screenshots/booking-global-4.png)

![BookingGlobalDr.com Screen 5](/screenshots/booking-global-5.png)

![BookingGlobalDr.com Screen 6](/screenshots/booking-global-6.png)
