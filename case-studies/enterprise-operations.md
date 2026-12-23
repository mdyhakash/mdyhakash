- **Period:** 2026 – Present
- **Company:** Soft Valley
- **My Role:** Frontend Developer (Internal Product — NDA)

---

### Overview

An internal multi-module operations platform built to centralize daily workflows, user/role administration, financial tracking, and reporting under one unified interface. Built on top of an existing company codebase, where I reused core base components and customized and extended them for the portal's specific requirements. Due to company NDA, product specifics, live URLs, and screenshots are omitted.

### My Role & Ownership

Working on a forked internal codebase, I customized the existing UI components, built out new feature modules, integrated REST APIs, and handled state management and performance optimizations across the portal.

### Key Engineering Challenges & Solutions

#### Handling Data-Heavy Views Without UI Lag
- **Challenge:** Multiple modules required displaying large operational tables with complex filters, sorting, and bulk actions.
- **Solution:** Used and customized the centralized `useTable` state/fetch abstraction combined with `react-virtuoso` virtualized rendering, keeping table components smooth even on large datasets.

#### Consistent UI Across 25+ Modules
- **Challenge:** Maintaining visual consistency and fast development speed while customizing and extending 25+ modules.
- **Solution:** Reused and tailored the shared kit component system powered by Radix UI primitives and Tailwind CSS design tokens, with Light/Dark theme and RTL support.

#### Granular Role-Based Access Control (RBAC)
- **Challenge:** Different internal teams needed different permissions down to individual routes, table columns, and action buttons.
- **Solution:** Used permission hooks (`usePermissions`, `useUserProfile`) to dynamically control route access, sidebar items, and column/action visibility.

#### Rich Productivity & Export Workflows
- **Challenge:** Teams needed document generation, rich-text editing, and data export tools inside the portal.
- **Solution:** Customized and wired up `jodit-react` for rich template editing, `@hello-pangea/dnd` for drag-and-drop workflows, and `xlsx`/`pdf-lib` for instant report exports.

#### Fast Initial Load at Scale
- **Challenge:** Preventing bundle bloat as the app grew to 500+ page/component files.
- **Solution:** Maintained route-level `React.lazy` code splitting and deferred heavy libraries (charts, rich-text editors, PDF tools) to load only when needed.

### Tech Stack

- **Core:** React 19, Vite, React Router v6
- **State & Data:** Redux Toolkit, Axios, Formik, Yup, Zod
- **UI & Styling:** Tailwind CSS, Radix UI, Lucide Icons, Recharts
- **Utilities:** React Virtuoso, `@hello-pangea/dnd`, Jodit, XLSX, `pdf-lib`
- **Testing:** Vitest, React Testing Library
