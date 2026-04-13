# RentSync – Kost Payment & Issue Tracker

**Bahasa / Language:** [Indonesia](#indonesia) | [English](#english)

---

<a name="indonesia"></a>
# 🇮🇩 Indonesia

## Latar Belakang

RentSync terinspirasi dari masalah nyata yang sering terjadi di lingkungan kost-kostan di Indonesia.

Masalah utama:
- Ketidakjelasan status pembayaran
- Lambatnya penanganan laporan kerusakan
- Komunikasi tidak terstruktur (WhatsApp tanpa histori)

Solusi:
RentSync menyediakan dashboard terpusat dengan sistem tracking berbasis status dan role.

---

## ✨ Fitur Utama

### Owner
- Melihat semua kamar
- Mengubah status pembayaran (paid / pending / late)
- Mengelola laporan maintenance
- Update status laporan (pending → progress → done)

### Tenant
- Memesan kamar
- Melihat status pembayaran
- Mengirim laporan kerusakan
- Tracking histori laporan

---

## 🧭 Alur Aplikasi

```
User membuka aplikasi
        ↓
Cek session (NextAuth)
        ↓
Login jika belum
        ↓
Redirect berdasarkan role
        ↓
Dashboard (Owner / Tenant)
```

---

## ⚙️ Tech Stack

- Next.js 15 (App Router)
- NextAuth.js
- Supabase (PostgreSQL)
- Tailwind CSS
- TypeScript
- react-hook-form + zod
- DOMPurify

---

## 📁 Struktur Folder

```
rentsync/
├── src/
│   ├── app/
│   ├── hooks/
│   ├── lib/
│   └── middleware.ts
```

---

## 🚀 Instalasi

```bash
git clone https://github.com/username/rentsync.git
cd rentsync
npm install
npm run dev
```

---

## 🔐 Environment Variables

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_secret

NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
```

---

## 🗄️ Database Schema

```sql
create table rentsy (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  tenant_name text not null,
  room_number text not null,
  status text not null,
  description text,
  created_at timestamp default now(),
  updated_at timestamp default now()
);
```

---

## 👤 Demo Account

| Role | Username | Password |
|------|---------|----------|
| Owner | owner | owner123 |
| Tenant | tenant | tenant123 |

---

## 📌 Status Rules

| Type | Status |
|------|--------|
| payment | paid, pending, late |
| report | pending, progress, done |
| room | booked |

---

## 📄 License

MIT License

---

<a name="english"></a>
# 🇬🇧 English

## Background

RentSync is a simple boarding house management system.

---

## Features

- Payment tracking
- Issue reporting
- Role-based access

---

## Installation

```bash
npm install
npm run dev
```

---

## License

MIT

