# 🍽️ TableTap

### Scan. Order. Enjoy.

A QR-based restaurant ordering and management platform where customers can scan a QR code, explore the menu, place orders, and pay directly from their phones.

Restaurants can manage orders, track kitchen activities, and handle multiple branches from one platform.

![Java](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-4.0-green)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-blue)
![Status](https://img.shields.io/badge/Status-In_Development-yellow)

---

## 📌 About the Project

**TableTap** is a smart restaurant management platform designed to make restaurant ordering faster and easier.

Here's how it works:

1. 📱 **Scan QR Code** – Customers scan the QR code placed on their table.
2. 📖 **Explore Menu** – Browse available food and drinks.
3. 🛒 **Place Order** – Select items and place an order from their phone.
4. 💳 **Make Payment** – Pay online without waiting for a waiter.
5. 👨‍🍳 **Kitchen Receives Order** – Kitchen staff receive orders in real time.
6. 📊 **Manage Restaurant** – Restaurant owners manage orders, tables, menus, and branches.

**Multi-Tenant SaaS:** Multiple restaurants can use the same platform while keeping their data separate and secure.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| Backend | Java 21, Spring Boot 4 |
| Security | Spring Security |
| ORM | Spring Data JPA |
| Database | PostgreSQL 18 |
| Database Migration | Flyway |
| API Documentation | Swagger / OpenAPI |
| Frontend | React, Vite, TypeScript, Tailwind CSS (Planned) |
| Real-Time Communication | WebSocket (STOMP) (Planned) |
| Payment Gateway | Razorpay Test Mode (Planned) |
| DevOps & Deployment | Docker, GitHub Actions, Vercel, Render, Neon (Planned) |

---

## 🚀 Getting Started

Follow these steps to run the backend project locally.

### Prerequisites

Make sure you have installed:

- Java JDK 21
- PostgreSQL 18
- Git

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd TableTap
```

### 2. Create PostgreSQL Database

Create a database named:

```sql
CREATE DATABASE tabletap;
```

Create your database user and configure the required permissions.

### 3. Configure Database

Create the following file:

`tabletap-backend/src/main/resources/application-local.yml`

Add your database configuration:

```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/tabletap
    username: your_db_username
    password: your_db_password
```

### 4. Run the Spring Boot Application

Set `JAVA_HOME` to JDK 21 and execute:

```powershell
cd tabletap-backend

.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local"
```

### 5. Open API Documentation

Once the application starts, visit:

**http://localhost:8080/swagger-ui.html**

---

## 📈 Development Progress

### Day 01 – Project Foundation

Completed:

- [x] Created Spring Boot 4 project with Java 21.
- [x] Designed a Modular Monolith architecture.
- [x] Configured PostgreSQL database.
- [x] Integrated Flyway for database migrations.
- [x] Created a standard `ApiResponse` wrapper.
- [x] Added Swagger / OpenAPI documentation.
- [x] Configured stateless Spring Security.

Next Steps:

- [ ] Implement JWT Authentication.
- [ ] Add Role-Based Access Control (RBAC).

---

## 🗺️ Project Roadmap

The following features are planned for development:

- [ ] User Authentication & Authorization
- [ ] Restaurant & Branch Management
- [ ] QR Code & Table Management
- [ ] Menu Management
- [ ] Online Food Ordering
- [ ] Payment Integration
- [ ] Real-Time Kitchen Display System
- [ ] Invoice Generation
- [ ] Restaurant Dashboard & Analytics
- [ ] Inventory Management
- [ ] AI-Based Sales Forecasting
- [ ] Cloud Deployment

---

## 🎯 Project Goal

Build a complete, scalable, and production-ready restaurant management platform using modern Java and web technologies.

**TableTap – Scan. Order. Enjoy.** 🍽️
