# User Authentication System (Spring Boot + React + PostgreSQL)

Full-stack authentication system with:
- Signup + email OTP verification
- JWT login (email or username)
- Protected dashboard
- Forgot password via OTP + reset token
- Consistent API responses and global error handling

## Tech Stack
- Backend: Spring Boot 3, Spring Security, Spring Data JPA, JWT, Java Mail
- Frontend: React (Vite, JavaScript), React Router, Axios
- Database: PostgreSQL
- Infra: Docker Compose

## Project Structure
- `backend` - Spring Boot API
- `frontend` - React UI
- `database/schema.sql` - PostgreSQL schema
- `docs/API.md` - endpoint documentation
- `docker-compose.yml` - PostgreSQL service

## Setup Instructions

### 1) Start PostgreSQL
```bash
docker compose up -d postgres
```

### 2) Backend setup
```bash
cd backend
cp .env.example .env
```
Set environment variables from `.env.example` (especially `JWT_SECRET`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM`).

Run backend:
```bash
cd backend
mvn spring-boot:run
```

Backend runs at: `http://localhost:8080`

### 3) Frontend setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

## Environment Configuration

### Backend (`backend/.env.example`)
- DB connection (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`)
- JWT (`JWT_SECRET`, `JWT_EXPIRATION_MS`)
- SMTP (`MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM`)
- OTP policy (`OTP_EXPIRATION_MINUTES`, `OTP_MAX_ATTEMPTS`, resend limits)

### Frontend (`frontend/.env.example`)
- `VITE_API_BASE_URL=http://localhost:8080`

## API Endpoints
See full docs: `docs/API.md`

## Sample Test Flow
1. Signup using `/signup` form
2. Verify OTP via `/verify-otp`
3. Login using email or username
4. Open dashboard and confirm profile details load from `/api/users/me`
5. Trigger forgot password from `/forgot-password`
6. Verify reset OTP via `/verify-reset-otp`
7. Reset password using returned reset token
8. Login again with new password

## Security Notes
- Passwords and OTPs are hashed before storage
- JWT guards protected routes
- OTP expiry, attempt limits, and resend rate-limits are enforced
- Global exception handler returns consistent response envelope

## Useful Commands
```bash
# Start DB
docker compose up -d postgres

# Stop DB
docker compose down

# Backend compile check
cd backend && mvn -DskipTests compile

# Frontend build check
cd frontend && npm run build
```
