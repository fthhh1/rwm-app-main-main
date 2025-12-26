# BSAT PROTOTİP 1
## Restaurant Workforce Management (RWM) Application

Complete full-stack application for managing restaurant workforce with Admin and Staff panels.

## Tech Stack

### Backend
- Node.js + Express
- TypeScript
- Prisma ORM
- PostgreSQL
- JWT Authentication
- bcrypt for password hashing

### Frontend
- Vite + React + TypeScript
- TailwindCSS
- shadcn/ui components
- React Router
- React Hook Form + Zod
- Recharts for charts
- Axios for API calls

## Project Structure

```
rwm-app/
├── backend/
│   ├── src/
│   │   ├── routes/        # API routes
│   │   ├── middleware/    # Auth middleware
│   │   ├── utils/         # Utilities
│   │   └── server.ts      # Express server
│   ├── prisma/
│   │   ├── schema.prisma  # Database schema
│   │   └── seed.ts        # Seed data
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── layouts/        # Layout components
│   │   ├── contexts/       # React contexts
│   │   ├── lib/           # Utilities
│   │   └── App.tsx        # Main app
│   └── package.json
└── README.md
```

## Prerequisites

- Node.js 18+ 
- PostgreSQL 14+
- npm or yarn

## Setup Instructions

### 1. Database Setup (Option A: Docker)

```bash
# Start PostgreSQL with Docker
docker-compose up -d
```

### 1. Database Setup (Option B: Local PostgreSQL)

Create a PostgreSQL database:
```sql
CREATE DATABASE rwm_db;
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env and set your DATABASE_URL:
# DATABASE_URL="postgresql://user:password@localhost:5432/rwm_db?schema=public"
# JWT_SECRET="your-secret-key"
# PORT=3001

# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed database
npm run prisma:seed

# Start development server
npm run dev
```

Backend will run on `http://localhost:3001`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will run on `http://localhost:5173`

## Default Login Accounts

After seeding:

**Admin:**
- Email: `admin@rwm.com`
- Password: `password123`

**Staff:**
- Email: `ahmet.yilmaz@rwm.com`
- Password: `password123`

**Muhasebe:**
- Email: `muhasebe@rwm.com`
- Password: `password123`

## Features

### Admin Panel
- **Dashboard**: Overview with KPIs, charts, and real-time stats
- **Çalışanlar (Employees)**: Manage staff, departments, roles
- **Vardiya Yönetimi (Shift Management)**: Create and assign shifts
- **İzin Yönetimi (Leave Management)**: Approve/reject leave requests
- **İş Yükü Dengesi (Labor Allocation)**: Monitor department workload
- **Anlık Takip (Real-Time Monitoring)**: Live dashboard with auto-refresh
- **Performans (Performance)**: Track employee performance metrics
- **Ayarlar (Settings)**: System configuration

### Staff Panel
- **Vardiyalarım (My Shifts)**: View assigned shifts
- **İzin Talebi (Request Leave)**: Create leave requests
- **Vardiya Takası (Shift Trading)**: Request shift swaps
- **Bildirimler (Notifications)**: View and manage notifications
- **Profilim (Profile)**: View profile and performance

## API Endpoints

### Auth
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users` - List users (admin)
- `POST /api/users` - Create user (admin)
- `GET /api/users/:id` - Get user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Departments
- `GET /api/departments` - List departments
- `POST /api/departments` - Create department
- `PUT /api/departments/:id` - Update department
- `DELETE /api/departments/:id` - Delete department

### Shifts
- `GET /api/shifts` - List shifts
- `POST /api/shifts` - Create shift
- `POST /api/shifts/:id/assign` - Assign staff to shift

### Leave Requests
- `GET /api/leave-requests` - List leave requests
- `POST /api/leave-requests` - Create leave request
- `PUT /api/leave-requests/:id/approve` - Approve
- `PUT /api/leave-requests/:id/reject` - Reject

### Swap Requests
- `GET /api/swap-requests` - List swap requests
- `POST /api/swap-requests` - Create swap request
- `PUT /api/swap-requests/:id/approve` - Approve
- `PUT /api/swap-requests/:id/reject` - Reject

### Notifications
- `GET /api/notifications` - List notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/mark-all-read` - Mark all as read

### Real-time
- `GET /api/admin/realtime/summary` - Summary stats
- `GET /api/admin/realtime/chart` - Chart data
- `GET /api/admin/realtime/department-status` - Department status
- `GET /api/admin/realtime/transfer-suggestions` - Transfer suggestions

### Performance
- `GET /api/performance` - Get performance data
- `GET /api/performance/:userId` - Get user performance

### Settings
- `GET /api/settings` - Get settings
- `PUT /api/settings` - Update settings

## Database Schema

- **User**: Employees with roles (ADMIN, MANAGER, SUPERVISOR, STAFF)
- **Department**: Departments with color coding
- **Shift**: Shifts with date, time, department
- **ShiftAssignment**: Staff assigned to shifts
- **LeaveRequest**: Leave requests with approval workflow
- **SwapRequest**: Shift swap requests
- **Notification**: User notifications
- **PerformanceSnapshot**: Performance metrics
- **Settings**: System and user settings

## Development

### Backend
```bash
cd backend
npm run dev        # Start dev server with hot reload
npm run build      # Build for production
npm start          # Run production build
```

### Frontend
```bash
cd frontend
npm run dev        # Start dev server
npm run build      # Build for production
npm run preview    # Preview production build
```

## Projeyi Paylaşma (GitHub/GitLab)

### ⚡ Hızlı Başlangıç

**⭐ EN HIZLI VE GARANTİLİ YOL:** `EN_HIZLI_YOL.md` dosyasına bakın! (GitHub Desktop - 5-10 dakika)

**Alternatif:** `HIZLI_PAYLAŞIM_REHBERİ.md` dosyasına bakın!

### Detaylı Rehberler

- **`EN_HIZLI_YOL.md`** - ⚡ EN HIZLI VE GARANTİLİ YOL (GitHub Desktop - ÖNERİLEN)
- **`HIZLI_PAYLAŞIM_REHBERİ.md`** - ⭐ Pratik paylaşım yöntemi (GitHub Desktop)
- **`WEB_ÜZERİNDEN_PAYLAŞIM.md`** - 🌐 Web sitesinden direkt paylaşım (Git indirmeden)
- **`PAYLAŞIM_REHBERİ.md`** - Detaylı paylaşım rehberi
- **`GIT_KURULUM_REHBERİ.md`** - Git kurulum ve yapılandırma
- **`GIT_OLMADAN_PAYLAŞIM.md`** - Git olmadan paylaşım alternatifleri

### 1. Git Repository Oluşturma

```bash
# Proje dizininde
git init
git add .
git commit -m "Initial commit: BSAT PROTOTİP 1 - Restaurant Workforce Management"

# GitHub'da yeni bir repository oluşturun, sonra:
git remote add origin https://github.com/kullanici-adi/rwm-app.git
git branch -M main
git push -u origin main
```

### 2. Arkadaşlarınızın Projeyi İndirmesi

```bash
# Repository'yi klonlayın
git clone https://github.com/kullanici-adi/rwm-app.git
cd rwm-app

# Backend setup
cd backend
npm install
cp .env.example .env
# .env dosyasını düzenleyin (DATABASE_URL, JWT_SECRET)
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed

# Frontend setup
cd ../frontend
npm install
cp .env.example .env
# .env dosyasını düzenleyin (VITE_API_URL)

# Docker ile database başlatın (veya local PostgreSQL kullanın)
cd ..
docker-compose up -d

# Backend'i başlatın (yeni terminal)
cd backend
npm run dev

# Frontend'i başlatın (yeni terminal)
cd frontend
npm run dev
```

### 3. Önemli Notlar

- **`.env` dosyaları asla commit edilmemeli** (`.gitignore`'da zaten var)
- **`node_modules` klasörleri commit edilmemeli**
- **`uploads/` klasörü commit edilmemeli** (kullanıcı yüklenen dosyalar)
- Database şifreleri ve JWT_SECRET'ı asla paylaşmayın

### 4. Gerekli Ortam Değişkenleri

**Backend (.env):**
- `DATABASE_URL`: PostgreSQL bağlantı string'i
- `JWT_SECRET`: JWT token'lar için secret key
- `PORT`: Backend port (varsayılan: 3001)

**Frontend (.env):**
- `VITE_API_URL`: Backend API URL'i (varsayılan: http://localhost:3001)

## Production Deployment

1. Build frontend: `cd frontend && npm run build`
2. Build backend: `cd backend && npm run build`
3. Set environment variables
4. Run migrations: `npm run prisma:migrate deploy`
5. Start backend: `npm start`
6. Serve frontend build with a static server (nginx, etc.)

## Sorun Giderme

### Database bağlantı hatası
- Docker'ın çalıştığından emin olun: `docker ps`
- `.env` dosyasındaki `DATABASE_URL`'i kontrol edin
- PostgreSQL'in port 5432'de çalıştığından emin olun

### Frontend API hatası
- Backend'in çalıştığından emin olun (http://localhost:3001)
- `frontend/.env` dosyasındaki `VITE_API_URL`'i kontrol edin
- CORS hatası alıyorsanız, backend'de CORS ayarlarını kontrol edin

### Prisma hataları
- `npm run prisma:generate` çalıştırın
- `npm run prisma:migrate` çalıştırın
- Database'in çalıştığından emin olun

## License

MIT

