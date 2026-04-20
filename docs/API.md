# Authentication API Documentation

Base URL: `http://localhost:8080`

All responses use the structure:

```json
{
  "status": "success|error",
  "message": "human-readable message",
  "data": {}
}
```

## Auth APIs

### POST /api/auth/signup
Request:
```json
{
  "name": "John Doe",
  "username": "johndoe",
  "email": "john@example.com",
  "password": "StrongPass123",
  "dateOfBirth": "1998-04-01"
}
```

### POST /api/auth/verify-otp
Request:
```json
{
  "email": "john@example.com",
  "otp": "123456"
}
```

### POST /api/auth/resend-otp
Request:
```json
{
  "email": "john@example.com"
}
```

### POST /api/auth/login
Request:
```json
{
  "identifier": "john@example.com",
  "password": "StrongPass123"
}
```

Success `data`:
```json
{
  "token": "jwt-token",
  "expiresInMs": 86400000,
  "user": {
    "id": 1,
    "name": "John Doe",
    "username": "johndoe",
    "email": "john@example.com",
    "dateOfBirth": "1998-04-01"
  }
}
```

## Password Reset APIs

### POST /api/password/forgot
Request:
```json
{
  "email": "john@example.com"
}
```

### POST /api/password/verify-otp
Request:
```json
{
  "email": "john@example.com",
  "otp": "654321"
}
```

Success `data`:
```json
{
  "resetToken": "one-time-reset-token"
}
```

### POST /api/password/reset
Request:
```json
{
  "email": "john@example.com",
  "resetToken": "one-time-reset-token",
  "newPassword": "NewStrongPass123"
}
```

## Protected API

### GET /api/users/me
Headers:
```http
Authorization: Bearer <jwt-token>
```

Success `data`:
```json
{
  "id": 1,
  "name": "John Doe",
  "username": "johndoe",
  "email": "john@example.com",
  "dateOfBirth": "1998-04-01"
}
```

## Error Cases Covered
- Duplicate email or username
- Invalid OTP
- Expired OTP
- OTP attempt limit exceeded
- Incorrect credentials
- Unauthorized access with missing/invalid JWT
- OTP resend cooldown/rate limit exceeded
