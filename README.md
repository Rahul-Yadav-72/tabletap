# 🍽️ TableTap

> **Scan. Order. Enjoy.**
> QR-based restaurant ordering, kitchen display and management platform.

![Java](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.0-green)
![React](https://img.shields.io/badge/React-19-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-blue)
![Status](https://img.shields.io/badge/status-in%20development-yellow)

---

## 📌 About the Project

**TableTap** lets restaurant customers scan a table QR code, browse the menu, order and pay from their phone, while the kitchen and waiters receive orders in real time.

It is built as a **multi-tenant SaaS**, so many restaurants and branches can share one platform while their data stays separate and secure.

### How it works

1. 📱 **Scan QR Code**: the customer scans the QR code on the table.
2. 📖 **Explore Menu**: browse food and drinks.
3. 🛒 **Place Order**: select items and order from the phone.
4. 💳 **Pay Online**: no waiting for the waiter.
5. 👨‍🍳 **Kitchen Receives Order**: kitchen staff see it in real time.
6. 📊 **Manage Restaurant**: owners manage orders, tables, menus and branches.

---

## 🛠️ Tech Stack

| Layer         | Technology                                                    |
| :------------ | :------------------------------------------------------------ |
| **Backend**   | Java 21, Spring Boot 4, Spring Security, Spring Data JPA      |
| **Auth**      | JWT (access + refresh tokens), BCrypt                         |
| **Database**  | PostgreSQL 18, Flyway migrations                              |
| **API Docs**  | springdoc OpenAPI (Swagger UI)                                |
| **Frontend**  | React, Vite, TypeScript, Tailwind CSS v4, React Router, Axios |
| **Real-time** | WebSocket (STOMP) (planned)                                   |
| **Payments**  | Razorpay test mode (planned)                                  |
| **DevOps**    | Docker, GitHub Actions, Vercel, Render, Neon (planned)        |

---

## 📂 Project Structure

```
tabletap/
├── tabletap-backend/     Spring Boot API (Java 21)
│   └── src/main/java/com/tabletap/
│       ├── auth/         login, refresh, logout
│       ├── user/         user entity and roles
│       ├── security/     JWT service and request filter
│       └── common/       config, exceptions, shared DTOs
└── tabletap-frontend/    React app (Vite + TypeScript)
    └── src/
        ├── api/          axios client with silent token refresh
        ├── auth/         auth context, protected routes
        ├── config/       role-based navigation
        ├── layouts/      app shell (sidebar + header)
        └── pages/        login, dashboard, unauthorized
```

---

## 🚀 Getting Started

### Prerequisites

- Java JDK 21
- PostgreSQL 18
- Node.js 20 or newer
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Rahul-Yadav-72/tabletap.git
cd tabletap
```

### 2. Create the PostgreSQL database

Run these as the `postgres` user (use your own password):

```sql
CREATE USER tabletap_user WITH PASSWORD 'your_db_password';
CREATE DATABASE tabletap OWNER tabletap_user;
```

### 3. Create the backend local config

Create `tabletap-backend/src/main/resources/application-local.yml`.
This file is git-ignored, so your secrets never reach GitHub.

```yaml
spring:
  datasource:
    password: "your_db_password"

app:
  jwt:
    secret: "any-random-string-at-least-32-characters-long"
  seed:
    enabled: true
    password: "choose-a-demo-password"
```

With `seed.enabled: true`, one demo user per role is created on startup (see **Demo accounts**).

### 4. Run the backend

Set `JAVA_HOME` to JDK 21, then:

```powershell
cd tabletap-backend
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local"
```

API docs: http://localhost:8080/swagger-ui.html

### 5. Run the frontend

In a second terminal:

```powershell
cd tabletap-frontend
npm install
Copy-Item .env.example .env.local
```

Open `.env.local` and set `VITE_DEMO_PASSWORD` to the same value as `seed.password` above. Then:

```powershell
npm run dev
```

Open http://localhost:5173

---

## 👥 Demo accounts

All demo accounts share the password you set in `seed.password`.

| Role        | Email                | Lands on    |
| :---------- | :------------------- | :---------- |
| Super Admin | `admin@tabletap.com` | `/admin`    |
| Owner       | `owner@demo.com`     | `/owner`    |
| Kitchen     | `kitchen@demo.com`   | `/kitchen`  |
| Waiter      | `waiter@demo.com`    | `/waiter`   |
| Cashier     | `cashier@demo.com`   | `/cashier`  |
| Customer    | `customer@demo.com`  | `/customer` |

The login page has one-click buttons that fill these in.

---

## 📈 Progress Log

### Day 1: Foundation

- [x] Spring Boot 4 + Java 21 project (modular monolith)
- [x] PostgreSQL + Flyway versioned migrations
- [x] Standard `ApiResponse` wrapper, Swagger/OpenAPI docs
- [x] Stateless Spring Security base config

### Day 2: Authentication and RBAC

- [x] `users` and `refresh_tokens` tables (Flyway V2)
- [x] BCrypt password hashing
- [x] JWT access token (15 min) + refresh token with rotation (7 days)
- [x] Refresh tokens stored as SHA-256 hashes, never in plain text
- [x] Role-based access control (SUPER_ADMIN, OWNER, KITCHEN, WAITER, CASHIER, CUSTOMER)
- [x] Brute-force protection: account locks for 15 minutes after 5 failed logins
- [x] Global exception handler with a consistent error format
- [x] Swagger UI with Bearer token authorization

#### 🔐 Auth API

| Method | Endpoint            | Access           |
| :----: | :------------------ | :--------------- |
| `POST` | `/api/auth/login`   | Public           |
| `POST` | `/api/auth/refresh` | Public           |
| `POST` | `/api/auth/logout`  | Public           |
| `GET`  | `/api/auth/me`      | Logged in        |
| `GET`  | `/api/admin/ping`   | SUPER_ADMIN only |

#### 🧪 Tested Scenarios

- Admin login returns 200 with tokens; a customer calling an admin route returns 403
- Missing token returns 401; wrong password returns 401
- Sixth wrong attempt returns 429 (account locked)
- Reusing an old refresh token returns 401 (rotation)

### Day 3: React frontend and role-based UI

- [x] React + Vite + TypeScript + Tailwind CSS v4 project (`tabletap-frontend`)
- [x] Axios client that attaches the JWT and silently refreshes it on 401, with one shared refresh call for parallel requests
- [x] Auth context, login page with demo-account shortcuts, logout
- [x] Protected routes with role checks, and a different sidebar for each of the 6 roles
- [x] "Access denied" page for users who open a page their role cannot use
- [x] CORS configuration driven by an environment variable (`CORS_ORIGINS`)
- [x] Demo users for every role

### Day 4: Multi-tenancy, branches, tables and QR codes

- [x] `branches` and `restaurant_tables` tables (Flyway V3), with unique constraints per branch
- [x] **Tenant isolation**: the restaurant is derived from the logged-in user in the database, never from the request. Every repository query is scoped by `restaurant_id`, and another tenant's data returns 404
- [x] Super Admin onboards a restaurant, its owner account and a default branch in one transaction
- [x] Owner manages branches and tables
- [x] QR codes generated with ZXing. The QR holds a random token (not the table id), can be regenerated to invalidate a printed code, and tables are deactivated rather than deleted
- [x] Public endpoint resolves a scanned QR to restaurant, branch and table
- [x] Frontend pages: restaurants (admin), branches, tables with QR dialog (owner), table landing page (customer)

#### Day 4 API

| Method | Endpoint | Access |
| :---: | :--- | :--- |
| `GET`, `POST` | `/api/admin/restaurants` | SUPER_ADMIN |
| `GET`, `POST` | `/api/owner/branches` | OWNER |
| `GET`, `POST` | `/api/owner/tables` | OWNER |
| `PATCH` | `/api/owner/tables/{id}/active` | OWNER |
| `POST` | `/api/owner/tables/{id}/regenerate-qr` | OWNER |
| `GET` | `/api/owner/tables/{id}/qr` | OWNER (PNG) |
| `GET` | `/api/public/tables/{token}` | Public |

#### 🧪 Tested Scenarios

- Unauthenticated visit to any page redirects to `/login`
- Super Admin can call the admin-only API (200); Customer gets 403 from the backend
- Customer opening `/admin` is redirected to the access-denied page
- Page refresh keeps the user signed in
- Expired access token is refreshed silently and the original request is retried

---

## ⚠️ Known limitations

- Tokens are kept in `localStorage` for simplicity, which is exposed to XSS. Before production, the refresh token will move to an `httpOnly` cookie.
- Mobile layout for staff dashboards is minimal; the customer ordering screens will be mobile-first.
- Payments will run in Razorpay **test mode** only.

---

### Day 5: Menu management and image upload

- [x] `menu_categories` and `menu_items` tables (Flyway V4). Prices are `NUMERIC(10,2)` / `BigDecimal`, never floating point
- [x] Owner CRUD for categories and items, all scoped to the owner's restaurant (other tenants get 404)
- [x] "Sold out" toggle (`available`) separate from archiving (`active`), so old orders can keep referring to an item
- [x] Partial unique index: an item name is unique per category among non-archived items
- [x] **Signed direct upload to Cloudinary**: the server only signs `folder + timestamp`, the browser uploads straight to Cloudinary, and the API secret never leaves the server. The folder is `tabletap/restaurant-{id}`, so tenants cannot write into each other's folders
- [x] Public menu endpoint behind the table QR token, returning only what a customer needs
- [x] Mobile-first customer menu page with veg / non-veg marks and sold-out state
- [x] Demo menu seeded for Demo Bistro

#### Day 5 API

| Method | Endpoint | Access |
| :---: | :--- | :--- |
| `GET`, `POST`, `PUT` | `/api/owner/menu/categories` | OWNER |
| `PATCH` | `/api/owner/menu/categories/{id}/active` | OWNER |
| `GET`, `POST` | `/api/owner/menu/items` | OWNER |
| `PUT`, `DELETE` | `/api/owner/menu/items/{id}` | OWNER (delete archives) |
| `PATCH` | `/api/owner/menu/items/{id}/available` | OWNER |
| `POST` | `/api/owner/uploads/signature` | OWNER |
| `GET` | `/api/public/menu/{token}` | Public |

> **Known limitation:** one menu per restaurant, shared by all branches. Branch-wise menus and pricing are on the roadmap.

## 🗺️ Roadmap

- [x] User authentication and authorization
- [x] Frontend: React login and role-based layout
- [x] Restaurant and branch management
- [x] QR code and table management
- [ ] Menu management
- [ ] Online food ordering
- [ ] Payment integration (Razorpay test mode)
- [ ] Real-time Kitchen Display System
- [ ] Invoice generation
- [ ] Restaurant dashboard and analytics
- [ ] Inventory management
- [ ] AI-based sales forecasting
- [ ] Cloud deployment

---

## 🎯 Project Goal

Build a complete, scalable, production-quality restaurant management platform using modern Java and web technologies.

<p align="center">
  <strong>🍽️ TableTap: Scan. Order. Enjoy.</strong>
</p>
