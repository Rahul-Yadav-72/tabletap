# 🍽️ TableTap

> **Scan. Order. Enjoy.**  
> QR-based restaurant ordering, kitchen display and management platform.

![Java](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.0-green)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-blue)
![Status](https://img.shields.io/badge/status-in%20development-yellow)

---

## 📖 About

TableTap lets restaurant customers scan a table QR code, browse the menu, order and pay from their phone, while the kitchen and waiters receive orders in real time.

Built as a multi-tenant SaaS so many restaurants and branches can share one platform with isolated data.

---

## 🛠️ Tech Stack

| Layer         | Technology                                               |
| :------------ | :------------------------------------------------------- |
| **Backend**   | Java 21, Spring Boot 4, Spring Security, Spring Data JPA |
| **Database**  | PostgreSQL 18, Flyway migrations                         |
| **API Docs**  | springdoc OpenAPI (Swagger UI)                           |
| **Frontend**  | React, Vite, TypeScript, Tailwind CSS (planned)          |
| **Real-time** | WebSocket (STOMP) (planned)                              |
| **Payments**  | Razorpay test mode (planned)                             |
| **DevOps**    | Docker, GitHub Actions, Vercel, Render, Neon (planned)   |

---

## 🚀 Run Locally

### Prerequisites

1. Install JDK 21 and PostgreSQL.
2. Create DB user and database `tabletap`.
3. Create `tabletap-backend/src/main/resources/application-local.yml` with your DB password.
4. Set `JAVA_HOME` to JDK 21.

### Start the Application

```bash
cd tabletap-backend

.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local"
```

### API Documentation

Open the following URL in your browser:

http://localhost:8080/swagger-ui.html

---

## 📅 Progress Log

### Day 1: Foundation

- [x] Spring Boot 4 + Java 21 project (modular monolith)
- [x] PostgreSQL + Flyway versioned migrations
- [x] Standard `ApiResponse` wrapper, Swagger/OpenAPI docs
- [x] Stateless Spring Security base config
- [ ] JWT authentication + roles (next)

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

- Admin login returns 200 with tokens; customer calling an admin route returns 403
- Missing token returns 401; wrong password returns 401
- Sixth wrong attempt returns 429 (account locked)
- Reusing an old refresh token returns 401 (rotation)

---

## 🗺️ Roadmap

Auth, QR and tables, menu, ordering, payments, kitchen display, invoices, dashboard, inventory, AI forecasting, deployment.

---

<p align="center">
  <strong>🍽️ TableTap — Scan. Order. Enjoy.</strong>
</p>
