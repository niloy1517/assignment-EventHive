# Event Management & Ticket Booking System API

A RESTful backend API built with **Node.js**, **Express**, **TypeScript**, and **PostgreSQL (NeonDB)** for managing events, user authentication, and ticket bookings with transaction-safe seat management.

## 🔗 Project Links

- **GitHub Repo (Public):** `https://github.com/niloy1517/assignment-EventHive.git`

- **Live Deployment (Public):** `https://event-hive-brown.vercel.app`

- **Interview Video 1 (Public):** `https://drive.google.com/file/d/1LStI-zljrIuNFSOg_p4FHtNc8hXptAWA/view`

- **Interview Video 2 (Public):** `https://drive.google.com/file/d/1RdQmNhHbBDc--beW6iPKIJWHMRW5uq0U/view`

---

## Tech Stack

- **Runtime & Framework:** Node.js, Express.js
- **Language:** TypeScript
- **Database:** PostgreSQL (NeonDB Serverless with Connection Pooling)
- **Validation:** Zod
- **Authentication:** JSON Web Tokens (JWT) & bcrypt

---

## Key Features

- **Role-Based Access Control (RBAC):** Separate permissions for `organizer` and `attendee` roles.
- **Flexible JWT Auth:** Accepts tokens via both `Authorization: Bearer <TOKEN>` and `Authorization: <TOKEN>`.
- **Transaction-Safe Operations:** Uses PostgreSQL transactions (`BEGIN`, `COMMIT`, `ROLLBACK`) and row-level locking (`FOR UPDATE`) to prevent overbooking and ensure data integrity.
- **Search & Filtering:** Case-insensitive partial search (`ILIKE`) across event titles and descriptions.
- **Input Sanitization & Validation:** Strict request body, params, and query validation using Zod.

---

## API Endpoints

### Authentication

| Method | Endpoint              | Access | Description                                   |
| :----- | :-------------------- | :----- | :-------------------------------------------- |
| `POST` | `/api/v1/auth/signup` | Public | Signup a new user (`organizer` or `attendee`) |
| `POST` | `/api/v1/auth/login`  | Public | Login and receive a JWT token                 |

### Events

| Method   | Endpoint             | Access            | Description                                           |
| :------- | :------------------- | :---------------- | :---------------------------------------------------- |
| `POST`   | `/api/v1/events`     | Organizer         | Create a new event                                    |
| `GET`    | `/api/v1/events`     | Public            | Get all events (supports `?search=keyword`)           |
| `GET`    | `/api/v1/events/:id` | Public            | Get single event details by ID                        |
| `PATCH`  | `/api/v1/events/:id` | Organizer (Owner) | Update event details & seat capacity                  |
| `DELETE` | `/api/v1/events/:id` | Organizer (Owner) | Delete an event (blocked if confirmed bookings exist) |

### Bookings

| Method  | Endpoint                      | Access                           | Description                                  |
| :------ | :---------------------------- | :------------------------------- | :------------------------------------------- |
| `POST`  | `/api/v1/bookings`            | Protected (Attendee / Organizer) | Book tickets for an event                    |
| `GET`   | `/api/v1/bookings`            | Protected (Authenticated User)   | View logged-in user's booking history        |
| `PATCH` | `/api/v1/bookings/:id/cancel` | Protected (Owner)                | Cancel a booking and restore available seats |

---

## Local Setup & Installation

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory and add the following variables:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL_POOLED=postgresql://user:password@ep-xyz-pooler.region.aws.neon.tech/neondb?sslmode=require
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
```

### 3. Run the Server

```bash
# Development mode
npm run dev

# Production build
npm run build
npm start
```
