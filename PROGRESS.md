# Palace Vows — Project Progress

## Server
- [x] Models (`City`, `ContactMessage`, `Enquiry`, `Settings`, `User`, `Vendor`, `VendorApplication`, `Venue`, `Wishlist`) — **DONE**
- [x] Auth (`/api/auth`: register, login, admin login, me, profile, password) — **DONE**
- [x] All REST APIs (auth, venues, vendors, applications, enquiries, contact, wishlist, cities, settings, users, upload, admin) — **DONE**
- [x] Cloudinary upload (`/api/upload` & upload middleware on venues/vendors/applications) — **DONE**
- [x] Seed script (`server/src/seed/seed.js`) — **DONE**
- [x] Error handling (`notFound`, `errorHandler`, `validate`, `asyncHandler`) — **DONE**
- [x] Health check (`GET /health`) — **DONE**

## Auth Gate & Session
- [x] Auth gate (login/signup first via `GuestOnly`, all app routes wrapped in `ProtectedRoute`) — **DONE**
- [x] Session persistence (`AuthContext` + `GET /api/auth/me`) — **DONE**

## Shared UI & Context
- [x] Navbar (`client/src/components/Navbar.jsx`) — **DONE**
- [x] Footer (`client/src/components/Footer.jsx`) — **DONE**
- [x] Wishlist context (`client/src/context/WishlistContext.jsx` + `/api/wishlist`) — **DONE**

## User Pages
- [x] Home (`/`) — **DONE**
- [x] Venues (`/venues`, `/venues/hotel`, `/venues/fort-heritage-resort`: filters, sort, pagination) — **DONE**
- [x] Venue detail + enquiry (`/venues/:slug` + `EnquiryForm` + `POST /api/enquiries`) — **DONE**
- [x] Compare (`/compare` + `CompareContext`) — **DONE**
- [x] Vendors (`/vendors/photographer`, `/vendors/wedding-favor`, `/vendors/:slug`) — **DONE**
- [x] Join network (`/join-network` + `POST /api/applications`) — **DONE**
- [x] Contact (`/contact` + `POST /api/contact`) — **DONE**
- [x] Wishlist (`/wishlist`) — **DONE**
- [x] Account (`/account`) — **DONE**
- [x] About / Privacy / Terms / 404 (`/about`, `/privacy`, `/terms`, `*`) — **DONE**

## Admin (`/admin`, admin-only)
- [x] Admin login (`/admin/login` + `POST /api/auth/admin/login` + `ProtectedRoute admin`) — **DONE**
- [x] Dashboard (`/admin` + `Dashboard.jsx` + `GET /api/admin/dashboard`) — **DONE**
- [x] Venues CRUD + image upload (`/admin/venues` + `VenuesAdmin.jsx` + `/api/venues/admin*`) — **DONE**
- [ ] Vendors CRUD (`/admin/vendors` + `/api/vendors/admin*` wired; `client/src/admin/pages/VendorsAdmin.jsx` missing) — **PARTIAL**
- [ ] Applications approve/reject (`/admin/applications` + `/api/applications/admin*` wired; `client/src/admin/pages/ApplicationsAdmin.jsx` missing) — **PARTIAL**
- [ ] Enquiries (`/admin/enquiries` + `/api/enquiries/admin*` wired; `client/src/admin/pages/EnquiriesAdmin.jsx` missing) — **PARTIAL**
- [ ] Contact messages (`/admin/messages` + `/api/contact/admin*` wired; `client/src/admin/pages/MessagesAdmin.jsx` missing) — **PARTIAL**
- [ ] Users (`/admin/users` + `/api/users/admin*` wired; `client/src/admin/pages/UsersAdmin.jsx` missing) — **PARTIAL**
- [ ] Cities (`/admin/cities` + `/api/cities/admin*` wired; `client/src/admin/pages/CitiesAdmin.jsx` missing) — **PARTIAL**
- [ ] Settings (`/admin/settings` + `/api/settings/admin` wired; `client/src/admin/pages/SettingsAdmin.jsx` missing) — **PARTIAL**
