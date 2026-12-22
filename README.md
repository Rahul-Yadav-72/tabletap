# 🍽️ TableTap

> **Scan. Order. Enjoy.**
> QR-based restaurant ordering, kitchen display and management platform.

![Java](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.0-green)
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

| Layer         | Technology                                               |
| :------------ | :------------------------------------------------------- |
| **Backend**   | Java 21, Spring Boot 4, Spring Security, Spring Data JPA |
| **Auth**      | JWT (access + refresh tokens), BCrypt                    |
| **Database**  | PostgreSQL 18, Flyway migrations                         |
| **API Docs**  | springdoc OpenAPI (Swagger UI)                           |
| **Frontend**  | React, Vite, TypeScript, Tailwind CSS (planned)          |
| **Real-time** | WebSocket (STOMP) (planned)                              |
| **Payments**  | Razorpay test mode (planned)                             |
| **DevOps**    | Docker, GitHub Actions, Vercel, Render, Neon (planned)   |

---

## 🚀 Getting Started

### Prerequisites

- Java JDK 21
- PostgreSQL 18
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

### 3. Create the local config file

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

With `seed.enabled: true`, two demo users are created on startup:
`admin@tabletap.com` (SUPER_ADMIN) and `customer@demo.com` (CUSTOMER).

### 4. Run the backend

Set `JAVA_HOME` to JDK 21, then:

```powershell
cd tabletap-backend
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local"
```

### 5. Open the API docs

http://localhost:8080/swagger-ui.html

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

---

## 🗺️ Roadmap

- [x] User authentication and authorization
- [ ] Frontend: React login and role-based layout
- [ ] Restaurant and branch management
- [ ] QR code and table management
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
