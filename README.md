\# 🍽️ TableTap



> \*\*Scan. Order. Enjoy.\*\* QR-based restaurant ordering, kitchen display and management platform.



!\[Java](https://img.shields.io/badge/Java-21-orange)

!\[Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.0-green)

!\[PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-blue)

!\[Status](https://img.shields.io/badge/status-in%20development-yellow)



\## About

TableTap lets restaurant customers scan a table QR code, browse the menu, order and pay from

their phone, while the kitchen and waiters receive orders in real time. Built as a multi-tenant

SaaS so many restaurants and branches can share one platform with isolated data.



\## Tech Stack

| Layer | Technology |

|---|---|

| Backend | Java 21, Spring Boot 4, Spring Security, Spring Data JPA |

| Database | PostgreSQL 18, Flyway migrations |

| API Docs | springdoc OpenAPI (Swagger UI) |

| Frontend | React, Vite, TypeScript, Tailwind CSS (planned) |

| Real-time | WebSocket (STOMP) (planned) |

| Payments | Razorpay test mode (planned) |

| DevOps | Docker, GitHub Actions, Vercel, Render, Neon (planned) |



\## Run locally

1\. Install JDK 21 and PostgreSQL

2\. Create DB user and database `tabletap`

3\. Create `tabletap-backend/src/main/resources/application-local.yml` with your DB password

4\. Set `JAVA\_HOME` to JDK 21, then:



cd tabletap-backend

.\\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=local"



5\. Open http://localhost:8080/swagger-ui.html



\## Progress Log

\### Day 1: Foundation

\- \[x] Spring Boot 4 + Java 21 project (modular monolith)

\- \[x] PostgreSQL + Flyway versioned migrations

\- \[x] Standard `ApiResponse` wrapper, Swagger/OpenAPI docs

\- \[x] Stateless Spring Security base config

\- \[ ] JWT authentication + roles (next)



\## Roadmap

Auth, QR and tables, menu, ordering, payments, kitchen display, invoices, dashboard,

inventory, AI forecasting, deployment.



