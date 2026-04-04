# Apollo-0.1 🤖

Apollo, React Native ve Node.js ile geliştirilmiş yapay zeka destekli mobil asistan uygulamasıdır. Anthropic Claude API'yi kullanarak akıllı yanıtlar sunar.

## Özellikler

- 🤖 **Avatar Sistemi** – Birden fazla avatar seçeneği ile kişiselleştirme
- 🎂 **Yaşa Göre Hizmet** – Çocuk, genç, yetişkin ve yaşlı dostu içerik filtreleme
- 💬 **Sohbet Arayüzü** – Gerçek zamanlı mesajlaşma ve konuşma geçmişi
- 📱 **Cihaz Entegrasyonu** – Kamera, galeri, kişiler ve takvim erişimi
- 🧠 **Anthropic Claude** – Güçlü yapay zeka destekli yanıtlar
- 🔐 **Kimlik Doğrulama** – JWT tabanlı güvenli oturum yönetimi

## Proje Yapısı

```
Apollo-0.1/
├── mobile/              # React Native uygulaması
│   ├── src/
│   │   ├── screens/     # Ekranlar (Chat, Avatar, Yaş, Ayarlar, Giriş)
│   │   ├── components/  # Yeniden kullanılabilir bileşenler
│   │   ├── navigation/  # Navigasyon yapılandırması
│   │   ├── services/    # API ve depolama servisleri
│   │   └── context/     # Global durum yönetimi
│   └── package.json
└── backend/             # Node.js API sunucusu
    ├── src/
    │   ├── routes/      # API rotaları
    │   ├── controllers/ # İş mantığı
    │   ├── models/      # Veritabanı modelleri
    │   ├── middleware/  # Auth middleware
    │   └── services/    # Claude entegrasyon servisi
    ├── config/          # Veritabanı yapılandırması
    ├── tests/           # Test dosyaları
    └── package.json
```

## Kurulum

### Gereksinimler

- Node.js 18+
- React Native CLI
- Android Studio / Xcode

### Backend

```bash
cd backend
npm install
cp .env.example .env
# .env dosyasını düzenleyin (ANTHROPIC_API_KEY, JWT_SECRET)
npm run dev
```

### Mobil Uygulama

```bash
cd mobile
npm install
cp .env.example .env
# .env dosyasını düzenleyin (API_BASE_URL)

# Android
npm run android

# iOS
cd ios && pod install && cd ..
npm run ios
```

## Ortam Değişkenleri

### Backend `.env`
| Değişken | Açıklama |
|---|---|
| `PORT` | Sunucu portu (varsayılan: 3000) |
| `JWT_SECRET` | JWT imza anahtarı |
| `ANTHROPIC_API_KEY` | Anthropic Claude API anahtarı |
| `DB_PATH` | SQLite veritabanı yolu |

### Mobile `.env`
| Değişken | Açıklama |
|---|---|
| `API_BASE_URL` | Backend API adresi |

## API Endpoints

### Kimlik Doğrulama
| Method | Endpoint | Açıklama |
|---|---|---|
| POST | `/api/auth/register` | Kayıt ol |
| POST | `/api/auth/login` | Giriş yap |
| GET | `/api/auth/profile` | Profil bilgisi |

### Sohbet
| Method | Endpoint | Açıklama |
|---|---|---|
| POST | `/api/chat/message` | Mesaj gönder |
| GET | `/api/chat/conversations/:userId` | Konuşma geçmişi |
| GET | `/api/chat/conversation/:id` | Konuşma detayı |
| DELETE | `/api/chat/conversation/:id` | Konuşma sil |

### Kullanıcı
| Method | Endpoint | Açıklama |
|---|---|---|
| GET | `/api/user/:userId` | Kullanıcı bilgisi |
| PUT | `/api/user/profile` | Profil güncelle |
| PUT | `/api/user/avatar` | Avatar güncelle |
| PUT | `/api/user/age` | Yaş güncelle |

## Testler

```bash
cd backend
npm test
```

## Yaş Grupları

| Yaş | Grup | İçerik |
|---|---|---|
| 4-12 | Çocuk | Basit, eğlenceli, çocuk dostu |
| 13-17 | Genç | Modern, enerjik, genç dostu |
| 18-59 | Yetişkin | Kapsamlı, detaylı |
| 60+ | Yaşlı Dostu | Net, sabırlı, büyük yazı tipi |

## Teknolojiler

**Mobil:** React Native, React Navigation, AsyncStorage, Axios  
**Backend:** Node.js, Express, better-sqlite3, Anthropic SDK, JWT, bcryptjs  
**AI:** Anthropic Claude 3.5 Sonnet
