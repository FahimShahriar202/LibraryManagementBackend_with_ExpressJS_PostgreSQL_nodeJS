# Library Management System API

A modular REST API for managing a library's books, with user registration, login and role-based access. Built with **Node.js, Express 5, TypeScript and PostgreSQL** using raw SQL and the native `pg` driver (no ORM).

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Schema](#database-schema)
- [Authentication](#authentication)
- [API Endpoints](#api-endpoints)
- [Error Handling](#error-handling)
- [Known Limitations and Future Improvements](#known-limitations-and-future-improvements)

---

## Features

- User registration and login
- Password hashing with `bcryptjs`
- JWT authentication (tokens expire after 1 day)
- Role-based access control (`admin` and `member`)
- Book management: add, list (with search), update and delete
- Case-insensitive search on a book's title or description
- Parameterized SQL queries to prevent SQL injection
- Centralized error handling and a 404 handler for unknown routes
- Database tables are created automatically when the server starts

---

## Tech Stack

| Technology | Purpose |
| :--- | :--- |
| Node.js | Runtime |
| Express 5 | Web framework |
| TypeScript | Typed JavaScript |
| PostgreSQL | Database (can be hosted on Neon) |
| `pg` | PostgreSQL driver using `Pool` |
| `bcryptjs` | Password hashing |
| `jsonwebtoken` | Creating and verifying JWTs |
| `dotenv` | Loading environment variables |
| `cors` | Cross-origin requests |
| `tsx` | Running TypeScript with auto-restart in development |

---

## Project Structure

The project follows a feature-based (modular) layout. Each feature has its own route, controller, service and interface file.

```text
.
├── .env
├── package.json
├── tsconfig.json
└── src/
    ├── app.ts                    # Express app, middleware, route mounting
    ├── server.ts                 # Connects to DB, creates tables, starts the server
    ├── config/
    │   ├── index.ts              # Reads environment variables
    │   ├── db.ts                 # PostgreSQL connection pool
    │   └── initDb.ts             # Creates the tables
    ├── middlewares/
    │   ├── auth.middleware.ts    # verifyToken, authorizedRoles
    │   └── globalErrorHandler.ts # Central error handler
    ├── modules/
    │   ├── auth/
    │   │   ├── auth.routes.ts
    │   │   ├── auth.controller.ts
    │   │   ├── auth.service.ts
    │   │   └── auth.interface.ts
    │   └── books/
    │       ├── book.routes.ts
    │       ├── book.controller.ts
    │       ├── book.service.ts
    │       └── book.interface.ts
    ├── types/
    │   └── express.d.ts          # Adds `user` to Express's Request type
    └── utils/
        ├── jwtHelpers.ts         # generateToken, verifyToken
        └── passwordHelpers.ts    # hashPassword, compareHash
```

**Request flow:** `route` → `middleware` (auth) → `controller` → `service` → `database`

---

## Getting Started

### Prerequisites

- Node.js (LTS version)
- A PostgreSQL database (a free [Neon](https://neon.com) database works well)

### Installation

1. Clone the repository and move into the folder:
   ```bash
   git clone <your-repo-url>
   cd library_project
   ```

2. Install the dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the project root (see [Environment Variables](#environment-variables)).

4. Start the development server:
   ```bash
   npm run dev
   ```

If everything is set up correctly, the terminal shows the database connection time, `Database table Created !!!`, and `Server is running on port: <PORT>`.

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Runs `src/server.ts` with `tsx watch` (restarts on every file change) |

---

## Environment Variables

Create a `.env` file in the project root:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require
JWT_SECRET=your_long_random_secret_here
```

| Variable | Description |
| :--- | :--- |
| `PORT` | Port the server listens on |
| `NODE_ENV` | `development` or `production` |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret used to sign and verify tokens. Use a long, random value |

> Never commit your `.env` file. Make sure it is listed in `.gitignore`.

---

## Database Schema

The tables are created automatically by `initDatabase()` when the server starts.

### `users`

| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `SERIAL` | Primary key |
| `name` | `VARCHAR(100)` | Not null |
| `email` | `VARCHAR(150)` | Unique, not null |
| `password` | `VARCHAR(255)` | Not null (stored as a bcrypt hash) |
| `role` | `VARCHAR(25)` | Must be `admin` or `member`, default `member` |

### `books`

| Column | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `SERIAL` | Primary key |
| `title` | `VARCHAR(100)` | Not null |
| `description` | `VARCHAR(255)` | Not null |
| `author` | `VARCHAR(150)` | Not null |
| `isbn` | `VARCHAR(50)` | Unique, not null |
| `total_copies` | `INT` | Not null, must be 0 or more |
| `available_copies` | `INT` | Not null, must be 0 or more |
| `created_at` | `TIMESTAMP` | Default: current time |

---

## Authentication

Protected routes need a JWT in the `Authorization` header:

```
Authorization: Bearer <JWT_TOKEN>
```

- The token is returned by the login endpoint and expires after **1 day**.
- The token payload contains `id`, `email` and `role`.
- After the token is verified, the decoded payload is saved on `req.user`.
- A missing, malformed, invalid or expired token returns `401`.
- A valid token with a role that is not allowed returns `403`.

---

## API Endpoints

Base URL (local): `http://localhost:<PORT>`

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| POST | `/api/auth/register` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Log in and receive a token |
| POST | `/api/book` | Public (see limitations) | Add a book |
| GET | `/api/book` | `admin`, `member` | List books, with optional search |
| PATCH | `/api/book/:id` | Public (see limitations) | Update a book |
| DELETE | `/api/book/:id` | Public (see limitations) | Delete a book |

---

### Auth Module

#### Register

`POST /api/auth/register`

**Request body**
```json
{
  "name": "Rahim Uddin",
  "email": "rahim@example.com",
  "password": "securePassword123",
  "role": "member"
}
```

`role` must be `admin` or `member`. If it is left out, the database default `member` is used.

**Response** `201 Created`
```json
{
  "message": "User Registered Successfully",
  "data": {
    "id": 1,
    "name": "Rahim Uddin",
    "email": "rahim@example.com",
    "role": "member"
  }
}
```

The password is hashed with bcrypt (10 salt rounds) and is never returned.

---

#### Login

`POST /api/auth/login`

**Request body**
```json
{
  "email": "rahim@example.com",
  "password": "securePassword123"
}
```

**Response** `200 OK`
```json
{
  "message": "User Logged in Successfully",
  "data": {
    "user": {
      "id": 1,
      "name": "Rahim Uddin",
      "email": "rahim@example.com",
      "role": "member"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

A wrong email or password returns `401`. The same message is used for both cases.

---

### Book Module

#### Add a Book

`POST /api/book`

**Request body**
```json
{
  "title": "Clean Code",
  "description": "A handbook of agile software craftsmanship.",
  "author": "Robert C. Martin",
  "isbn": "978-0132350884",
  "total_copies": 5,
  "available_copies": 5
}
```

**Response** `201 Created`
```json
{
  "message": "Book Created Successfully",
  "data": {
    "id": 1,
    "title": "Clean Code",
    "description": "A handbook of agile software craftsmanship.",
    "author": "Robert C. Martin",
    "isbn": "978-0132350884",
    "total_copies": 5,
    "available_copies": 5,
    "created_at": "2026-12-07T09:00:00.000Z"
  }
}
```

---

#### Get Books (with optional search)

`GET /api/book`
`GET /api/book?search=clean`

**Access:** `admin` or `member` (token required)

**Query parameter**

| Parameter | Description |
| :--- | :--- |
| `search` (optional) | Case-insensitive partial match on `title` or `description`. When left out, all books are returned |

**Headers**
```
Authorization: Bearer <JWT_TOKEN>
```

**Response**
```json
{
  "message": "Book Retrieved Successfully",
  "data": [
    {
      "id": 1,
      "title": "Clean Code",
      "description": "A handbook of agile software craftsmanship.",
      "author": "Robert C. Martin",
      "isbn": "978-0132350884",
      "total_copies": 5,
      "available_copies": 5,
      "created_at": "2026-12-07T09:00:00.000Z"
    }
  ]
}
```

---

#### Update a Book

`PATCH /api/book/:id`

Send only the fields you want to change. Fields that are left out keep their current value.

**Request body** (any of the following)
```json
{
  "title": "Clean Code (2nd Edition)",
  "available_copies": 4
}
```

Updatable fields: `title`, `description`, `author`, `isbn`, `total_copies`, `available_copies`.

**Response**
```json
{
  "message": "Book Updated Successfully",
  "data": {
    "id": 1,
    "title": "Clean Code (2nd Edition)",
    "description": "A handbook of agile software craftsmanship.",
    "author": "Robert C. Martin",
    "isbn": "978-0132350884",
    "total_copies": 5,
    "available_copies": 4,
    "created_at": "2026-12-07T09:00:00.000Z"
  }
}
```

---

#### Delete a Book

`DELETE /api/book/:id`

**Response**
```json
{
  "message": "Book Deleted Successfully",
  "data": []
}
```

---

## Error Handling

- Errors thrown inside the app are passed to `globalErrorHandler`, which replies with the error's `statusCode` (default `500`) and its message.
- Unknown routes return `404` with the message `Error 404 Page <url> Not Found`.
- Book and register controllers catch their own errors and reply with `500`:
  ```json
  {
    "message": "Error, Something went wrong !!!",
    "data": "<error message>"
  }
  ```

| Status | Meaning |
| :--- | :--- |
| `200` / `201` | Success |
| `401` | Missing, invalid or expired token, or wrong login credentials |
| `403` | Valid token but the role is not allowed |
| `404` | Route not found |
| `500` | Unexpected server or database error |

---

## Known Limitations and Future Improvements

- **Borrowing is not built yet.** The original plan includes a borrow feature to record who borrowed which book. It needs a `borrows` table and its own module.
- **Protect the book write routes.** `POST`, `PATCH` and `DELETE` on `/api/book` have no auth middleware yet. They should use `verifyToken` and `authorizedRoles("admin")`.
- **Handle more cases in the update and delete routes.** They do not return `404` for a book that doesn't exist.
- **Use more accurate status codes.** For example, `GET`, `PATCH` and `DELETE` should return `200` instead of `201`, and a duplicate email on register should return `409`.
- **Validate request bodies.** Add input validation (for example with Zod) before data reaches the database.
- **Make the token lifetime configurable.** It is currently fixed at `1d` in `jwtHelpers.ts`.
- **Review the CORS setting.** The allowed origin should be `http://localhost:3000` (without the trailing slash) to match browser requests.
- **Add tests and deployment.** Automated tests and a hosted deployment are not set up yet.