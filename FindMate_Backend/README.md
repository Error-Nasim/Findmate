# ⚡ FindMate Backend — High-Throughput Go REST API & DDD Architecture

[![Production API](https://img.shields.io/badge/Live_API-Render_Live-46E3B7?style=flat-square&logo=render&logoColor=white)](https://findmate-dctf.onrender.com/api/health)
[![Cloud Database](https://img.shields.io/badge/Database-Neon_Postgres_18-00E599?style=flat-square&logo=postgresql&logoColor=white)](https://neon.tech/)
[![Live App](https://img.shields.io/badge/Live_App-findmate--psi.vercel.app-2ea44f?style=flat-square&logo=vercel&logoColor=white)](https://findmate-psi.vercel.app/)
[![Go Version](https://img.shields.io/badge/Go-1.24_(1.22+)-00ADD8?style=flat-square&logo=go&logoColor=white)](https://golang.org/)
[![Architecture](<https://img.shields.io/badge/Architecture-Domain--Driven_Design_(DDD)-indigo?style=flat-square>)](./domain/)
[![Database](https://img.shields.io/badge/Database-PostgreSQL_16-336791?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![ORM / Data Access](https://img.shields.io/badge/Data_Access-sqlx-blue?style=flat-square)](https://github.com/jmoiron/sqlx)
[![Security](https://img.shields.io/badge/Security-JWT_%2B_Bcrypt-emerald?style=flat-square)](./util/)
[![Tests Passing](https://img.shields.io/badge/Go_Tests-100%25_Passing-brightgreen?style=flat-square)](./)

> **🚀 Live Production API**: [`https://findmate-dctf.onrender.com`](https://findmate-dctf.onrender.com)  
> **Health Check**: [`https://findmate-dctf.onrender.com/api/health`](https://findmate-dctf.onrender.com/api/health) (`HTTP 200 OK`)  
> **Database**: Hosted on **Neon Serverless PostgreSQL** (AWS Singapore `ap-southeast-1`)  
> **Frontend Web App**: [**https://findmate-psi.vercel.app/**](https://findmate-psi.vercel.app/)

The backend service for **FindMate** is an enterprise-grade, high-throughput REST API written in **Go (Golang) 1.22+**. It is designed following **Domain-Driven Design (DDD)** and **Clean Hexagonal Architecture** principles, backed by a persistent **PostgreSQL 16** database with automated schema migrations, JWT stateless authentication, Bcrypt password hashing, and role-based access control (RBAC).

---

## 🏛️ Architectural Highlights

```mermaid
flowchart TD
    subgraph Client["Frontend Client (React 19)"]
        SPA["React SPA (:5173)"]
    end

    subgraph Transport["Transport Layer (rest/)"]
        MUX["Go 1.22 http.ServeMux\nEnhanced Method Routing"]
        MW_PRE["Preflight & CORS Middleware"]
        MW_LOG["Structured Request Logger"]
        MW_AUTH["JWT Claims Context Injector"]
        MW_RBAC["AdminRoleRequired Guard"]
    end

    subgraph Handlers["HTTP Handlers (rest/handlers/)"]
        H_AUTH["Auth Handler"]
        H_USER["User Handler"]
        H_LOBBY["Lobby Handler"]
        H_APP["Applicant Handler"]
        H_CHAT["Chat Handler"]
        H_DM["DM Handler"]
        H_NOTIF["Notification Handler"]
        H_REP["Report Handler"]
        H_ADM["Admin Handler"]
    end

    subgraph Domain["Domain Services & Ports (DDD Layer)"]
        S_AUTH["User Service"]
        S_LOBBY["Lobby Service"]
        S_APP["Applicant Service (Atomic Transactions)"]
        S_CHAT["Chat Service"]
        S_DM["DM Service"]
        S_NOTIF["Notification Service"]
        S_REP["Report Service"]
        S_ADM["Admin Service"]
    end

    subgraph DataAccess["Repository Layer (repo/)"]
        R_USER["UserRepo (sqlx)"]
        R_LOBBY["LobbyRepo (sqlx)"]
        R_APP["ApplicantRepo (sqlx)"]
        R_CHAT["ChatRepo (sqlx)"]
        R_DM["DMRepo (sqlx)"]
        R_NOTIF["NotificationRepo (sqlx)"]
        R_REP["ReportRepo (sqlx)"]
        R_ADM["AdminRepo (sqlx)"]
    end

    subgraph Persistence["Database (localhost:5432)"]
        PG[("PostgreSQL 16+: findmate\n9 Automated SQL Migrations")]
    end

    SPA -->|"JSON over HTTP"| MUX
    MUX --> MW_PRE --> MW_LOG --> MW_AUTH --> MW_RBAC
    MW_RBAC --> Handlers
    H_AUTH --> S_AUTH
    H_USER --> S_AUTH
    H_LOBBY --> S_LOBBY
    H_APP --> S_APP
    H_CHAT --> S_CHAT
    H_DM --> S_DM
    H_NOTIF --> S_NOTIF
    H_REP --> S_REP
    H_ADM --> S_ADM

    S_AUTH --> R_USER
    S_LOBBY --> R_LOBBY
    S_APP --> R_APP & R_LOBBY & R_CHAT & R_DM & R_NOTIF
    S_CHAT --> R_CHAT
    S_DM --> R_DM
    S_NOTIF --> R_NOTIF
    S_REP --> R_REP
    S_ADM --> R_ADM & R_USER & R_LOBBY

    R_USER & R_LOBBY & R_APP & R_CHAT & R_DM & R_NOTIF & R_REP & R_ADM --> PG
```

### Key Technical Characteristics

1. **Native Enhanced Routing**: Leverages Go 1.22's standard library `http.ServeMux` with exact verb and path matching (`GET /api/lobbies/{id}`, `DELETE /api/notifications/{id}`, `DELETE /api/users/{id}`) without bulky third-party router overhead.
2. **Atomic Aggregate Coordination**: The `ApplicantService` orchestrates complex state transitions:
   - **Accepting an Applicant**: Atomically updates room occupancy, locks status to `Full` if capacity reached, records accepted status, broadcasts a welcome message into squad group chat, provisions a bilateral 1-on-1 DM thread, and pushes a real-time notification to the applicant.
   - **Removing/Kicking a Member**: Atomically decrements room occupancy, reopens lobby to `Open` if previously full, updates join status to `removed`, emits a squad chat departure alert, and pushes an alert notification to the removed member.
   - **Duplicate Application Guards**: Prevents duplicate pending or accepted applications for the same lobby.
3. **Database-Level Notification Deduplication**: `repo/notification_repo.go` enforces a 60-second semantic deduplication window, rejecting duplicate notifications for identical recipients and events.
4. **Defense-in-Depth Security**:
   - Passwords hashed with **Bcrypt** ($cost = 10$).
   - Signed **JWT** tokens (HS256) expiring in 24 hours.
   - Role-Based Access Control (`AdminRoleRequired`) guards moderation, user management, and governance endpoints.
   - Root Super Admin permanence: Abu Nasim (`@Error-nasim`) is permanently protected from deletion, demotion, or bans.
   - Self-apply validation blocks lobby hosts from applying to their own squad.
5. **Real-Time Integration Ready**: Optimized for reactive polling with sub-millisecond response times, connection-leak-free queries via `sqlx.NamedExec`, and auto-updating unread counters.

---

## 📂 Directory Structure

```text
FindMate_Backend/
├── main.go                      # Application bootstrap & entry point
├── main_test.go                 # Top-level backend domain & model unit tests
├── Dockerfile                   # Multi-stage Alpine container build for Render
├── go.mod                       # Go 1.24 module dependency manifest
├── go.sum                       # Cryptographic checksum lockfile
├── .env.example                 # Environment configuration template
│
├── cmd/
│   └── serve.go                 # Dependency injection, repository binding & server startup
│
├── config/
│   ├── config.go                # Strong-typed environment config with fallback defaults
│   └── config_test.go           # Configuration parsing unit tests
│
├── domain/                      # Enterprise business entities (Zero external dependencies)
│   ├── user.go                  # User model & validation rules
│   ├── lobby.go                 # Micro-lobby entity & capacity bounds [2, 10]
│   ├── applicant.go             # Pitch note application entity & status enum
│   ├── chat.go                  # Squad group chat message model
│   ├── dm.go                    # 1-on-1 direct message threads & messages
│   ├── notification.go          # Interactive notification alerts
│   ├── report.go                # Incident reports & moderation triage states
│   ├── tag.go                   # Taxonomy hashtags & categories
│   └── verification.go          # Verification codes, NullableJSON & OTP states
│
├── infra/
│   ├── db/
│   │   ├── connection.go        # PostgreSQL connection pooling via sqlx
│   │   ├── connection_test.go   # Connection verification test
│   │   ├── migrate.go           # Automated SQL migration runner
│   │   └── migrate_test.go      # Migration parsing tests
│   └── email/
│       └── sender.go            # Multi-provider email engine (EmailJS, Resend, Brevo, SMTP with timeout)
│
├── migrations/                  # Version-controlled idempotent schema migrations (9 pairs)
│   ├── 000001_create_users.up.sql / .down.sql
│   ├── 000002_create_categories_tags.up.sql / .down.sql
│   ├── 000003_create_lobbies.up.sql / .down.sql
│   ├── 000004_create_join_requests.up.sql / .down.sql
│   ├── 000005_create_chats_and_dms.up.sql / .down.sql
│   ├── 000006_create_reports_and_admin.up.sql / .down.sql
│   ├── 000007_seed_data.up.sql / .down.sql                 # 3 Real pre-seeded users
│   ├── 000008_add_dm_participants.up.sql / .down.sql       # DM participants array & GIN index
│   └── 000009_create_verification_codes.up.sql / .down.sql # 6-digit OTP codes & payloads
│
├── repo/                        # Data Access Layer (PostgreSQL / sqlx)
│   ├── user_repo.go             # User retrieval, creation, rating aggregation
│   ├── lobby_repo.go            # Lobby filtering, sorting, joined count queries
│   ├── applicant_repo.go        # Applicant status mutations & ID lookup
│   ├── chat_repo.go             # Group chat history & insertion
│   ├── dm_repo.go               # Bilateral DM thread tracking & unread flags
│   ├── notification_repo.go     # Notification creation, read toggles, and deletion
│   ├── report_repo.go           # Community incident filing & admin triage
│   ├── admin_repo.go            # Immutable audit logs, announcements, tag curation
│   └── verification_repo.go     # Verification code creation, attempt tracking & invalidation
│
├── rest/                        # HTTP Transport Layer
│   ├── server.go                # Server router assembly & handler registration
│   ├── server_test.go           # Comprehensive HTTP endpoint integration test suite
│   ├── middlewares/             # Composable HTTP middleware pipeline
│   │   ├── middleware.go        # Middlewares struct & config reference
│   │   ├── manager.go           # Clean handler chaining wrapper (manager.With)
│   │   ├── cors.go              # Cross-Origin Resource Sharing headers
│   │   ├── preflight.go         # OPTIONS preflight request short-circuiter
│   │   ├── logger.go            # Latency, status code, and IP request logging
│   │   ├── authenticate_jwt.go  # Bearer token verification & Context injector
│   │   └── admin_rbac.go        # 403 Forbidden enforcement for non-admins
│   └── handlers/                # HTTP Controller layer
│       ├── auth/                # Register, Login, Me endpoints
│       ├── user/                # User directory, profile updates, rating submission
│       ├── lobby/               # Lobby discovery, lifecycle, pitch application
│       ├── applicant/           # Applicant review queue & approval/rejection
│       ├── chat/                # Squad group chat history & message sending
│       ├── dm/                  # Direct message threads, messages, and mark-read
│       ├── notification/        # Notifications query, mark-read, and deletion
│       ├── report/              # Community reporting & incident resolution
│       └── admin/               # Governance KPI metrics, audit trail, user bans
│
├── user/                        # User Domain Service & Port interface
├── lobby/                       # Lobby Domain Service & Port interface
├── applicant/                   # Applicant Domain Service & Port interface
├── chat/                        # Chat Domain Service & Port interface
├── dm/                          # Direct Message Domain Service & Port interface
├── notification/                # Notification Domain Service & Port interface
├── report/                      # Moderation Report Domain Service & Port interface
├── admin/                       # Admin Governance Domain Service & Port interface
│
└── util/                        # Shared Cross-Cutting Utilities
    ├── jwt.go                   # JWT claims signing and verification
    ├── avatar.go                # Algorithmic two-letter initials generator
    ├── send_data.go             # Standardized JSend success responder
    └── send_page.go             # Standardized error and pagination responders
```

---

## 🗄️ Database Schema & Migrations

The database schema is divided into 9 idempotent, bidirectional SQL migration scripts executed on startup:

| Migration File                           | Primary Tables Created                                        | Description                                                                             |
| :--------------------------------------- | :------------------------------------------------------------ | :-------------------------------------------------------------------------------------- |
| `000001_create_users.up.sql`             | `users`, `user_ratings`                                       | User accounts, hashed passwords, reliability scores, and 1-5 star peer reviews.         |
| `000002_create_categories_tags.up.sql`   | `categories`, `tags`                                          | Official taxonomy categories (`Assignment`, `Lab Report`, `Study`, `Coding`, `Gaming`, `Sports`, `Fitness`) and indexed hashtags. |
| `000003_create_lobbies.up.sql`           | `lobbies`                                                     | Micro-lobbies with capacity constraints ($2 \le \text{max} \le 10$), status, and tags.  |
| `000004_create_join_requests.up.sql`     | `join_requests`                                               | Teammate applications containing structured pitch notes ([5, 300] characters).          |
| `000005_create_chats_and_dms.up.sql`     | `chat_messages`, `dm_threads`, `dm_messages`, `notifications` | Squad chats, bilateral direct message threads, messages, and interactive notifications. |
| `000006_create_reports_and_admin.up.sql` | `reports`, `audit_logs`, `announcements`                      | Incident reports, append-only administrative audit logs, and broadcast banners.         |
| `000007_seed_data.up.sql`                | _Data Population_                                             | Seeds exactly 3 real user accounts with Bcrypt password `1234`.                         |
| `000008_add_dm_participants.up.sql`      | `dm_threads` (`participants`)                                 | Adds `participants TEXT[]` column and GIN index for strict multi-user DM isolation.     |
| `000009_create_verification_codes.up.sql`| `verification_codes`                                          | 6-digit OTP verification codes with 15-min TTL, attempt limits, and payload storage.    |

### Pre-Seeded Real Production Accounts

| Name                      | Handle         | Email                   | System Role | Initial Password | Profile Avatar |
| :------------------------ | :------------- | :---------------------- | :---------: | :--------------: | :------------: |
| **Abu Nasim**             | `@Error-nasim` | `nasim@findmate.local`  | `superadmin` / `admin` | `1234` | `AN` |
| **Rimon Chandra Bhowmik** | `@rimon21`     | `rimon@findmate.local`  |  `member`   |      `1234`      |      `RB`      |
| **Al Imtiaz**             | `@imtiaz11`    | `imtiaz@findmate.local` |  `member`   |      `1234`      |      `AI`      |

---

## 🌐 Complete REST API Specification

All API endpoints are prefixed with `/api`. Responses adhere to a consistent JSON envelope:

- **Success**: `{"data": <payload>, "status": 200, "success": true}`
- **Error**: `{"error": "<error message>", "status": 400, "success": false}`

### 1. Authentication (`/api/auth`)

| Method | Endpoint                    |    Auth    | Description                                                                           |
| :----- | :-------------------------- | :--------: | :------------------------------------------------------------------------------------ |
| `POST` | `/api/auth/register-request`|    None    | Validates signup info, generates 6-digit OTP, and delivers email via HTTPS/SMTP.     |
| `POST` | `/api/auth/verify-signup`   |    None    | Verifies 6-digit OTP code, registers user in database, and returns JWT token.        |
| `POST` | `/api/auth/forgot-password` |    None    | Initiates password recovery, generates 6-digit reset OTP, and dispatches email.       |
| `POST` | `/api/auth/reset-password`  |    None    | Verifies 6-digit reset OTP and updates user's password hash in PostgreSQL.           |
| `POST` | `/api/auth/resend-code`     |    None    | Resends active verification OTP with 60-second rate-limiting cooldown.               |
| `POST` | `/api/auth/register`        |    None    | Direct user registration with Name, Handle, Email, Password, and Tags.                |
| `POST` | `/api/auth/login`           |    None    | Authenticate with Handle/Email + Password. Returns User profile and signed JWT token. |
| `GET`  | `/api/auth/oauth/config`    |    None    | Returns configured OAuth 2.0 client IDs and redirect URI for Google, Discord, Meta.   |
| `POST` | `/api/auth/oauth/exchange`  |    None    | Exchanges OAuth 2.0 authorization code for user session/linking and signed JWT token. |
| `POST` | `/api/auth/oauth/callback`  |    None    | Processes OAuth 2.0 callback payloads and returns signed JWT token.                   |

### 2. User Directory & Ratings (`/api/users`)

| Method   | Endpoint               |    Auth    | Description                                                              |
| :------- | :--------------------- | :--------: | :----------------------------------------------------------------------- |
| `GET`    | `/api/users`           |    None    | List all active users with reliability scores and ratings.               |
| `GET`    | `/api/users/{id}`      |    None    | Get detailed user dossier by ID or `@handle`.                            |
| `PUT`    | `/api/users/{id}`      | Bearer JWT | Update authenticated user profile (name, bio, tags, connected accounts). |
| `POST`   | `/api/users/{id}/rate` | Bearer JWT | Submit a 1-5 star teammate rating with feedback note.                    |
| `DELETE` | `/api/users/{id}`      | Admin RBAC | Delete user account permanently (root protection prevents deleting Nasim). |

### 3. Lobbies & Pitch Applications (`/api/lobbies`)

| Method   | Endpoint                       |    Auth    | Description                                                                                  |
| :------- | :----------------------------- | :--------: | :------------------------------------------------------------------------------------------- |
| `GET`    | `/api/lobbies`                 |    None    | List active lobbies with optional search, category, and tag filters.                         |
| `POST`   | `/api/lobbies`                 | Bearer JWT | Create a micro-lobby ($2 \le \text{max} \le 10$). Automatically initializes squad chat room. |
| `GET`    | `/api/lobbies/{id}`            |    None    | Retrieve single lobby details with real-time joined and pending metrics.                     |
| `PUT`    | `/api/lobbies/{id}`            | Bearer JWT | Update lobby metadata (host only).                                                           |
| `PATCH`  | `/api/lobbies/{id}/status`     | Bearer JWT | Transition lobby status (`Open`, `Full`, `Completed`, `Closed`).                             |
| `DELETE` | `/api/lobbies/{id}`            | Bearer JWT | Delete lobby (host or admin).                                                                |
| `DELETE` | `/api/lobbies/{id}/chat`       | Bearer JWT | Remove group chat conversation for user session.                                             |
| `POST`   | `/api/lobbies/{id}/apply`      | Bearer JWT | Submit join application with pitch note ([5, 300] chars). Blocks duplicate and host self-pitch. |
| `DELETE` | `/api/lobbies/{id}/apply`      | Bearer JWT | Cancel pending join application; atomically decrements lobby pending counter.                 |
| `POST`   | `/api/lobbies/{id}/cancel-apply`| Bearer JWT| Alternative POST alias to cancel join application and decrement pending counter.              |
| `GET`    | `/api/lobbies/{id}/applicants` | Bearer JWT | List join applications for this lobby.                                                       |

### 4. Applicant Decision Engine (`/api/applicants`)

| Method   | Endpoint                      |    Auth    | Description                                                                                                                                       |
| :------- | :---------------------------- | :--------: | :------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET`    | `/api/applicants`             | Bearer JWT | List all submitted applications across lobbies.                                                                                                   |
| `PUT`    | `/api/applicants/{id}/status` | Bearer JWT | Accept or decline applicant. On accept: increments joined count, broadcasts squad welcome message, provisions DM thread, and pushes notification. |
| `DELETE` | `/api/applicants/{id}`        | Bearer JWT | Remove/kick applicant from squad roster. Decrements joined count, re-opens lobby if Full, alerts squad, and notifies applicant.                    |

### 5. Squad Group Chat (`/api/lobbies/{id}/messages`)

| Method | Endpoint                     |    Auth    | Description                                                           |
| :----- | :--------------------------- | :--------: | :-------------------------------------------------------------------- |
| `GET`  | `/api/lobbies/{id}/messages` |    None    | Fetch chronological squad group chat history.                         |
| `POST` | `/api/lobbies/{id}/messages` | Bearer JWT | Post message to squad group chat with authenticated user credentials. |

### 6. Direct Messaging (`/api/dm`)

| Method   | Endpoint                      | Auth | Description                                                                                |
| :------- | :---------------------------- | :--: | :----------------------------------------------------------------------------------------- |
| `GET`    | `/api/dm/threads`             | None | List all active 1-on-1 direct message conversations with unread indicators.                |
| `POST`   | `/api/dm/threads`             | None | Create or retrieve bilateral DM conversation thread between two users.                     |
| `GET`    | `/api/dm/{threadId}/messages` | None | Retrieve conversation message history for a DM thread.                                     |
| `POST`   | `/api/dm/{threadId}/messages` | None | Send message in DM thread. Automatically increments unread flag and triggers notification. |
| `PATCH`  | `/api/dm/{threadId}/read`     | None | Mark DM thread as read, resetting unread counter to 0.                                     |
| `DELETE` | `/api/dm/{threadId}`          | None | Remove 1-on-1 direct message thread from active list.                                      |

### 7. Interactive Notifications (`/api/notifications`)

| Method   | Endpoint                                  | Auth | Description                                                                      |
| :------- | :---------------------------------------- | :--: | :------------------------------------------------------------------------------- |
| `GET`    | `/api/notifications?recipientId={handle}` | None | Query notifications list strictly isolated by recipient handle.                  |
| `POST`   | `/api/notifications`                      | None | Publish targeted notification alert for a specific recipient.                   |
| `PATCH`  | `/api/notifications/{id}/read`            | None | Mark specific notification as read.                                              |
| `PATCH`  | `/api/notifications/read-all?recipientId=`| None | Mark all notifications as read for a recipient.                                 |
| `DELETE` | `/api/notifications/{id}`                 | None | Delete individual notification permanently from PostgreSQL.                      |
| `DELETE` | `/api/notifications?recipientId={handle}` | None | Clear all notifications for a recipient from PostgreSQL.                         |

### 8. Incident Reporting & Moderation (`/api/reports`)

| Method  | Endpoint            |    Auth    | Description                                                |
| :------ | :------------------ | :--------: | :--------------------------------------------------------- |
| `GET`   | `/api/reports`      | Bearer JWT | List filed community incident reports.                     |
| `POST`  | `/api/reports`      | Bearer JWT | File a report against an infringing lobby or abusive user. |
| `PATCH` | `/api/reports/{id}` | Admin RBAC | Resolve or dismiss report with admin action notes.         |

### 9. Admin Control Center (`/api/admin`)

| Method   | Endpoint                        |    Auth    | Description                                                        |
| :------- | :------------------------------ | :--------: | :----------------------------------------------------------------- |
| `GET`    | `/api/admin/audit-logs`         | Admin RBAC | List immutable audit trail with optional action and search filter. |
| `POST`   | `/api/admin/audit-logs`         | Admin RBAC | Record new administrative governance action.                       |
| `GET`    | `/api/admin/announcements`      |    None    | Retrieve active platform broadcast announcements.                  |
| `POST`   | `/api/admin/announcements`      | Admin RBAC | Broadcast system-wide banner announcement.                         |
| `DELETE` | `/api/admin/announcements/{id}` | Admin RBAC | Revoke / delete broadcast banner.                                  |
| `GET`    | `/api/admin/tags`               |    None    | List curated taxonomy tags with usage counts.                      |
| `POST`   | `/api/admin/tags`               | Admin RBAC | Add official platform hashtag.                                     |
| `DELETE` | `/api/admin/tags/{name}`        | Admin RBAC | Remove official hashtag.                                           |
| `POST`   | `/api/admin/users/ban`          | Admin RBAC | Ban user from platform; generates immutable audit log.             |
| `POST`   | `/api/admin/users/unban`        | Admin RBAC | Restore banned user account.                                       |
| `DELETE` | `/api/admin/lobbies/{id}`       | Admin RBAC | Force-delete infringing lobby with reason tracking.                |

---

## ☁️ Free Cloud Production Deployment (Render + Neon)

The backend is fully configured for zero-cost deployment on **Render** (Docker Web Service) connected to **Neon** (Serverless PostgreSQL):

```mermaid
flowchart LR
    Frontend["Vercel SPA\nfindmate-psi.vercel.app"] -->|"HTTPS /api/*"| Render["Render Go Web Service\nfindmate-dctf.onrender.com"]
    Render -->|"TLS 5432"| Neon["Neon Serverless PostgreSQL\nAWS Singapore (ap-southeast-1)"]
```

### 1. Multi-Stage Dockerfile Architecture
The backend container is built using a lightweight multi-stage Docker build:
- **Build Stage**: Uses `golang:alpine` with `ENV GOTOOLCHAIN=auto` to dynamically fetch and compile modern Go toolchains.
- **Runtime Stage**: Uses minimal `alpine:latest` with CA certificates and standard `/migrations` folder.
- **Migration Auto-Detection**: `cmd/serve.go` dynamically verifies whether migrations reside in `./migrations` or `./FindMate_Backend/migrations`, ensuring seamless execution both locally and inside container runtimes.

### 2. Render Environment Variables

Configure these keys in Render's **Environment** tab:

| Variable | Recommended Production Value | Description |
| :--- | :--- | :--- |
| `DATABASE_URL` | `postgresql://neondb_owner:***@ep-***-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require` | Pooled Neon PostgreSQL connection string |
| `DB_SSL_MODE` | `require` | Mandates TLS encryption for cloud database queries |
| `PORT` | `8080` | Render port configuration |
| `JWT_SECRET_KEY` | *(Strong random 32+ char secret)* | HS256 secret for signing authentication tokens |
| `GOOGLE_CLIENT_ID` | `***.apps.googleusercontent.com` | Google Cloud OAuth 2.0 Web Client ID |
| `GOOGLE_CLIENT_SECRET` | `GOCSPX-***` | Google Cloud OAuth 2.0 Web Client Secret |
| `GOOGLE_REDIRECT_URI` | `https://findmate-psi.vercel.app/auth/callback` | OAuth redirect URI |
| `DISCORD_CLIENT_ID` | `***` | Discord Developer Portal Application ID |
| `DISCORD_CLIENT_SECRET` | `***` | Discord Application Secret |
| `DISCORD_REDIRECT_URI` | `https://findmate-psi.vercel.app/auth/callback` | Discord OAuth redirect URI |
| `EMAILJS_SERVICE_ID` | `service_***` | EmailJS Service ID connected to Gmail (Port 443 HTTPS) |
| `EMAILJS_TEMPLATE_ID` | `template_***` | EmailJS Template ID for 6-digit OTP delivery |
| `EMAILJS_PUBLIC_KEY` | `***` | EmailJS Account Public Key |
| `EMAILJS_PRIVATE_KEY` | `***` | EmailJS Private Key (for non-browser backend API calls) |
| `RESEND_API_KEY` | `re_***` | Alternative Resend HTTPS email delivery API key |

### 3. Live Health & Smoke Verification

```bash
# Check Render API live health status
curl -i https://findmate-dctf.onrender.com/api/health
# Expected Response: HTTP/2 200 OK {"data":{"status":"ok","time":"..."},"status":200,"success":true}
```

---

## 🚀 Local Setup & Execution Guide

### Prerequisites

- **Go**: `v1.22` or higher installed ([Download Go](https://golang.org/dl/))
- **PostgreSQL**: `16.x` active on `localhost:5432` ([Download PostgreSQL](https://www.postgresql.org/download/))

### 1. Database Configuration

Ensure the `findmate` database exists in PostgreSQL:

```bash
# Connect to PostgreSQL and create database
psql -U postgres -c "CREATE DATABASE findmate;"
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` or verify the default connection settings:

```bash
cp .env.example .env
```

Default configuration values:

```env
SERVICE_NAME=findmate-backend
HTTP_PORT=8080
JWT_SECRET_KEY=findmate_secure_jwt_secret_key_2026
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=add_your_password_here
DB_NAME=findmate
DB_SSL_MODE=disable
```

### 3. Run Automated Tests

Execute the entire Go backend unit and integration test suite:

```bash
# Run all package tests
go test -v ./...

# Run top-level suite
go test -v
```

### 4. Build and Launch Server

```bash
# Build local executable binary (gitignored via root .gitignore)
go build -o findmate-server main.go

# Start server
./findmate-server
```

Upon startup, the migration runner automatically executes all 9 migrations, seeds the 3 real users, and starts listening on:

```text
Successfully applied 0 database migration(s)
FindMate REST API Server listening on http://localhost:8080
```

---

## 🔒 Security & Middleware Pipeline

1. **Preflight Short-Circuit**: Responds immediately with HTTP 200 OK to all browser `OPTIONS` preflight checks.
2. **CORS Governance**: Configured to permit requests from `http://localhost:5173` with credentials and standard headers (`Authorization`, `Content-Type`).
3. **JWT Context Extraction**: Verifies `Bearer <token>` on protected routes, extracts claims (`UserID`, `Username`, `Role`), and binds them to the `http.Request` context.
4. **Admin RBAC Enforcement**: Handlers wrapped with `manager.WithAdmin(h)` strictly verify `role == "admin"`. Unauthorized requests are rejected immediately with `403 Forbidden: Administrative privileges required`.
5. **Self-Apply Guard**: `applicant.Service` evaluates applicant credentials against lobby host ownership, preventing hosts from pitching or joining their own lobbies.

---

## 👥 Authors & Maintainers

- **Abu Nasim** ([`@Error-nasim`](https://github.com/Error-nasim)) — Lead Architect & Core Backend Engineer
- **Rimon Chandra Bhowmik** ([`@rimon21`](https://github.com/rimon21)) — QA Engineer & Documentation Lead
- **Academic Supervisor**: **Al Imtiaz**, Associate Professor, Department of Computer Science & Engineering, UITS.
