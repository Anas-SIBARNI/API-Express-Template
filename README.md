# API-Express: Modern RESTful Template

A clean REST API template built with **Express 5**, **TypeScript**, and **PostgreSQL**. This project follows a **Hexagonal Architecture** (Ports & Adapters) to ensure maintainability, testability, and clear separation of concerns.

---

## Key Features

-   **Hexagonal Architecture**: Domain-centric design with Ports & Adapters pattern, ensuring the business logic is fully decoupled from infrastructure.
-   **PostgreSQL with `postgres.js`**: High-performance, lightweight database driver.
-   **Authentication & RBAC**: Secure JWT-based authentication with Role-Based Access Control (RBAC).
-   **API Documentation**: Automated Swagger/OpenAPI documentation.
-   **Comprehensive Testing**: Integration testing with **Vitest** and **Supertest** using a dedicated test database.
-   **Modern Express**: Utilizing the latest Express 5 features (like improved error handling).

---

## Tech Stack

-   **Runtime**: Node.js
-   **Framework**: Express 5 (TypeScript)
-   **Database**: PostgreSQL
-   **Auth**: JWT (jsonwebtoken) & bcrypt
-   **Documentation**: Swagger UI
-   **Testing**: Vitest, Supertest
-   **Containerization**: Docker (for PostgreSQL)

---

## Project Structure

```text
src/
├── domain/                          # Core business logic (no external dependencies)
│   ├── models/User.ts               # User entity
│   ├── errors/AppError.ts           # Domain errors
│   └── types/index.ts               # Domain types (UserDTO, UserAuth)
├── application/                     # Use cases & port definitions
│   ├── ports/
│   │   ├── in/IUserService.ts       # Inbound port (service interface)
│   │   └── out/                     # Outbound ports
│   │       ├── IUserRepository.ts   # Repository interface
│   │       ├── IPasswordHasher.ts   # Password hashing interface
│   │       └── ITokenService.ts     # Token service interface
│   └── services/UserService.ts      # Application service (implements inbound port)
├── infrastructure/                  # Adapters & configuration
│   ├── adapters/
│   │   ├── in/web/                  # Inbound adapters (HTTP)
│   │   │   ├── UserController.ts    # HTTP request handler
│   │   │   ├── routes/users.ts      # Express route definitions
│   │   │   ├── middlewares/         # Auth, error handling, validation
│   │   │   └── validators/          # Zod request schemas
│   │   └── out/                     # Outbound adapters
│   │       ├── persistence/         # UserRepositoryPostgres
│   │       └── security/            # BcryptAdapter, JwtAdapter
│   ├── config/container.ts          # Composition root (dependency wiring)
│   └── types.ts                     # HTTP-specific DTOs
├── db/index.ts                      # Database connection
├── __tests__/                       # Integration tests
├── app.ts                           # Express application setup
└── index.ts                         # Entry point
```

---

## Getting Started

### 1. Clone & Install
```bash
git clone git@github.com:Anas-SIBARNI/API-Express-Template.git
cd API-Express-Template
npm i
```

### 2. Environment Setup
Copy the example environment file and adjust the values if needed:
```bash
cp .env.example .env
cp .env.example .env.test
```

### 3. Database Setup (Docker)
Start a PostgreSQL instance for development:
```bash
docker run -d \
  --name api-express \         
  -e POSTGRES_USER=api-express \
  -e POSTGRES_PASSWORD=api-express \
  -e POSTGRES_DB=api-express \
  -p 5432:5432 \
  postgres:16
```

Initialize the database schema:
```bash
docker exec -it api-express psql -U api-express -d api-express -c "
CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(50),
  email         VARCHAR(255) NOT NULL UNIQUE,
  password      VARCHAR(255) NOT NULL,
  role_level    INTEGER DEFAULT 0,
  registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);"
```

### 4. Run Development Server
```bash
npm run dev
```
The API must be available at `http://localhost:3000`.

---

## API Documentation

The interactive Swagger documentation is available at: **`http://localhost:3000/docs`**

### Core Endpoints:
-   `POST /users/register`: Register a new account.
-   `POST /users/login`: Authenticate and receive a JWT.
-   `GET /users`: List all users (Requires Token + Role Level 2).
-   `PATCH /users/:id`: Update user details (Requires Token + Role Level 2).

---

## Testing

We use a dedicated database for integration tests to ensure data isolation.

### Setup Test Database
```bash
docker run -d \
  --name api-express-test \         
  -e POSTGRES_USER=api-express-test \
  -e POSTGRES_PASSWORD=api-express-test \
  -e POSTGRES_DB=api-express-test \
  -p 5433:5432 \
  postgres:16
```

### Run Tests
```bash
npm test
```

---

## Available Scripts

| Script      | Description                                      |
| ----------- | ------------------------------------------------ |
| `npm run dev`   | Starts the development server with hot-reload.   |
| `npm test`      | Runs the test suite using Vitest.               |

---

## Security

-   **Passwords**: Hashed using `bcrypt` with configurable (`.env`) salt rounds.
-   **Authorization**: JWT tokens are used for stateless authentication.
-   **RBAC**: Middleware checks `role_level` on protected routes.
-   **Environment**: Sensitive data is managed via `.env` files.

---

by Anas SIBARNI, a student Full-Stack Developer.
