# 🎨 FindMate Frontend — React 19 Architecture & Component Guide

[![Live App](https://img.shields.io/badge/Live_App-findmate--psi.vercel.app-2ea44f?style=flat-square&logo=vercel&logoColor=white)](https://findmate-psi.vercel.app/)
[![React 19](https://img.shields.io/badge/Frontend-React_19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite 6](https://img.shields.io/badge/Bundler-Vite_6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Styles-Tailwind_CSS_3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![React Router](https://img.shields.io/badge/Routing-React_Router_v6-CA4245?style=flat-square&logo=reactrouter&logoColor=white)](https://reactrouter.com/)
[![Tests Passing](https://img.shields.io/badge/Tests-77%2F77_Passed-brightgreen?style=flat-square)](../tests/README.md)

> **🚀 Live Production App**: [**https://findmate-psi.vercel.app/**](https://findmate-psi.vercel.app/)  
> Connected to live Render Go REST API (`https://findmate-dctf.onrender.com/api`) and Neon PostgreSQL.

This directory houses the single-page web client for **FindMate**, built with **React 19**, **Vite 6**, and **Tailwind CSS 3**. The frontend follows a clean **Layer-Based (Option A)** architecture with a slim lazy-loaded `App.jsx` shell, domain-scoped custom hooks, modular REST API clients, and the **Admit-One Pass** visual design system integrated directly with the [Go DDD REST Backend](../FindMate_Backend/README.md).

---

## ⚡ Quick Start

```bash
# Navigate to frontend directory
cd FindMate_Frontend

# Install dependencies
npm install

# Start development server (HMR enabled)
npm run dev

# Build for production (with per-route code splitting)
npm run build

# Preview production build
npm run preview
```

> **Development URL**: `http://localhost:5173`  
> The client includes graceful `localStorage` offline fallbacks in `src/api/` alongside seed definitions in `src/data/`, so routes remain interactive even when running without a local backend.

---

## 🧭 Routes & Page Catalog

All route pages are lazy-loaded via `React.lazy` + `<Suspense>` inside [`src/App.jsx`](./src/App.jsx) for fast initial load times and automatic bundle code splitting.

| Route | Component | Access | Key Capabilities |
| :--- | :--- | :---: | :--- |
| `/` | `LandingPage.jsx` / `DiscoverPage.jsx` | Public / Auth | Unauthenticated Admit-One Pass hero & interactive admission-ticket demo, or live discovery feed when signed in. |
| `/feed` | `DiscoverPage.jsx` | Public / Auth | Live lobby discovery, keyword search, category filters (`Assignment`, `Lab Report`, `Study`, `Coding`, `Gaming`, `Sports`, `Fitness`), hashtag pills, match score ranking, and pinned featured lobbies. |
| `/lobby/:id` | `LobbyDetailPage.jsx` | Public / Auth | Deep-linkable expanded lobby view, host pass card, approved member roster with host kick controls, pending applicant banner, and squad chat trigger. |
| `/activities` | `MyLobbiesPage.jsx` | Authenticated | Three-tab workspace (`Created Lobbies`, `Joined Teams`, `Pending Requests`): review pending applicants, edit lobbies, cancel requests, open squad chats, and complete sessions. |
| `/messages` | `MessagesPage.jsx` | Authenticated | Bilateral 1-on-1 Direct Messages and Squad Group Chats with real-time unread counters and chat deletion. |
| `/profile` | `ProfilePage.jsx` | Authenticated | Self profile dossier: edit name/username/password/bio/tags, manage linked OAuth accounts, view dynamic star ratings, and access `/admin`. |
| `/profile/:handle`<br>`/user/:handle` | `ProfilePage.jsx` | Public | Public user dossier: view reliability score, active & past lobbies, teammate reviews, submit ratings (`1-5 ★`), DM, or report user. |
| `/auth/callback` | `OAuthCallbackPage.jsx` | Public | OAuth 2.0 callback handler for Google, Discord, and Facebook sign-in and account linking. |
| `/admin` | `AdminPage.jsx` | Admin | Executive platform dashboard with unlock gate, sticky sidebar navigation, and 7 governance modules. |

---

## 🏗️ Architecture & Directory Structure (Layer-Based)

```text
FindMate_Frontend/
├── public/
│   ├── _redirects                      # SPA rewrite fallback for static hosting
│   ├── assets/plates/                  # Tactile UI plates (paper-grain.png, reliability-stamp.png)
│   └── fonts/                          # Self-hosted WOFF2 fonts (Freeman, Public Sans, JetBrains Mono)
├── src/
│   ├── main.jsx                        # React 19 entry point (BrowserRouter, AuthProvider, ToastProvider, AppStateProvider)
│   ├── App.jsx                         # ~50-line root shell & lazy-loaded <Routes>
│   ├── index.css                       # Admit-One Pass CSS design tokens (Light Ticket Stock & Dark Ink Stock)
│   ├── api/                            # Modular REST API layer (with graceful localStorage fallback)
│   │   ├── index.js                    # Unified barrel exporting `api`, `apiClient`, and domain APIs
│   │   ├── client.js                   # Axios instance, automatic /api URL normalization, JWT interceptor, 15s timeout
│   │   ├── storage.js                  # localStorage keys, seed tags, safe JSON read/write helpers
│   │   ├── authApi.js                  # Login, signup, 6-digit OTP verification, password reset & OAuth 2.0
│   │   ├── lobbiesApi.js               # Lobby CRUD, status transitions & user-scoped lobby ID sets
│   │   ├── applicantsApi.js            # Pitch applications, status updates, kick/removal & cancellation
│   │   ├── messagingApi.js             # Squad group chat & 1-on-1 DM threads/messages + deleted chat tracking
│   │   ├── notificationsApi.js         # Recipient-scoped notifications, read states & deletion
│   │   ├── usersApi.js                 # User directory, profile updates, deletion & teammate ratings
│   │   └── adminApi.js                 # Reports, audit logs, global announcements & platform tags
│   ├── context/                        # Global React Context providers
│   │   ├── AuthContext.jsx             # Authenticated session, JWT persistence & user profile state
│   │   ├── ToastContext.jsx            # Global ephemeral toast notification queue
│   │   └── AppStateContext.jsx         # Composes domain hooks & global modal/panel controls
│   ├── hooks/                          # Focused domain & utility hooks
│   │   ├── useIsMobile.js              # Responsive viewport breakpoint listener
│   │   ├── useTheme.js                 # Light/Dark data-theme attribute & localStorage persistence
│   │   ├── useNotifications.js         # User-scoped notification filtering, deduplication & actions
│   │   ├── useLobbies.js               # Lobbies, applicants, pending/accepted sets & lifecycle handlers
│   │   ├── useMessaging.js             # DM threads, group chat unread counters & message handlers
│   │   ├── useUsersAndAdmin.js         # Users, ratings, profile edits, reports & admin moderation handlers
│   │   └── useRealtimeSync.js          # 1.5s active-chat & 3s global reactive polling engine
│   ├── data/                           # Seed data & client algorithms
│   │   ├── users.js                    # User seed fixtures, findUserByQuery() & calculateUserRating()
│   │   ├── lobbies.js                  # Official categories & hashtag filter pills
│   │   ├── applicants.js               # Applicant fallback fixtures
│   │   ├── dmThreads.js                # DM fallback fixtures
│   │   └── notifications.js            # Notification fallback fixtures
│   ├── components/
│   │   ├── layout/                     # Persistent shell & global overlays
│   │   │   ├── MainLayout.jsx          # Page shell composing banners, Navbar, BottomNav & overlays
│   │   │   ├── GlobalBanners.jsx       # Sticky global announcements & suspended-account notice
│   │   │   ├── GlobalOverlays.jsx      # Centralized renderer for global modals & slide-in panels
│   │   │   ├── Navbar.jsx              # Desktop/mobile navigation bar, theme toggle & unread badges
│   │   │   └── BottomNav.jsx           # Mobile bottom navigation bar
│   │   ├── admin/                      # Modular Admin Control Center components
│   │   │   ├── AdminUnlockGate.jsx     # Two-factor username + passcode gate for /admin
│   │   │   ├── AdminSidebar.jsx        # Sticky sidebar navigation & admin identity badge
│   │   │   ├── OverviewTab.jsx         # KPI cards, domain distribution & recent audit feed
│   │   │   ├── ModerationTab.jsx       # Incident report triage queue (All/Pending/Resolved/Dismissed)
│   │   │   ├── UsersTab.jsx            # Searchable directory, role hierarchy, reliability & bans
│   │   │   ├── LobbiesTab.jsx          # Running/finalized lobby oversight, pinning & deletion
│   │   │   ├── TagsTab.jsx             # Official hashtag taxonomy CRUD & live usage counters
│   │   │   ├── AnnouncementsTab.jsx    # Global banner broadcaster with live preview
│   │   │   ├── AuditLogTab.jsx         # Filterable audit log table & JSON export
│   │   │   └── AdminModals.jsx         # User inspector, lobby inspector & confirmation dialog
│   │   ├── profile/                    # Modular Profile page sections
│   │   │   ├── ProfileHeaderCard.jsx   # Avatar, actions, bio/tags & live self-edit form
│   │   │   ├── ProfileStatsGrid.jsx    # 4-metric grid (Running Now, Joined, Completed, Rating)
│   │   │   ├── ProfileLobbiesSection.jsx # Active running lobbies & past session history
│   │   │   ├── ProfileReviewsSection.jsx # Star rating summary, distribution bars & reviews list
│   │   │   └── LinkedAccountsSection.jsx # Real-time OAuth 2.0 account connect/disconnect controls
│   │   ├── modals/                     # Interactive modals
│   │   │   ├── AuthModal.jsx           # 5-view auth shell (Sign In, Sign Up, Verify OTP, Forgot/Reset)
│   │   │   ├── auth/                   # Extracted auth sub-forms (OAuthButtons, SignInForm, SignUpForm, VerifyOtpForm, PasswordResetForms)
│   │   │   ├── CreateLobbyModal.jsx    # Create/edit lobby modal (category, capacity [2,10], tags)
│   │   │   ├── ApplyModal.jsx          # Application modal with custom pitch note ([5,300] chars)
│   │   │   ├── ApplicantModal.jsx      # Host review modal: applicant reliability & accept/decline
│   │   │   ├── AcceptedModal.jsx       # Confirmation prompt upon host acceptance
│   │   │   ├── ReportModal.jsx         # Community incident filing modal (lobby or user)
│   │   │   ├── RateUserModal.jsx       # 1-5 star teammate review modal with feedback text
│   │   │   └── PostLobbyRatingModal.jsx # Post-session squad teammate rating flow
│   │   ├── panels/                     # Slide-in right drawers
│   │   │   ├── ApplicantsPanel.jsx     # Slide-out applicant queue & member removal
│   │   │   ├── DMPanel.jsx             # 1-on-1 direct messaging panel
│   │   │   ├── LobbyChatPanel.jsx      # Squad group chat with system messages
│   │   │   └── NotificationsPanel.jsx  # Unread notification dropdown with delete/clear
│   │   └── ui/                         # Reusable UI primitives
│   │       ├── Avatar.jsx              # Circular avatar with initials & stacking isolation
│   │       ├── Button.jsx              # Standardized button variants (primary, ghost, line, bad)
│   │       ├── CapacityBar.jsx         # Progress indicator for room capacity (joined/max)
│   │       ├── Icons.jsx               # SVG provider & UI icons (Google, Discord, Facebook, Star, Chat)
│   │       ├── StatusBadge.jsx         # Status indicator pill (Open, Full, Completed, Closed)
│   │       ├── Tag.jsx                 # Taxonomy hashtag chip
│   │       └── Toast.jsx               # Ephemeral feedback alerts
│   └── pages/                          # Lazy-loaded route screens
│       ├── LandingPage.jsx             # Public landing page with interactive ticket pass demo
│       ├── DiscoverPage.jsx            # Feed explorer with live filtering, hashtags & search
│       ├── LobbyDetailPage.jsx         # Detailed single-lobby view (/lobby/:id)
│       ├── MyLobbiesPage.jsx           # Hosted, joined & pending lobby workspace
│       ├── MessagesPage.jsx            # Bilateral DM conversations & squad group chats
│       ├── ProfilePage.jsx             # Self & public user profile dossiers
│       ├── OAuthCallbackPage.jsx       # OAuth 2.0 redirect callback & account linker
│       └── AdminPage.jsx               # 7-module administrative control center
├── package.json                        # Scripts & dependencies
├── vercel.json                         # Vercel SPA rewrite configuration
├── vite.config.js                      # Vite build & plugin configuration
└── tailwind.config.js                  # Tailwind CSS theme & typography tokens
```

---

## 🛡️ Admin Control Center (`/admin`)

The `/admin` route is a dedicated executive control suite protected by role checks (`role: 'admin'` / `'superadmin'`) featuring a **sticky sidebar** (`AdminSidebar.jsx`), two-factor credential gate (`AdminUnlockGate.jsx`), and 7 modular tab views inside `src/components/admin/`:

1. **🔐 Super Admin & Access Governance**:
   - **Root Super Admin Protection**: Abu Nasim (`@Error-nasim`) is the permanent root Super Admin and cannot be demoted, banned, or deleted by any administrative action.
   - **Promotion & Demotion Hierarchy**: Nasim has the exclusive capability to promote Admins to Super Admin. Super Admins can manage and demote other Super Admins.
   - **Direct Link Credential Guard**: External visitors or members who navigate to `/admin` are prompted for BOTH administrative username and passcode credentials.
2. **🚫 Banned User Sandbox**:
   - Suspended users (`isBanned: true`) retain read-only access to view their history and lobbies, but write/interactive operations (creating lobbies, applying, squad/DM chat, rating) are restricted.
3. **📊 Overview (`OverviewTab.jsx`)**:
   - 4 live KPI cards: Registered Users (Active / Banned / Admins), Active Lobbies (Open / Completed), Squad Completion Rate %, and Platform Avg Reliability.
   - Category distribution progress bars and live recent audit stream.
4. **🛡️ Moderation Queue (`ModerationTab.jsx`)**:
   - Status filters: `All`, `Pending` (alert count badge), `Resolved`, and `Dismissed`.
   - Incident inspection via `AdminModals.jsx` and one-click actions: `Dismiss Report`, `Delete Lobby`, and `Ban Offending User`.
5. **👥 User Directory & Access Control (`UsersTab.jsx`)**:
   - Search by name, `@handle`, or bio keyword; filter by role and status.
   - Permanent user deletion with audit logging, role promotion/demotion (`Member` ↔ `Admin` ↔ `Superadmin`), reliability adjustments (`+2%` / `-5%`), and instant ban/reinstatement.
6. **🎮 Lobby & Squad Oversight (`LobbiesTab.jsx`)**:
   - Global searchable table across all domains and statuses (defaults to running lobbies with `Completed & Closed` / `All` toggles).
   - **Inspect Squad Modal**, **Pin / Unpin**, **Mark Done**, and **Delete Lobby**.
7. **🏷️ Tags & Taxonomy Governance (`TagsTab.jsx`)**:
   - Curate platform hashtags with automatic `#` prefixing, duplicate prevention, live lobby/user usage counters, and tag removal.
8. **📢 System Broadcasts & Audit Trail (`AnnouncementsTab.jsx` & `AuditLogTab.jsx`)**:
   - Publish real-time platform announcement banners with live preview (`Info`, `Warning`, `Alert`, `Celebration`).
   - Filterable append-only audit log with **Export Audit Log (JSON)**.

---

## 🎨 UI & UX Design Highlights

1. **Admit-One Pass Dual Theme Engine**: Full Light Ticket Stock (`#F4F1EA` with paper-grain texture `/assets/plates/paper-grain.png`) and Dark Ink Stock (`#121417`) support via CSS variables (`--bg-canvas`, `--bg-card`, `--text-primary`, `--primary`, `--border-ink`, `--border-subtle`), self-hosted `Freeman` / `Public Sans` / `JetBrains Mono` fonts, and `localStorage` persistence via `useTheme.js`.
2. **Avatar Stacking Context**: Profile and lobby banners use isolated stacking contexts (`position: relative`, `zIndex: 10`, and circular ring shadow `boxShadow: '0 0 0 4px var(--bg-card)'`), preventing banner borders from slicing across avatar badges.
3. **Dynamic Reputation Engine**: Teammate ratings are calculated on-the-fly via [`calculateUserRating(ratings)`](./src/data/users.js), providing accurate averages rounded to 1 decimal place, total review counts, and 1-to-5 star breakdowns.
4. **Responsive Layout Shell**: `MainLayout.jsx` adapts gracefully from desktop pill navigation (`Navbar.jsx`) to mobile bottom navigation (`BottomNav.jsx`).
5. **Real-Time Reactive Synchronization Engine**: Dedicated polling hook [`src/hooks/useRealtimeSync.js`](./src/hooks/useRealtimeSync.js) polls active conversation channels every 1.5 seconds and global platform state every 3 seconds, delivering squad chats, DMs, join requests, and notifications live with zero manual page refreshes.
6. **Navbar Unread Message Counter**: Dedicated Messages trigger displays a dynamic unread counter for incoming DMs and group chat messages across both Desktop and Mobile viewports.
7. **Strict Separation of Messages & Notifications**: Direct messages and chat stay exclusively on `/messages` and the Messages badge. `useNotifications.js` and `NotificationsPanel.jsx` strictly handle non-message platform alerts (applications, approvals, kicks, reviews, admin alerts) with click-to-action shortcuts.
8. **Multi-User Data Isolation (Zero Leaks)**: Clean slate for brand-new users with zero demo or cross-user leakage across sessions.
9. **Squad Roster Management**: Hosts can remove/kick squad members (`handleRemoveMember` in `useLobbies.js`), automatically decrementing joined count, reopening the lobby if Full, broadcasting a squad departure alert, and allowing clean re-application.
10. **Interactive Notification Management**: Single-click individual notification deletion and `Clear all`, persisted to PostgreSQL with semantic deduplication.
11. **Application Cancellation (`Cancel Request`)**: Seekers can cancel pending applications from the Discover Feed, Lobby Detail Page, or My Lobbies Page, atomically decrementing the lobby's pending counter.
12. **Clean Re-Application Flow**: Client-side state resolution prunes obsolete application records so re-applying after cancellation or removal cleanly returns to `Pending Host Approval`.
13. **Freeze Prevention & Timeout Guards**: [`src/api/client.js`](./src/api/client.js) enforces a 15-second Axios timeout and automatic `/api` URL normalization so network drops never leave buttons stuck loading.

---

## ☁️ Live Cloud Production Deployment (Vercel)

The frontend is continuously deployed to production on **Vercel** with global edge CDN caching:

- **Live Production URL**: [**https://findmate-psi.vercel.app/**](https://findmate-psi.vercel.app/)
- **Live Backend API Target**: [`https://findmate-dctf.onrender.com/api`](https://findmate-dctf.onrender.com/api) (Render Go REST Microservice)
- **SPA Routing & Deep Linking**: Single-Page Application client routing is resolved seamlessly on Vercel edge nodes via `vercel.json` and `public/_redirects`:
  ```json
  {
    "rewrites": [
      {
        "source": "/(.*)",
        "destination": "/"
      }
    ]
  }
  ```
- **Automatic API Endpoint Normalization**: [`src/api/client.js`](./src/api/client.js) (re-exported via [`src/api/index.js`](./src/api/index.js)) dynamically normalizes `VITE_API_URL`, gracefully appending `/api` when omitted.
- **Production Environment Configuration (`.env.production`)**:
  ```env
  VITE_API_URL=https://findmate-dctf.onrender.com/api
  VITE_GOOGLE_CLIENT_ID=<your_google_client_id>
  VITE_DISCORD_CLIENT_ID=<your_discord_client_id>
  VITE_FACEBOOK_APP_ID=<your_facebook_app_id>
  VITE_OAUTH_REDIRECT_URI=https://findmate-psi.vercel.app/auth/callback
  ```
- **Clean Production Authentication**: In [`src/components/modals/AuthModal.jsx`](./src/components/modals/AuthModal.jsx) and `src/components/modals/auth/`, development test shortcuts have been removed; users sign in with real credentials, 6-digit email OTP verification, or live OAuth 2.0 (Google, Discord, Meta).

---

## 🔌 Connecting to the Go DDD REST Backend

The frontend communicates with the Go backend via the modular Axios layer (`src/api/`):

1. Configure `.env` in `FindMate_Frontend/`:
   ```env
   VITE_API_URL=http://localhost:8080/api
   ```
2. Start the Go backend server (PostgreSQL 16+):
   ```bash
   cd ../FindMate_Backend && go run main.go
   ```
3. Launch the frontend dev server (`npm run dev`). Requests seamlessly interact with PostgreSQL-backed REST endpoints for real-time lobbies, squad chats, bilateral DMs, and notifications.

---

## 🧪 Testing

Frontend unit algorithms, authentication flows, data isolation, and user journeys are tested as part of the unified **77-test** suite:

```bash
# Run all 77 automated tests from the repository root
npm test

# Run tests with V8 coverage measurement
npm run test:coverage
```

See the [Tests Documentation](../tests/README.md) for full test specifications and quality reports.
