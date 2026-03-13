# Scalable REST API with Authentication, RBAC, and Task CRUD

This repository implements the internship assignment end-to-end:
- Secure backend API with JWT authentication and role-based access
- Task CRUD module as secondary entity
- API versioning, validation, centralized error handling, Swagger docs, and Postman collection
- Basic frontend UI to register/login and interact with protected task APIs

## Project Structure

```text
backend/
  api/
    src/
      config/
      controllers/
      middlewares/
      models/
      routes/
      docs/
      utils/
      app.js
      server.js
    .env.example
    package.json
  web/
    index.html
    styles.css
    app.js
    package.json
```

## Tech Stack

- Backend: Node.js, Express, MongoDB (Mongoose), JWT, bcryptjs, zod
- Security: helmet, CORS, rate limit
- API docs: Swagger (`/api-docs`) and Postman collection
- Frontend: Vanilla JS + Fetch API

## Database Schema

### User
- `name`: String, required
- `email`: String, required, unique
- `password`: String, required (hashed)
- `role`: Enum (`user`, `admin`)
- `createdAt`, `updatedAt`

### Task
- `title`: String, required
- `description`: String
- `status`: Enum (`todo`, `in_progress`, `done`)
- `owner`: ObjectId reference to `User`
- `createdAt`, `updatedAt`

## Backend Setup

1. Install dependencies:
```bash
cd api
npm install
```

2. Create `.env` from template:
```bash
cp .env.example .env
```

3. Update `.env` values:
- `MONGODB_URI`
- `JWT_SECRET`
- `CORS_ORIGIN` (for frontend URL)

4. Run backend:
```bash
npm run dev
```

Backend runs at `http://localhost:5050`.

## Frontend Setup

1. Install dependencies:
```bash
cd web
npm install
```

2. Run frontend:
```bash
npm start
```

Frontend runs at `http://localhost:5500`.

## API Versioning

All API routes are namespaced under:
- `/api/v1/auth`
- `/api/v1/tasks`

## Main Endpoints

### Auth
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/profile` (protected)
- `GET /api/v1/auth/admin-panel` (protected, admin only)

### Tasks
- `POST /api/v1/tasks` (protected)
- `GET /api/v1/tasks` (protected, admin sees all; user sees own)
- `GET /api/v1/tasks/:id` (protected, owner/admin)
- `PUT /api/v1/tasks/:id` (protected, owner/admin)
- `DELETE /api/v1/tasks/:id` (protected, owner/admin)

## API Documentation

- Swagger UI: `http://localhost:5050/api-docs`
- Postman collection: `api/src/docs/pyramid-assignment.postman_collection.json`

## Security Notes

- Password hashing using `bcryptjs`
- JWT authentication for protected routes
- Role-based authorization middleware
- Input validation with `zod`
- Secure headers via `helmet`
- Basic request rate limiting
- Consistent centralized error responses

## Scalability Notes

This project is structured to scale horizontally and functionally:
- **Modular architecture**: controllers, routes, models, middlewares are split for easy feature growth.
- **Versioned API**: `/api/v1` allows non-breaking rollout of future versions.
- **Horizontal scaling**: stateless JWT-based auth supports multiple app instances behind a load balancer.
- **Cache opportunities**: task listing and profile endpoints can be moved behind Redis caching.
- **Service decomposition path**: auth and task modules can be extracted into microservices with an API gateway.
- **Operational readiness**: add structured logging, centralized monitoring, and container orchestration for production.

## Submission Deliverables Coverage

- Backend with auth + RBAC + CRUD: implemented
- API docs (Swagger + Postman): implemented
- Basic frontend integration: implemented
- README with setup and scalability note: implemented
