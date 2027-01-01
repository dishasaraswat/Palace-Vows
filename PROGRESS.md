# Palace Vows — Project Progress

## Server
- [x] Models (`BlogPost`, `City`, `ContactMessage`, `Enquiry`, `Page`, `Settings`, `User`, `Vendor`, `VendorApplication`, `Venue`, `Wishlist`) — **DONE**
- [x] Auth (`/api/auth`: register, login, admin login, me, profile, password) — **DONE**
- [x] All REST APIs (auth, venues, vendors, applications, enquiries, contact, wishlist, cities, settings, users, upload, admin, pages, blog) — **DONE**
- [x] Cloudinary upload (`/api/upload` & upload middleware on venues/vendors/applications) — **DONE**
- [x] Seed script (`server/src/seed/seed.js`) — **DONE** (includes idempotent demo users, enquiries, messages, and applications)
- [x] Bulk venue import script (`server/src/scripts/importVenues.js`, `npm run import:venues`) — **DONE** (dry-run verified: 85 venues, 441 images)
- [x] Error handling (`notFound`, `errorHandler`, `validate`, `asyncHandler`) — **DONE**
- [x] Health check (`GET /health`, `GET /api/health`) — **DONE**
- [x] Single-port production & tunnel support (`VITE_API_URL=/api`, Vite `/api`+`/uploads` proxy, `trust proxy`, `*.lhr.life`/`*.trycloudflare.com`/`*.ngrok-free.app`/`*.ngrok.app`/`*.loca.lt` + dynamic same-origin CORS on `/api`, permissive CORS on `client/dist` & `/uploads` static files) — **DONE**

## Auth Gate & Session
- [x] Public site open without customer login (auth gate removed from public routes & public APIs; `/admin/login` + `<ProtectedRoute admin>` preserved for Admin) — **DONE**
- [x] Customer profile (`CustomerContext` + `pv_customer_profile` localStorage, navbar initials chip with edit modal) — **DONE**

## Shared UI & Context
- [x] Navbar (`client/src/components/Navbar.jsx`, scroll state, deep wine + `#C9A24B`→`#E2C275` gold gradient theme & hover/active gold underlines, `Wedding Venue` + `Vendor` icon/description menus, `Start my Wedding Journey` gold CTA & `My Profile` chip) — **DONE**
- [x] Footer (`client/src/components/Footer.jsx`, gold `Start my Wedding Journey` CTA band, 5-column layout, social icons row, no postal address) — **DONE**
- [x] Wedding Journey modal (`client/src/components/WeddingJourneyModal.jsx`, saves `Enquiry` with `source: 'wedding-journey'` & localStorage customer profile) — **DONE**
- [x] Floating WhatsApp button, floating Compare Shortlist bar & mobile sticky bottom bar (`client/src/components/FloatingActions.jsx`) — **DONE**
- [x] Scroll reveal & skeleton loaders (`client/src/components/Reveal.jsx`, `client/src/components/SkeletonCard.jsx`) — **DONE**
- [x] Google Form embed (`client/src/components/GoogleFormEmbed.jsx` + `Settings.googleFormUrl`/`googleFormTitle`) — **DONE**
- [x] Wishlist & Compare contexts (`WishlistContext.jsx` + `CompareContext.jsx`, localStorage-backed with `try/catch`, no login required) — **DONE**

## User Pages
- [x] Home (`/`, full-screen hero fade slider, `Start my Wedding Journey` CTA, floating search bar, DB stats strip, Budget Guide tiers, Budget Calculator teaser, How It Works, Why Choose Us, Featured Venues carousel, city cards, Featured Vendors, Testimonials slider, FAQ accordion, Consultation CTA form) — **DONE**
- [x] Find My Palace (`/find-my-palace`, 4-step quick finder returning top 3 matching venues from DB with `Get Quote` buttons) — **DONE**
- [x] Get Free Quote (`/get-quote`, single quote form switched by `Settings.quoteFormMode`: built-in Enquiries form or `<GoogleFormEmbed />` with automatic fallback + benefits, prefilled from venues/calculator/profile) — **DONE**
- [x] Budget Calculator (`/plan/budget-calculator`, interactive Wedding Budget Calculator with 4 tiers, sliders, city/venue multipliers, sorted itemised breakdown, localStorage persistence, print styles, and quote prefill) — **DONE**
- [x] Venues (`/venues`, `/venues/hotel`, `/venues/royal-heritage` with `/venues/fort-heritage-resort` redirect: filters, sort, pagination) — **DONE**
- [x] Venue detail + enquiry (`/venues/:slug` + `EnquiryForm` + `POST /api/enquiries` + Compare & Wishlist toggles) — **DONE**
- [x] Compare (`/compare` + `CompareContext`, `/venues?ids=...` loading, side-by-side comparison table, 0/1/deleted-venue handling) — **DONE**
- [x] Vendors (`/vendors`, `/vendors/photographer`, `/vendors/wedding-favor`, `/vendors/:slug` with category tabs) — **DONE**
- [x] Join network (`/join-network` + `POST /api/applications`, works without login) — **DONE**
- [x] Contact (`/contact` + `POST /api/contact`) — **DONE**
- [x] Wishlist (`/wishlist`, localStorage-backed via `/venues?ids=...` & `/vendors?ids=...`) — **DONE**
- [x] About Us / Privacy / Terms / 404 (`/about-us`, `/about`, `/privacy`, `/terms`, `*`) — **DONE**

## Admin (`/admin`, admin-only)
- [x] Admin login (`/admin/login` + `POST /api/auth/admin/login` + `ProtectedRoute admin`) — **DONE**
- [x] Dashboard (`/admin` + `Dashboard.jsx` + `GET /api/admin/dashboard`) — **DONE**
- [x] Venues CRUD + image upload (`/admin/venues` + `VenuesAdmin.jsx` + `/api/venues/admin*`) — **DONE**
- [x] Vendors CRUD (`/admin/vendors` + `VendorsAdmin.jsx` + `/api/vendors/admin*`) — **DONE**
- [x] Applications approve/reject (`/admin/applications` + `ApplicationsAdmin.jsx` + `/api/applications/admin*`) — **DONE**
- [x] Enquiries (`/admin/enquiries` + `EnquiriesAdmin.jsx` + `/api/enquiries/admin*`) — **DONE**
- [x] Contact messages (`/admin/messages` + `MessagesAdmin.jsx` + `/api/contact/admin*`) — **DONE**
- [x] Users (`/admin/users` + `UsersAdmin.jsx` + `/api/users/admin*`) — **DONE**
- [x] Cities (`/admin/cities` + `CitiesAdmin.jsx` + `/api/cities/admin*`) — **DONE**
- [x] Static Pages (`/admin/pages` + `StaticPagesAdmin.jsx` + `/api/pages/admin*`) — **DONE**
- [x] Settings (`/admin/settings` + `SettingsAdmin.jsx` + `/api/settings/admin`, incl. `quoteFormMode`, Google Form URL/title, happy couples, Budget Guide tiers, `budgetCalculatorRates` & `heroSlides`) — **DONE**

## Tested
- **Admin Auth & Routes** (`/api/auth/admin/login` + all `/admin` APIs) — **PASS**
- **Dashboard** (`/api/admin/dashboard`) — **PASS**
- **Venues CRUD, toggles & image upload/delete** (`/api/venues/admin*`) — **PASS**
- **Vendors CRUD, toggles & image upload/delete** (`/api/vendors/admin*`) — **PASS**
- **Applications list, approve (creates vendor) & reject** (`/api/applications/admin*`) — **PASS**
- **Enquiries list, kind/status filter, status change & delete** (`/api/enquiries/admin*`) — **PASS**
- **Contact messages list, mark read & delete** (`/api/contact/admin*`) — **PASS**
- **Users list, block/unblock & blocked login rejection** (`/api/users/admin*`, `/api/auth/login`) — **PASS**
- **Cities create, edit, active toggle & delete** (`/api/cities/admin*`) — **PASS**
- **Settings update & public API verification** (`/api/settings/admin`, `/api/settings`) — **PASS**
- **Seed image URLs (26/26 verified HTTP 200) & client build** (`npm run seed`, `npm run build`) — **PASS**
- **Static Pages, Blog, About Us & Google Form Settings** (`npm run build`, `npm run seed`, `/about-us`, `/blog`, `/blog/:slug`, `/api/pages/about-us`, `/api/blog`, `/api/blog/:slug`, `/api/pages/admin`, `/api/blog/admin`, `/api/settings`, `PUT /api/settings/admin`) — **PASS**
- **Palace Vows UI Redesign, Get Quote, Consultation Enquiries & Mobile View** (`npm run build`, `/`, `/get-quote`, `/venues/:slug`, `/api/settings/stats`, `/api/settings` budgetTiers, `POST /api/enquiries` kind=`consultation`, desktop `1280x720` & mobile `375x812` browser verification) — **PASS**
- **Quote Form Mode Switch** (`npm run build`, `quoteFormMode` `builtin` vs `google` + empty-URL fallback on `/get-quote`, `/admin/settings`, `/contact`, `/join-network`, Footer) — **PASS**
- **Navbar Dropdowns, Royal Heritage Rename, Plan Placeholder & Blog Removal** (`npm run build`, broad hover/tap dropdowns, `/plan/budget-calculator`, `/venues/royal-heritage` + `/venues/fort-heritage-resort` redirect, Blog removed from UI/routes/admin) — **PASS**
- **Interactive Wedding Budget Calculator & Admin Rates** (`npm run build`, unit combinations & bad-input fallbacks, `/api/settings` & `PUT /api/settings/admin` validation, `/plan/budget-calculator`, `/get-quote` prefill, desktop & mobile `375x812` browser verification) — **PASS**
- **Home Hero Fade Slider & Rajasthan-Only Palace Images** (`npm run build`, `npm run seed`, `/api/settings/hero-slides` auto/manual priority, `w_1920,q_auto,f_auto` Cloudinary URLs HTTP 200, preload/lazy-load, desktop & mobile `375x812` hero checks) — **PASS**
- **Single-Port Production & Public Tunnel Readiness** (`npm run build`, `NODE_ENV=production npm start` on `http://localhost:5000`: `/`, `/assets/*.js`, `/assets/*.css`, `/api/health`, `/health` with `Origin: https://test.app.lhr.life` & `Host: test.app.lhr.life`, plus `*.trycloudflare.com`, `*.loca.lt`, `*.ngrok-free.app`, `*.ngrok.app`, dynamic `X-Forwarded-Host` same-origin, and cross-origin API blocking) — **PASS**
- **No-Login Public Site, Wedding Journey, Customer Profile, Find My Palace, Compare Fix & Mobile Navbar** (`npm run build`, public APIs without token, `POST /enquiries` `source=wedding-journey` in admin Enquiries, localStorage `Wishlist` & `Compare` table with `/venues?ids=...`, `/find-my-palace` 4-step top-3 matches, `/admin/login`, desktop `1280x800` & mobile `375x812` browser verification) — **PASS**
- **Gold Theme Refresh, Price/Type Removal, Rating Filter Removal, Multi-Column Footer, Send+Spinner Forms, About Us & Contact Socials** (`npm run build`, CSS vars + `.btn-gold`, `VenueCard` & `VenueDetail` `Request Price` without prices/type badge, `Venues` without rating filter, `Footer` gold band & social icons without address, `AboutUs` contact form `201 Created`, `Contact` social icons without address, `Send`+spinner on all forms, desktop `1280x800` & mobile `375x812`) — **PASS**
- **Budget Calculator Export, Best-Effort Code Protection & Final Pass** (`npm run build` with `sourcemap: false`, Terser minify/mangle/`drop_console`/`drop_debugger`/`comments: false`, `0` `.map`/comment leaks, `app.disable('x-powered-by')` + no stack traces in prod JSON errors, public-only right-click/devtools shortcut guard bypassing inputs & `/admin`, `BudgetCalculator` A4 PDF `267,075 B` & high-res JPEG `405,955 B` downloads, `NODE_ENV=production` final pass across Home, Venue Detail, Filters, Compare, Find My Palace, Journey/Quote/About/Contact forms, Footer, `/admin/login`, `/admin/enquiries`, `/admin/messages`, mobile `390x844`) — **PASS**
- **Light Navbar, Calculator Share & City/Plate Cleanup, Equal Cost Cards, Reviews Links & Venues-Only Wishlist** (`npm run build`, light `#FFF8F1` + `#5A1428` + `#C9A24B` navbar across over-hero/scrolled/dropdowns/mobile `375x812`, `Share2` link copy + URL query restore, neutral multiplier `1` & city/base-plate removal incl. PDF `251.6 kB` & JPEG `384.6 kB` exports, zero floating/bottom calculator Journey buttons, equal Home cost cards, Navbar/VenueDetail `Star` `#reviews` links, venues-only Wishlist & `pv_wishlist_vendors` cleanup) — **PASS**
- **Social Media Links, Strict Form Validation + Profile Email, Navbar Cleanup, Quiet Wishlist & Multi-Photo Galleries** (`npm run build`, `npm run seed` with `https://instagram.com/palacevows` + `https://wa.me/...` defaults, `<SocialLinks />` `rel="noopener noreferrer"` across Footer/Contact/AboutUs + SettingsAdmin URL checks, client + server 400 validation for Name/10-digit Phone/Email across Journey/Quote/Contact/About/Enquiry/JoinNetwork/Home Consultation, `name + email` in profile chip/modal + prefill, Reviews link removed from Navbar, Wishlist badge/toasts removed, `VenueCard` slider + `VenueDetail` gallery/lightbox `f_auto,q_auto,w_*` + `VenuesAdmin` `Set Cover`/reorder/25-image upload, verified desktop `1280x800` & mobile `375x812`) — **PASS**
- **Compare (4-Venue) & Redesigned Find My Palace ("Three Venues in Sixty Seconds")** (`npm run build`, `MAX_COMPARE = 4` + `"You can compare up to 4 venues"` toast + `4/4` floating bar, `/compare` 4 slot cards, Add Venues filter sidebar/drawer + compact cards + Load More, sticky-column horizontal table + Check/Cross amenities + `"Show only differences"` + Shortlist tab, `GET /api/venues/match` 6-step wizard scoring city/capacity/budget/style/amenities/month + shareable URL restore + no-match closest fallback + prefilled team quote/journey links + Home hero search link, verified desktop `1280x800` & mobile `375x812`) — **PASS**
