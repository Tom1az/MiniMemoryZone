# KeyZone Frontend: Implementation Plan

Stack: Next.js (App Router), plain JavaScript, Tailwind CSS (layout/spacing/responsive), Ant Design (Form, Input, Select, Table, Modal, Pagination, message), React Hooks + Context for state. No Redux/Zustand/SWR/TanStack Query.
Figma: https://www.figma.com/design/nhrWWA1J0XkyeSQFpXRetD/MiniMemoryZone (fileKey `nhrWWA1J0XkyeSQFpXRetD`, desktop only, 1888px wide)

| Screen | Route | Figma node |
|---|---|---|
| Homepage | `/` | 2:2 |
| Product Detail | `/products/[id]` | 2:1713 |
| Cart | `/cart` | 2:2807 |
| Payment | `/payment` | 2:3453 |
| Sign in | `/signin` | 2:3667 |
| Sign up | `/signup` | 2:3871 |

You write the code; Claude explains, hints, and reviews.

## Backend facts that shape the frontend (from reading `backend/`)
Express on port 3000 (Next also defaults to 3000: run one on another port). Endpoints:
- `POST /auth/signup` {email, fullName, password} -> `{user, message}`; `POST /auth/signin` {email, password} -> `{message}`. **The JWT comes back in the `Authorization` response header, not the body.**
- `GET /products` -> `{products}`; `GET /products/:productId` -> `{product}`. Product fields: productId, name, description, imageUrl, price, stockQuantity, isActive.
- `GET /cart`, `POST /cart/items` {productId, quantity}, `PATCH /cart/items/:cartItemId` {quantity}, `DELETE /cart/items/:cartItemId`. Cart GET returns raw cartItems (productId + quantity only, no product details).
- `GET /orders`, `POST /orders` {customerName, customerPhone, customerAddress}, `GET /orders/:orderId`.

Gaps to settle before or during Phase 5 (discuss with Claude, fix in backend):
1. No CORS middleware: browser calls from the Next app will be blocked (or proxy through Next `rewrites`).
2. The token is exposed only in a header (needs `Access-Control-Expose-Headers: Authorization`), and cart/order routes have no auth middleware yet; they read `userID` from params that the routes do not define.
3. `product` has no brand, price tier, connection type, layout, color, switch, specs, or gallery. No search, filter, sort, or pagination params. Plan: filter/sort/paginate in the frontend first, then move to the backend or extend the schema.
4. `cartController.updateQuantity` and `orderController.newOrder` contain bugs (e.g. `cartItem.status(...)`, undefined `orderDetails`, `res` sent inside a transaction); the order flow will fail until fixed.
5. Cart items lack product name/price/image: either join in the backend or fetch each product on the frontend.
6. Payment shows province/district/ward and MoMo/COD, but orders only store name, phone, one address string. Decide what to keep.
7. Figma has no Footer, so none is planned. Figma also shows a "So sánh" (compare) button and "Quên mật khẩu?"; both are out of scope unless you want them.
8. Sign up and Payment ask for a phone number (and Payment an email) and Sign in says "email or phone", but the backend signup stores only email/fullName/password and signin takes email only.

## Target folder structure
All code lives in `frontend/src/`. Folders in `( )` are route groups: they share a layout but are not part of the URL.

### 1. Pages and layouts: `src/app/`
```
app/
├── layout.js                  ROOT: AntdRegistry, providers, global CSS
│
├── (public)/                  GROUP 1: full Header
│   ├── layout.js
│   ├── page.js                /                 Homepage
│   ├── products/
│   │   └── [id]/
│   │       └── page.js        /products/:id     Product Detail
│   ├── cart/
│   │   └── page.js            /cart
│   ├── signin/
│   │   └── page.js            /signin
│   └── signup/
│       └── page.js            /signup
│
└── (payment)/                 GROUP 2: minimal header (logo only)
    ├── layout.js
    └── payment/
        └── page.js            /payment
```

### 2. Components: `src/components/`
```
components/
├── layout/
│   ├── Header.js
│   ├── SearchBar.js
│   ├── Breadcrumb.js          Detail, Cart
│   ├── AuthLayout.js          brand panel (left) + form slot (right)
│   └── AuthTabs.js            "Đăng nhập | Đăng ký" tab switch
├── auth/
│   ├── SignInForm.js
│   └── SignUpForm.js
├── product/
│   ├── ProductCard.js
│   ├── ProductGrid.js
│   ├── FilterBar.js           row of 4 dropdowns above the grid
│   ├── SortBar.js             text buttons + "N sản phẩm"
│   ├── Gallery.js             main image + prev/next + 5 thumbnails
│   ├── ProductInfo.js         name, brand, SKU, price, color/switch text
│   └── SpecList.js            icon list under the gallery
├── cart/
│   ├── CartItemRow.js
│   └── CartSummary.js
├── payment/
│   ├── ShippingForm.js
│   ├── ShippingMethod.js
│   ├── PaymentMethod.js
│   └── OrderSummary.js
└── common/
    ├── QuantityInput.js
    ├── PriceText.js
    ├── LoadingState.js
    ├── EmptyState.js
    └── ErrorState.js
```

### 3. Logic and config: everything else in `src/`
```
src/
├── context/
│   ├── AuthContext.js         user, token, login, logout
│   └── CartContext.js         items, add/update/remove, totals
├── hooks/
│   ├── useFetch.js
│   ├── useProducts.js
│   ├── useProduct.js
│   └── useCart.js
├── lib/
│   ├── api.js                 fetch client
│   ├── format.js              price formatting (VND)
│   └── storage.js             token storage
├── theme/
│   └── antdTheme.js           tokens from Figma
└── data/
    └── products.js            fake products (Phase 3 only)
```

## How to read the phases
No placeholder files exist: `src/app/` holds only the create-next-app `layout.js`, `globals.css`, `favicon.ico`. You create every file yourself, at the step that needs it. Each step lists **Creates** (new files) and **Edits** (existing files). Paths are relative to `frontend/`. The structure above is the target, not something to pre-build.

## Phase 0: Setup (1 session)
1. Create the Next.js app in `frontend/` (JavaScript, App Router, Tailwind, ESLint, no TypeScript). Done already.
   - Creates: `package.json`, `next.config.mjs`, `jsconfig.json`, `eslint.config.mjs`, `src/app/layout.js`, `src/app/globals.css`
2. Install `antd` and `@ant-design/nextjs-registry`; wrap the root layout with the registry. Done already.
   - Edits: `src/app/layout.js`
3. Env and port: `NEXT_PUBLIC_API_URL=http://localhost:3000`; run Next on port 3001 (`next dev -p 3001`).
   - Creates: `.env.local`
   - Edits: `package.json` (dev script)
4. Fetch wrapper with base URL, JSON, error throw. Token handling comes in Phase 5.
   - Creates: `src/lib/api.js`
5. Smoke test: one throwaway page with an antd `Button` and a Tailwind class, and a console `fetch` to the backend.
   - Edits: `src/app/page.js` (create-next-app home; delete the throwaway content in Phase 2/3)

Done when: an antd Button and a Tailwind class both render with no style flash; backend `GET /` answers from the browser console fetch (expect a CORS error: note it).

## Phase 1: Read Figma, theme, shared building blocks
1. You list tokens from the Figma frames (primary blue, yellow search button, red-orange checkout button, fonts, sizes, radius, shadow) and states (hover, disabled, loading, empty, error). Claude reviews.
   - Creates: nothing (notes only; optional `docs/TOKENS.md`)
2. antd theme + `ConfigProvider`; Tailwind gets the same colors (`@theme` in `globals.css`) so there is one source of truth.
   - Creates: `src/theme/antdTheme.js`
   - Edits: `src/app/layout.js` (ConfigProvider), `src/app/globals.css` (`@theme` colors/fonts)
3. VND price formatting `formatPrice(n)`.
   - Creates: `src/lib/format.js`
4. Common components, one per sub-step, each shown on a scratch page with all its states.
   - Creates: `src/components/common/PriceText.js`, `QuantityInput.js`, `LoadingState.js`, `EmptyState.js`, `ErrorState.js`
   - Creates (temporary): `src/app/scratch/page.js` (delete at end of phase)

Done when: no color is hard-coded outside the theme; each common component is shown on the scratch page with all its states.

## Phase 2: Layouts
1. Static `Header`: logo, `SearchBar`, Cart link, Sign in link. Used by the public layout.
   - Creates: `src/components/layout/Header.js`, `src/components/layout/SearchBar.js`, `src/app/(public)/layout.js`
2. Minimal header (logo only) for the payment group.
   - Creates: `src/app/(payment)/layout.js` (the logo-only header can live inline in it, or in `src/components/layout/MinimalHeader.js`)
3. Auth layout: two columns (brand panel left, tabbed form right), reused by Sign in and Sign up. Both keep the full Header.
   - Creates: `src/components/layout/AuthLayout.js`, `src/components/layout/AuthTabs.js`
4. Responsive: stack on mobile, collapse search under 768px.
   - Edits: `Header.js`, `SearchBar.js`, `AuthLayout.js`
5. Decide with Claude which pages truly need a "Protected Layout". Do not build it yet; Payment may allow guests.
   - Creates: nothing

Done when: the layouts match Figma at 1888px, then tablet and phone widths look intentional.

## Phase 3: Screens on fake data (one screen at a time)
Start by creating the fake data, ~12 products matching the backend fields (plus fake brand/layout/etc. only in the frontend).
   - Creates: `src/data/products.js`

3.1 **Sign in / Sign up**: antd `Form` with rules (email format, password length, confirm password match, fullName required; sign-in also has remember-me and forgot-password link, sign-up has a terms checkbox). Submit only logs the values.
   - Creates: `src/components/auth/SignInForm.js`, `src/components/auth/SignUpForm.js`, `src/app/(public)/signin/page.js`, `src/app/(public)/signup/page.js`

3.2 **Homepage**: `ProductCard` -> `ProductGrid` -> `FilterBar` (brand, price, connection, layout: a row of dropdown buttons above the grid, not a sidebar) -> `SortBar` (A-Z, Z-A, price asc/desc, newest, result count) -> antd `Pagination` (bottom right). Keep `filters`, `sort`, `page` in `useState`; derive the visible list with `filter`/`sort`/`slice`. Handle the empty-result state.
   - Creates, in this order: `src/components/product/ProductCard.js`, `ProductGrid.js`, `FilterBar.js`, `SortBar.js`, then `src/app/(public)/page.js`
   - Edits: `src/app/page.js` is removed (the group's `page.js` serves `/`)

3.3 **Product Detail**: `Gallery` (main image + thumbnails), `Breadcrumb`, `ProductInfo` (name, brand, SKU, price; color and switch are plain text in Figma, no picker), `QuantityInput` (max = stock), MUA NGAY / THEM VAO GIO buttons (log only), `SpecList`. Read the id from the route params; show a not-found state for a bad id.
   - Creates, in this order: `src/components/product/Gallery.js`, `src/components/layout/Breadcrumb.js`, `src/components/product/ProductInfo.js`, `src/components/product/SpecList.js`, then `src/app/(public)/products/[id]/page.js`

3.4 **Cart**: `CartItemRow` (image, name, price, quantity, delete), note textarea, `CartSummary` (subtotal/total, Thanh toan button). Initial items in `useState`; totals computed, not stored.
   - Creates: `src/components/cart/CartItemRow.js`, `src/components/cart/CartSummary.js`, `src/app/(public)/cart/page.js`

3.5 **Payment**: `ShippingForm` (name, phone, address, dependent province -> district -> ward selects using a small fake dataset), `ShippingMethod`, `PaymentMethod` (MoMo/COD), `OrderSummary`, ĐẶT HÀNG button.
   - Creates: `src/data/locations.js` (fake province/district/ward), `src/components/payment/ShippingForm.js`, `ShippingMethod.js`, `PaymentMethod.js`, `OrderSummary.js`, `src/app/(payment)/payment/page.js`

Done when: every screen is fully interactive on fake data, with loading/empty/error variants for lists.

## Phase 4: State with Context
1. `CartContext`: items, `addItem`, `updateQuantity`, `removeItem`, `clear`, derived `totalQuantity`/`totalPrice`. Persist to `localStorage` while the backend is not wired (decide with Claude: guest cart vs. server cart).
   - Creates: `src/context/CartContext.js`, `src/hooks/useCart.js`, `src/lib/storage.js`
   - Edits: `src/app/layout.js` (provider), `src/app/(public)/cart/page.js`, `CartItemRow.js`, `CartSummary.js`
2. `AuthContext`: user, token, `login`, `logout`; read the stored token on app start without hydration mismatch.
   - Creates: `src/context/AuthContext.js`
   - Edits: `src/lib/storage.js` (token get/set/clear), `src/app/layout.js` (provider)
3. Hook up Header (cart count badge, user name / logout when signed in) and the "add to cart" buttons.
   - Edits: `Header.js`, `ProductCard.js`, `ProductInfo.js`, `SignInForm.js`, `SignUpForm.js`

Done when: adding from Homepage/Detail updates the Header badge and Cart page, and survives refresh.

## Phase 5: Real API
Do in this order, fixing the matching backend gap first (see list above):
1. CORS + exposed Authorization header (or a Next rewrite proxy).
   - Edits: `backend/app.js` (or `frontend/next.config.mjs` for a rewrite)
2. Data hooks (loading/error/data, abort on unmount); replace fake data on Homepage and Detail. Filter/sort/paginate stays client-side for now.
   - Creates: `src/hooks/useFetch.js`, `src/hooks/useProducts.js`, `src/hooks/useProduct.js`
   - Edits: `src/app/(public)/page.js`, `src/app/(public)/products/[id]/page.js`; `src/data/products.js` deleted at the end
3. Sign up / Sign in against the backend: read the token from the response header, store it, redirect to Homepage, show antd `message` on errors (400 incorrect password, 404 not found, 401 existed).
   - Edits: `src/lib/api.js` (return headers), `SignInForm.js`, `SignUpForm.js`, `AuthContext.js`
4. Cart against the backend: map cartItems to products, add/update/remove with optimistic UI or refetch.
   - Edits: `CartContext.js`, `useCart.js`, `src/lib/api.js`
5. Payment -> `POST /orders`, then clear the cart and show a success state; list order history if the design has it.
   - Edits: `ShippingForm.js`, `src/app/(payment)/payment/page.js`
   - Creates (only if you add them): `src/app/(payment)/payment/success/page.js`, `src/app/(public)/orders/page.js`
6. Attach `Authorization` to requests in `src/lib/api.js`; on 401, log out and go to `/signin`.
   - Edits: `src/lib/api.js`, `AuthContext.js`

Done when: sign up, sign in, browse, add to cart, and place an order work end-to-end.

## Phase 6: Hardening
1. Protect Cart/Payment as agreed; redirect with a return URL.
   - Creates: `src/components/auth/RequireAuth.js` (or `src/proxy.js` if you prefer a Next proxy/middleware)
   - Edits: `src/app/(public)/cart/page.js`, `src/app/(payment)/payment/page.js`
2. Form validation parity with backend Zod/Joi rules; show server field errors.
   - Edits: `SignInForm.js`, `SignUpForm.js`, `ShippingForm.js`
3. Loading skeletons, error retry, 404 pages, `alt` text, labels, keyboard focus.
   - Creates: `src/app/not-found.js`, `src/app/error.js`, `src/app/(public)/loading.js`
   - Edits: `LoadingState.js`, `ErrorState.js`
4. Image optimization (`next/image`) and metadata titles per page.
   - Edits: `ProductCard.js`, `Gallery.js`, `CartItemRow.js`; `metadata` exports in each `page.js`; `next.config.mjs` (image domains)
5. `npm run lint`, `npm run build`, manual pass on mobile widths; optional deploy.
   - Creates: nothing

Done when: build passes and a new user can finish a purchase without help.

## Session loop
Explain one concept -> you do one small task -> "review <file>" -> 1-2 check questions. Hints escalate: question, concept, approach in words; full answer only on request.
