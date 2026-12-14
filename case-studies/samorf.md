- **Period:** 2026
- **Type:** Freelance Project
- **My Role:** Full-Stack Developer
- **Live:** [samorf.vercel.app](https://samorf.vercel.app)
---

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


### 6. Resume & Portfolio Bullet Points

- **Architected and shipped a 3-tier full-stack e-commerce platform** for a boutique fashion brand using Next.js 16 (App Router + ISR), Express/TypeScript, Prisma, and PostgreSQL—spanning a customer storefront, a role-protected admin dashboard, and a rate-limited REST API.
- **Engineered a 60fps interactive "Studio Rack" 3D garment rail and 3.6× fabric magnifier lens** using a `requestAnimationFrame` spring-damper physics loop with direct DOM ref mutations, CSS 3D perspective transforms, `touch-pan-y` mobile swipe carousels, and SSR-safe responsive rendering.
- **Prevented overselling on limited-edition drops and promo codes** by implementing PostgreSQL transactions (`prisma.$transaction`) with atomic conditional size-stock decrements (`stock >= qty`), `SELECT ... FOR UPDATE` coupon row locking, optimistic order status transitions, and automated stock restoration on cancellations/returns.
- **Built an end-to-end Bangladesh-tailored COD operations suite** featuring dual cookie/Bearer cross-domain JWT auth, serverless-safe Multer-to-Cloudinary image streaming, 64-district checkout validation, multi-channel manual order entry, and client-side A4 PDF invoice generation (`html2canvas-pro` + `jspdf`).
