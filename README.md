# ShopCore

ShopCore is a cloud-ready, multi-tenant Software as a Service (SaaS) platform designed for centralized shop management. It uses a robust multi-tenant PostgreSQL architecture that enables a Super Administrator to manage multiple independent shops from a single platform, while providing each shop owner with an isolated workspace featuring a Point of Sale (POS), inventory management, sales reporting, and business analytics.

---

## 🚀 Features

### 🛡️ Super Administrator

- Centralized dashboard for managing all shops.
- Create, update, suspend, or delete tenant shops.
- Manage platform users and access permissions.
- Override user credentials and security settings.
- Monitor platform-wide activity.

### 🏪 Shop Owner

- Shop-specific dashboard.
- Point of Sale (POS) system.
- Product & inventory management.
- Sales reporting (daily, weekly, monthly).
- User profile and account settings.

---

## 🛠️ Tech Stack

| Layer | Technology |
|--------|------------|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT, bcrypt |
| Local Development | Docker |
| Production Database | Neon PostgreSQL |

---

## 📁 Project Structure

```text
ShopCore/
├── backend/
│   ├── prisma/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   └── index.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   └── App.jsx
│   └── package.json
│
├── docker-compose.yml
└── README.md
```

---

## Default Admin Credentials

| Field    | Value                          |
|----------|--------------------------------|
| Email    | ndikumanaderick12@gmail.com    |
| Password | admin123                       |

> Credentials are seeded via `prisma/seed.ts` with a bcrypt hash — not hard-coded in application logic.


## 📋 Prerequisites

Install the following before getting started:

- Node.js (v18+)
- Docker Desktop
- Git

---

# ⚙️ Installation

## 1. Clone the repository

```bash
git clone https://github.com/yourusername/shopcore.git
cd shopcore
```

---

## 2. Start PostgreSQL

```bash
docker compose up -d
```

---

## 3. Configure Environment Variables

Create a `.env` file inside the **backend** directory.

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/shopcore_db?schema=public"

JWT_SECRET="your_secret_key"

PORT=5000
```

---

## 4. Backend Setup

```bash
cd backend

npm install

npx prisma db push

npx prisma db seed

npm run dev
```

Backend runs on:

```
http://localhost:5000
```

---

## 5. Frontend Setup

Open another terminal.

```bash
cd frontend

npm install

npm run dev
```

Frontend runs on:

```
http://localhost:5173
```

---

## 🔒 Authentication

- JWT Authentication
- Password hashing using bcrypt
- Protected routes
- Role-based authorization
- Multi-tenant data isolation

---

## 📊 Reporting

ShopCore provides:

- Daily sales reports
- Weekly sales reports
- Monthly sales reports
- Inventory insights
- Product performance analytics

---

## 🚧 Future Improvements

- Barcode scanning
- Receipt customization
- Customer management
- Supplier management
- Multi-branch support
- Online payment integration
- Email notifications
- Dashboard analytics

---

## 📄 License

This project is licensed under the MIT License.
