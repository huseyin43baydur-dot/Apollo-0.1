# 🚀 Apollo-0.1 - Advanced Mobile AI Assistant

Apollo-0.1 is a comprehensive advanced mobile assistant application powered by **Anthropic Claude AI**, featuring a 2D animated avatar, 20+ language support, and full legal compliance.

## ✨ Features

### 🎭 Advanced Avatar System
- **2D Animated Avatar** with full body (head, eyes, arms, legs)
- **Lip-sync animation** synchronized with speech
- **Face tracking** - Avatar follows user movements via camera
- **Unique gestures** per avatar type (Default, Professional, Casual, Futuristic, Anime)
- **Adaptive learning** - Improves based on user interactions
- **Real-time animations**: blinking, breathing, head tilt, body sway

### 🌍 Multi-Language Support (21 Languages)
Turkish 🇹🇷 | English 🇺🇸 | Arabic 🇸🇦 | German 🇩🇪 | French 🇫🇷 | Spanish 🇪🇸 | Italian 🇮🇹 | Japanese 🇯🇵 | Chinese 🇨🇳 | Korean 🇰🇷 | Russian 🇷🇺 | Portuguese 🇧🇷 | Hindi 🇮🇳 | Vietnamese 🇻🇳 | Thai 🇹🇭 | Polish 🇵🇱 | Dutch 🇳🇱 | Swedish 🇸🇪 | Norwegian 🇳🇴 | Danish 🇩🇰 | Greek 🇬🇷

### 🔐 Legal & Compliance Framework
- **🇹🇷 KVKK** - Turkish Personal Data Protection Law
- **🇪🇺 GDPR** - EU General Data Protection Regulation
- **🇺🇸 CCPA** - California Consumer Privacy Act
- **Multi-step consent system** with digital signature tracking
- **Data export** (GDPR Article 20)
- **Data deletion** requests with 30-day processing
- **Encryption** - AES-256-GCM end-to-end

### 🛡️ Security
- JWT authentication with refresh tokens
- Two-Factor Authentication (2FA / TOTP)
- Admin approval system for new users
- Rate limiting and DDoS protection
- Comprehensive audit logging

### 💬 AI Chat
- **Anthropic Claude** integration (unlimited API calls)
- Unlimited conversation history (encrypted storage)
- Multi-language conversations
- Real-time translation
- Language auto-detection

### 👑 Admin Panel
- Dashboard with statistics
- User management (approve, suspend, activate)
- Role management
- Audit logs
- Data deletion request processing

---

## 📁 Project Structure

```
Apollo-0.1/
├── backend/                 # Node.js + Express API
│   ├── src/
│   │   ├── config/         # Database, Logger
│   │   ├── middleware/     # Auth, Compliance
│   │   ├── routes/         # API endpoints
│   │   └── services/       # Claude AI, Encryption, 2FA
│   ├── package.json
│   └── .env.example
├── mobile/                  # React Native App
│   ├── src/
│   │   ├── components/     # Avatar, Chat components
│   │   ├── contexts/       # Auth, Language, Avatar state
│   │   ├── i18n/           # 21 language translations
│   │   ├── navigation/     # App navigation
│   │   ├── screens/        # All app screens
│   │   └── services/       # API, Storage
│   ├── App.tsx
│   └── package.json
└── docs/                    # Documentation
    ├── API.md               # API documentation
    ├── privacy_policy.md    # Privacy policy (TR/EN)
    ├── user_agreement.md    # User agreement (TR/EN)
    ├── kvkk.md              # KVKK compliance
    ├── gdpr.md              # GDPR compliance
    └── ccpa.md              # CCPA compliance
```

---

## 🚀 Getting Started

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your API keys
npm run dev
```

**Required environment variables:**
- `ANTHROPIC_API_KEY` - Your Anthropic Claude API key
- `JWT_SECRET` - Secure random string for JWT
- `ENCRYPTION_KEY` - 32-character encryption key
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` - Admin credentials

### Mobile Setup

```bash
cd mobile
npm install
npx react-native run-android  # or run-ios
```

---

## 🔑 Default Admin Login

After starting the backend, use these credentials:
- **Email:** `admin@apollo.app` (or as set in .env)
- **Password:** `Apollo@Admin2024!` (or as set in .env)

> ⚠️ **Important:** Change the admin password in production!

---

## 📱 Mobile App Screens

1. **Splash** - Animated loading screen
2. **Onboarding** - Feature introduction slides
3. **Auth** - Login / Register
4. **Two-Factor** - 2FA verification
5. **Legal Agreement** - KVKK/GDPR/CCPA consent
6. **Permissions** - Device permission management
7. **Home** - Main dashboard with avatar preview
8. **Chat** - AI conversation with avatar animation
9. **Avatar** - Customize avatar appearance & behavior
10. **Settings** - Profile, security, privacy settings
11. **Language** - Select from 21 supported languages
12. **Admin** - Admin dashboard (admin users only)

---

## 🔌 API Endpoints

See [docs/API.md](docs/API.md) for complete API documentation.

**Base URL:** `http://localhost:3000/api`

Key endpoints:
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `POST /api/chat/conversations/:id/messages` - Send message to Claude
- `GET /api/compliance/agreements/status` - Check legal agreement status
- `GET /api/compliance/gdpr/export` - Export user data (GDPR)
- `GET /api/admin/dashboard` - Admin statistics

---

## ⚖️ Legal Compliance

| Regulation | Status | Coverage |
|------------|--------|----------|
| KVKK (Turkey) | ✅ Compliant | Full |
| GDPR (EU) | ✅ Compliant | Full |
| CCPA (California) | ✅ Compliant | Full |
| Data Encryption | ✅ AES-256-GCM | All data |
| Audit Logging | ✅ Enabled | All actions |
| 2FA | ✅ TOTP | Optional |

---

## 🛠️ Technology Stack

### Backend
- **Node.js** + **Express.js**
- **Anthropic Claude** API (`@anthropic-ai/sdk`)
- **better-sqlite3** - Embedded database
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **speakeasy** + **qrcode** - 2FA/TOTP
- **winston** - Logging
- **helmet** + **cors** - Security

### Mobile (React Native)
- **React Native** 0.73
- **@react-navigation** - Navigation
- **react-native-svg** - Avatar rendering
- **i18next** + **react-i18next** - Internationalization
- **axios** - HTTP client
- **AsyncStorage** - Local storage

---

## 📄 License

MIT License - See LICENSE file for details.

---

*Apollo-0.1 v0.1.0 — Powered by Anthropic Claude AI*  
*KVKK • GDPR • CCPA Compliant*
