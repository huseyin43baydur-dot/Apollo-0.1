# Apollo-0.1 API Documentation

**Version:** 0.1.0  
**Base URL:** `http://localhost:3000/api`

---

## Authentication

All protected endpoints require a Bearer token:

```
Authorization: Bearer <access_token>
```

---

## Endpoints

### Health Check

```
GET /health
```

**Response:**
```json
{
  "status": "ok",
  "version": "0.1.0",
  "name": "Apollo-0.1",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Authentication

#### Register
```
POST /api/auth/register
```
**Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "name": "Full Name",
  "language": "tr"
}
```

#### Login
```
POST /api/auth/login
```
**Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "totpToken": "123456"
}
```

#### Refresh Token
```
POST /api/auth/refresh
```

#### Logout
```
POST /api/auth/logout
```

#### Setup 2FA
```
POST /api/auth/2fa/setup
```

#### Verify 2FA
```
POST /api/auth/2fa/verify
```

---

### Chat

#### Get Conversations
```
GET /api/chat/conversations
```

#### Create Conversation
```
POST /api/chat/conversations
```

#### Get Messages
```
GET /api/chat/conversations/:id/messages
```

#### Send Message
```
POST /api/chat/conversations/:id/messages
```
**Body:**
```json
{
  "message": "Your message here",
  "language": "tr"
}
```

#### Delete Conversation
```
DELETE /api/chat/conversations/:id
```

#### Translate Text
```
POST /api/chat/translate
```
**Body:**
```json
{
  "text": "Hello world",
  "targetLanguage": "tr",
  "sourceLanguage": "en"
}
```

#### Detect Language
```
POST /api/chat/detect-language
```

---

### Users

#### Get Profile
```
GET /api/users/me
```

#### Update Profile
```
PATCH /api/users/me
```

#### Change Password
```
POST /api/users/me/change-password
```

#### Get Permissions
```
GET /api/users/me/permissions
```

#### Request Data Deletion
```
POST /api/users/me/delete-request
```

---

### Avatar

#### Get Settings
```
GET /api/avatar/settings
```

#### Update Settings
```
PATCH /api/avatar/settings
```
**Body:**
```json
{
  "avatarType": "default",
  "skinColor": "#F5CBA7",
  "hairColor": "#2C3E50",
  "eyeColor": "#2980B9",
  "clothingColor": "#3498DB",
  "animationSpeed": 1.0,
  "lipSyncEnabled": true,
  "faceTrackingEnabled": true,
  "learningEnabled": true,
  "gestureIntensity": 1.0
}
```

#### Record Interaction
```
POST /api/avatar/interaction
```

#### Get Animations
```
GET /api/avatar/animations
```

#### Get Avatar Types
```
GET /api/avatar/types
```

---

### Language

#### Get Supported Languages
```
GET /api/language/supported
```

**Response:**
```json
{
  "languages": [
    { "code": "tr", "name": "Turkish", "nativeName": "Türkçe", "flag": "🇹🇷", "rtl": false },
    { "code": "en", "name": "English", "nativeName": "English", "flag": "🇺🇸", "rtl": false },
    ...
  ],
  "total": 21
}
```

---

### Compliance

#### Get Agreements Info
```
GET /api/compliance/agreements
```

#### Get Agreement Status
```
GET /api/compliance/agreements/status
```

#### Sign Agreement
```
POST /api/compliance/agreements/sign
```
**Body:**
```json
{
  "agreementType": "privacy_policy"
}
```

#### Sign All Agreements
```
POST /api/compliance/agreements/sign-all
```

#### GDPR Data Export
```
GET /api/compliance/gdpr/export
```

---

### Admin (Admin Role Required)

#### Dashboard
```
GET /api/admin/dashboard
```

#### Get Users
```
GET /api/admin/users?page=1&limit=20
```

#### Approve User
```
POST /api/admin/users/:id/approve
```

#### Suspend User
```
POST /api/admin/users/:id/suspend
```

#### Activate User
```
POST /api/admin/users/:id/activate
```

#### Change User Role
```
PATCH /api/admin/users/:id/role
```

#### Get Audit Logs
```
GET /api/admin/logs?page=1&limit=50
```

#### Get Deletion Requests
```
GET /api/admin/deletion-requests
```

#### Process Deletion Request
```
POST /api/admin/deletion-requests/:id/process
```

---

## Error Responses

```json
{
  "error": "Error message description"
}
```

| Status Code | Description |
|-------------|-------------|
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Authentication required |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found |
| 409 | Conflict - Resource already exists |
| 429 | Too Many Requests - Rate limited |
| 500 | Internal Server Error |

---

## Rate Limits

| Endpoint | Limit |
|----------|-------|
| Global | 100 req/15min |
| Auth endpoints | 20 req/15min |
| Chat messages | 60 req/min |

---

*Apollo-0.1 API Documentation v0.1.0*
