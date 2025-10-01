# Appointment Reminder Service

Kullanıcıların randevularını yönetmelerine ve otomatik hatırlatmalar almalarına olanak tanıyan bir NestJS uygulaması.

## 📋 Özellikler

- ✅ Kullanıcı kayıt ve giriş sistemi (JWT Authentication)
- ✅ Randevu oluşturma, görüntüleme, güncelleme ve silme (CRUD)
- ✅ Otomatik hatırlatma sistemi (24 saat ve 1 saat öncesi)
- ✅ BullMQ ile asenkron job yönetimi
- ✅ Redis tabanlı queue sistemi
- ✅ Bull Board UI ile queue izleme
- ✅ Retry mekanizması (3 deneme)
- ✅ Randevu silindiğinde job iptali
- ✅ Swagger API dokümantasyonu
- ✅ Docker ile kolay kurulum
- ✅ PostgreSQL veritabanı
- ✅ TypeORM ile ORM desteği

## 🛠 Kullanılan Teknolojiler

- **Backend Framework:** NestJS
- **ORM:** TypeORM
- **Database:** PostgreSQL
- **Queue & Job Management:** BullMQ
- **Redis Client:** ioredis
- **Queue UI:** Bull Board
- **Authentication:** JWT (JSON Web Tokens)
- **Validation:** class-validator
- **API Documentation:** Swagger/OpenAPI


## 🔄 Veri Akışı

### 1. Kullanıcı Kaydı ve Girişi
```
Client → POST /auth/register → AuthController → AuthService → UsersService → DB
                                     ↓
                              JWT Token Return
```

### 2. Randevu Oluşturma
```
Client → POST /appointments → AppointmentsController → AppointmentsService
                                                              ↓
                                                    Save to PostgreSQL
                                                              ↓
                                                    Schedule Jobs in BullMQ
                                                              ↓
                                                    Return Appointment
```

### 3. Hatırlatma Job'ı Çalışması
```
BullMQ (Redis) → Scheduled Time → RemindersProcessor
                                         ↓
                                   Process Job
                                         ↓
                                   Log to Console
                                         ↓
                            (In production: Send Email/SMS)
```

### 4. Randevu Silme
```
Client → DELETE /appointments/:id → AppointmentsController → AppointmentsService
                                                                    ↓
                                                          Cancel BullMQ Jobs
                                                                    ↓
                                                          Delete from DB
```

## 🧩 Modül İlişkileri

```
AppModule
    ├── ConfigModule (Global)
    ├── TypeOrmModule (PostgreSQL)
    ├── BullModule (Redis/BullMQ)
    ├── AuthModule
    │   └── UsersModule
    ├── UsersModule
    ├── AppointmentsModule
    │   └── BullModule.registerQueue('reminders')
    ├── RemindersModule
    │   └── BullModule.registerQueue('reminders')
    └── QueueBoardModule
        └── BullModule.registerQueue('reminders')
```


## 📦 Kurulum

### Gereksinimler

- Node.js (v18+)
- Docker & Docker Compose
- Git

### Docker ile Kurulum (Önerilen)

1. Projeyi klonlayın:
```bash
git clone <repository-url>
cd AppointmentReminderService
```

2. Docker container'ları başlatın:
```bash
docker-compose up --build
```

Bu komut:
- PostgreSQL veritabanını başlatır
- Redis sunucusunu başlatır
- NestJS uygulamasını build edip başlatır

3. Uygulama şu adreslerde erişilebilir:
- **API:** http://localhost:3000
- **Swagger Dokümantasyonu:** http://localhost:3000/api
- **Bull Board (Queue UI):** http://localhost:3000/queues

### Manuel Kurulum

1. Bağımlılıkları yükleyin:
```bash
npm install
```

2. `.env` dosyasını oluşturun ve yapılandırın:
```bash
cp .env.example .env
```

3. PostgreSQL ve Redis'in çalıştığından emin olun

4. Uygulamayı başlatın:
```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

## 🔑 API Kullanımı

### Authentication

#### Kullanıcı Kaydı
```bash
POST /auth/register
Content-Type: application/json

{
  "email": "ahmet@example.com",
  "password": "password123",
  "fullName": "Ahmet Mehmet"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "ahmet@example.com",
    "fullName": "Ahmet Mehmet"
  }
}
```

#### Kullanıcı Girişi
```bash
POST /auth/login
Content-Type: application/json

{
  "email": "ahmet@example.com",
  "password": "password123"
}
```

### Appointments

#### Randevu Oluşturma
```bash
POST /appointments
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "Dişçi Kontrolü",
  "description": "Yıllık diş kontrolü",
  "appointmentDate": "2025-10-05T14:00:00Z"
}
```

**Not:** Randevu oluşturulduğunda otomatik olarak 2 hatırlatma job'ı oluşturulur:
- 24 saat önce
- 1 saat önce

#### Tüm Randevuları Görüntüleme
```bash
GET /appointments
Authorization: Bearer <access_token>
```

#### Tek Randevu Görüntüleme
```bash
GET /appointments/:id
Authorization: Bearer <access_token>
```

#### Randevu Güncelleme
```bash
PATCH /appointments/:id
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "Diş Temizliği",
  "appointmentDate": "2025-10-06T15:00:00Z"
}
```

**Not:** Tarih güncellendiğinde eski job'lar iptal edilir ve yenileri oluşturulur.

#### Randevu Silme
```bash
DELETE /appointments/:id
Authorization: Bearer <access_token>
```

**Not:** Randevu silindiğinde ilgili hatırlatma job'ları otomatik olarak iptal edilir.

## 📊 Veri Modeli

### User Entity
```typescript
{
  id: UUID
  email: string (unique)
  fullName: string
  password: string (hashed)
  createdAt: DateTime
  updatedAt: DateTime
  appointments: Appointment[]
}
```

### Appointment Entity
```typescript
{
  id: UUID
  title: string
  description: string (optional)
  appointmentDate: DateTime
  userId: UUID (foreign key)
  reminder24hJobId: string (BullMQ job ID)
  reminder1hJobId: string (BullMQ job ID)
  createdAt: DateTime
  updatedAt: DateTime
  user: User
}
```

## 🔄 Hatırlatma Sistemi

### Nasıl Çalışır?

1. **Randevu Oluşturma:** Kullanıcı randevu oluşturduğunda sistem otomatik olarak 2 delayed job oluşturur
2. **Job Zamanlama:** BullMQ job'ları randevu tarihine göre zamanlanır:
   - 24 saat öncesi: `appointmentDate - 24 hours`
   - 1 saat öncesi: `appointmentDate - 1 hour`
3. **Job Çalıştırma:** Zamanı geldiğinde job çalışır ve konsola log atar:
   ```
   [ReminderService] 24 saat kaldı → Kullanıcı: Ahmet Mehmet, Randevu: Dişçi Kontrolü
   ```
   **Gerçek Console Çıktısı:**
   ```
   [ReminderProcessor] Job 12 is now active. Attempt: 1
   [ReminderService] 1 saat kaldı → Kullanıcı: Test User, Randevu: Dişçi Kontrolü
   [ReminderProcessor] Job 12 completed successfully. Attempts: 1
   ```
4. **Retry Mekanizması:** Job başarısız olursa otomatik olarak 2 kez daha denenir (toplam 3 deneme)

### Retry Mekanizması

Her job 3 deneme hakkına sahiptir:
- 1. deneme başarısız olursa → 5 saniye sonra 2. deneme
- 2. deneme başarısız olursa → 10 saniye sonra 3. deneme (exponential backoff)
- 3. deneme de başarısız olursa → job failed durumuna geçer

## 📈 Queue Monitoring (Bull Board UI)

**Erişim:** http://localhost:3000/queues

### Bull Board'da Görülebilen Bilgiler:

#### 1. Delayed Jobs (Zamanlanmış Job'lar)
- Henüz çalışmamış, gelecekte çalışacak job'lar
- Job ID ve zamanlaması
- Ne zaman çalışacakları (scheduled time)
- Job data içeriği:
  - `userName`: Kullanıcı adı
  - `appointmentTitle`: Randevu başlığı
  - `reminderType`: "24 saat" veya "1 saat"
  - `appointmentId`: Randevu ID

#### 2. Completed Jobs (Tamamlanan Job'lar)
- Başarıyla tamamlanmış job'lar
- Return value (success, sentAt)
- Kaç denemede tamamlandığı (attempts)

#### 3. Failed Jobs (Başarısız Job'lar)
- Başarısız olan job'lar
- Error mesajları
- Retry durumu

#### 4. Active Jobs
- Şu anda çalışmakta olan job'lar

### Bull Board Kullanımı:
1. Tarayıcınızda `http://localhost:3000/queues` adresini açın
2. "reminders" queue'yu seçin
3. Delayed, Completed, Failed tab'larını inceleyin
4. Her job'a tıklayarak detaylı bilgi alın

## 🧪 Test Senaryoları

### Hızlı Test (Console Log'larını Görmek İçin)

**1. Yakın Tarihli Randevu Oluşturun:**
```bash
# Swagger UI'dan veya Postman'den
POST /auth/register
{
  "email": "test@example.com",
  "password": "test123",
  "fullName": "Test User"
}

POST /auth/login  # Token alın

POST /appointments
Authorization: Bearer <token>
{
  "title": "Dişçi Kontrolü",
  "appointmentDate": "2025-10-01T15:00:00Z"  # 1-2 saat sonrası
}
```

**2. Job'ın Çalışmasını Bekleyin (1-2 dakika)**

**3. Console Log'larını Kontrol Edin:**
```bash
docker-compose logs --tail=50 app | Select-String 'ReminderService'
```

**Göreceğiniz Çıktı:**
```
[ReminderService] 1 saat kaldı → Kullanıcı: Test User, Randevu: Dişçi Kontrolü
```

### Senaryo 1: Normal Hatırlatma (Uzun Vadeli)
```bash
# 1. Kullanıcı kaydı
POST /auth/register
{
  "email": "test@example.com",
  "password": "test123",
  "fullName": "Test User"
}

# 2. 25 saat sonrası için randevu oluştur
POST /appointments
{
  "title": "Toplantı",
  "appointmentDate": "2025-10-02T15:00:00Z"
}

# 3. Bull Board'dan job'ları kontrol et
# http://localhost:3000/queues
# Delayed tab'ında 2 job görünecek (24h ve 1h)
```

### Senaryo 2: Randevu Silme
```bash
# 1. Randevu oluştur
POST /appointments

# 2. Bull Board'dan job'ları gör

# 3. Randevuyu sil
DELETE /appointments/:id

# 4. Bull Board'dan job'ların iptal edildiğini gör
```

### Senaryo 3: Retry Mekanizması Testi

`src/reminders/reminders.processor.ts` dosyasında şu satırların yorumunu kaldırın:
```typescript
if (job.attemptsMade < 2) {
  throw new Error('Simulated failure for retry testing');
}
```

Bu job'un ilk 2 denemede başarısız olmasını ve 3. denemede başarılı olmasını simüle eder.

## 📝 Postman Collection

Proje kökünde `postman_collection.json` dosyası bulunmaktadır. Postman'e import ederek tüm endpoint'leri test edebilirsiniz.

**Import Adımları:**
1. Postman'i açın
2. Import → Upload Files
3. `postman_collection.json` dosyasını seçin
4. Collection'ı kullanmaya başlayın

**Koleksiyon İçeriği:**
- Auth → Register
- Auth → Login
- Appointments → Create
- Appointments → Get All
- Appointments → Get One
- Appointments → Update
- Appointments → Delete

## 🐳 Docker Komutları

```bash
# Container'ları başlat
docker-compose up -d

# Container'ları durdur
docker-compose down

# Logları görüntüle
docker-compose logs -f app

# Veritabanını sıfırla
docker-compose down -v
docker-compose up --build
```

## 🔧 Ortam Değişkenleri

```env
# Database
DB_HOST=postgres
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=appointment_reminder

# Redis
REDIS_HOST=redis
REDIS_PORT=6379

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h

# App
PORT=3000
NODE_ENV=development
```

## 📚 Ek Notlar

### Console Log'ları ve Job Monitoring

**Console Log Formatı:**
```
[ReminderService] {reminderType} kaldı → Kullanıcı: {userName}, Randevu: {appointmentTitle}
```

**Log'ları Görüntüleme:**
```bash
# Canlı log izleme
docker-compose logs -f app

# Son 50 satır + ReminderService filtreleme
docker-compose logs --tail=50 app | Select-String 'ReminderService'

# Tüm reminder log'ları
docker-compose logs app | Select-String 'Reminder'
```

**Bull Board UI:**
- Job'ların ne zaman çalışacağını görmek için: http://localhost:3000/queues
- Delayed tab'ında gelecek job'ları görürülür
- Completed tab'ında tamamlanan job'ları ve sonuçlarını görürülür

### Önemli Bilgiler

- **Database:** TypeORM synchronize özelliği production'da kapatılmalı
- **Timezone:** Tüm tarihler UTC formatında saklanır
- **Job Execution:** Job'lar zamanı geldiğinde otomatik çalışır ve console'a log düşer
- **Delayed Jobs:** Gelecek job'lar Bull Board'da görünür ancak console log'u zamanı gelince düşer


## 📄 Lisans

MIT License

## 👤 Geliştirici

Mesut Büyükyıldız - Appointment Reminder Service

---

## 📋 Proje Özeti

Bu proje, **NestJS, BullMQ, PostgreSQL, Redis ve Docker** teknolojilerini kullanarak geliştirilmiş eksiksiz bir randevu hatırlatma sistemidir. Tüm gereksinimler karşılanmış, test edilmiş ve Docker ile çalışır haldedir.

**Öne Çıkan Özellikler:**
- ✅ Tam CRUD API
- ✅ JWT Authentication
- ✅ Otomatik hatırlatma job'ları (24h ve 1h öncesi)
- ✅ Retry mekanizması (3 deneme)
- ✅ Bull Board UI monitoring
- ✅ Docker containerization
- ✅ Swagger API documentation
- ✅ Console logging
- ✅ Job cancellation on delete

**Not:** Bu proje case study amaçlı geliştirilmiştir.

