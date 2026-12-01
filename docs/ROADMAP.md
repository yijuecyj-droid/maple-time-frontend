# ROADMAP.md — Maple Time Frontend (TDD)

Work **top to bottom, one phase per run**. Each phase: goal → build → acceptance
tests. Tick when green. Tests use Vitest + Testing Library with `FakeApiClient` —
no real network in tests.

Legend: `[ ]` not done · `[x]` done

---

## [x] Phase 0 — Skeleton  ✅ (shipped working in this starter)

Vite + React + TS strict + Vitest harness, theme tokens, `ApiClient` interface,
`FakeApiClient`, render smoke test. `npm test` and `npm run typecheck` are green
out of the box. Start at Phase 1.

---

## [x] Phase 1 — API client (the contract layer)

**Goal:** a typed `HttpApiClient` implementing `ApiClient` against `docs/API.md`.

**Build:**
- `src/shared/api.ts` already defines the `ApiClient` interface + types.
  Implement `HttpApiClient` (constructor takes `baseUrl`, uses `fetch`).
- Map non-2xx to thrown `ApiError { status, message }`.

**Acceptance tests (`test/shared/http-client.test.ts`):**
- inject a stubbed global `fetch`; assert `createUser` POSTs to `/users` with
  the right JSON body and returns the parsed user.
- `getLevel` GETs `/users/:id/level`.
- a 400 response throws `ApiError` with `status === 400` and the server message.
- (Do NOT hit a real server in tests.)

---

## [x] Phase 2 — App shell + mode switch

**Goal:** the one-app-two-modes shell: 卖 (我的村庄) ⇄ 买 (逛逛).

**Build:**
- `src/app/App.tsx` — header with brand "MapleTime", a mode toggle, and a
  content area that swaps between `<VillagePlaceholder/>` and `<TownPlaceholder/>`.
- Mode state in a `ModeContext` (hook `useMode()`), default `buy`.
- Style with theme tokens; toggle clearly shows the active mode.

**Acceptance tests (`test/app/app.test.tsx`):**
- renders brand text and the toggle.
- default mode shows 逛逛 (Town) content.
- clicking 卖 switches to Village content; clicking 买 switches back.

---

## [x] Phase 3 — Seller flow: create profile + publish a listing

**Goal:** a seller can enter a name, get created via the API, and publish a listing.

**Build:**
- `src/sellers/SellerOnboarding.tsx` — name input → "开村" button → calls
  `api.createUser` → stores seller in context/state.
- `src/sellers/ListingForm.tsx` — title, category select, price → `api.createListing`.
- `src/sellers/MyListings.tsx` — lists via `api.listSellerListings`.
- Village mode composes these: no seller yet → onboarding; else form + list.

**Acceptance tests (`test/sellers/seller-flow.test.tsx`,用 FakeApiClient):**
- submitting a name calls `createUser` and shows the village view with the name.
- publishing a listing calls `createListing` with the entered fields and the
  new listing appears in "我的摊位".
- price ≤ 0 shows an inline error and does NOT call the API.

---

## [x] Phase 4 — Buyer flow: browse + order + complete + rate

**Goal:** a buyer can see listings, place an order, mark complete, and rate.

**Build:**
- `src/market/Browse.tsx` — shows listings (FakeApiClient seeds a few; for the
  real client, reuse `GET /sellers/:id/listings` of known sellers or a demo list).
- `src/market/OrderFlow.tsx` — "预约" → `api.placeOrder` → order card with
  status; "完成" → `api.completeOrder`; then a 1–5 star rate → `api.rateOrder`.

**Acceptance tests (`test/market/order-flow.test.tsx`):**
- clicking 预约 calls `placeOrder` with the listing id and shows status 已下单.
- clicking 完成 calls `completeOrder` and shows 已完成 + rating stars.
- choosing 5 stars calls `rateOrder(orderId, 5)` and shows a thank-you state.

---

## [x] Phase 5 — Level page (the payoff)

**Goal:** show the seller's level, EXP, and progress — the loop made visible.

**Build:**
- `src/level/LevelPage.tsx` — fetches `api.getLevel(sellerId)`; shows level
  name (新手/成长/…), segment, total EXP, and a progress bar toward next level.
- A refresh button re-fetches (EXP settles later on the backend; explain with a
  friendly note: "完成订单后,经验会在结算后到账").
- Link/entry from Village mode.

**Acceptance tests (`test/level/level-page.test.tsx`):**
- renders name, segment, totalExp from FakeApiClient data.
- progress bar width reflects totalExp / (totalExp + toNextLevel).
- refresh calls `getLevel` again and re-renders updated numbers.

---

## [x] Phase 6 — Real backend integration (manual + smoke)

**Goal:** the app runs against the real backend end-to-end.

**Build:**
- Wire `HttpApiClient` with `VITE_API_BASE` in `src/main.tsx`.
- `docs/RUNBOOK.md`: how to start backend + frontend together and click through:
  create seller → publish → switch to buy → order → complete → rate → level page.
- Optional: one integration test that runs only when `VITE_API_BASE` is set.

**Acceptance:** the full click-through works against the running backend
(human-verified), and all existing unit tests remain green.

---

## Notes for the agent

- `FakeApiClient` lives in `src/shared/fake-api.ts` — extend it as phases need,
  keeping it in-memory and deterministic.
- Keep Chinese microcopy warm and simple (参考 AGENTS.md 的 design language).
- After each phase: green, tick, summarise, STOP.
