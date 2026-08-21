# PayFlow - PhonePe Clone React Frontend

Full-featured, responsive digital wallet and payments React frontend built for the existing PhonePe MERN backend API.

## 🚀 Stack
- **React 18** + **Vite**
- **Tailwind CSS** (Custom dark glassmorphism theme)
- **React Router DOM v6**
- **Axios** (Centralized API client with JWT Bearer auth interceptors)
- **Lucide React** icons

---

## 🛠️ Setup & Execution Instructions

### Prerequisites
- Node.js (v16+ recommended)
- Local MongoDB running on `mongodb://127.0.0.1:27017` (or updated `MONGODB_URI` in root `.env`)

### 1. Backend Setup & Seed Database
From the root repository directory (`PhonePE-MERN-BackEnd-master`):

```bash
# Install backend dependencies
npm install

# Seed test users & MPIN data into MongoDB
npm run seed

# Start Express Backend Server (runs on http://localhost:5000)
npm start
```

*Default Seed Credentials:*
- **Email:** `amit@example.com` | **Password:** `password123` | **MPIN:** `1234` | **Balance:** ₹5,000
- **Email:** `priya@example.com` | **Password:** `password123` | **MPIN:** `1234` | **Balance:** ₹3,000

---

### 2. Frontend Setup & Run
Open a second terminal window in `PhonePE-MERN-BackEnd-master/frontend`:

```bash
# Navigate to frontend folder
cd frontend

# Install frontend dependencies
npm install

# Run Vite dev server (runs on http://localhost:3000)
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) in your browser!

---

## 🌐 Endpoints Mapped to Backend API

| Feature | Frontend Route | Backend Endpoint | Method | Body / Params |
|---|---|---|---|---|
| Register | `/register` | `/api/auth/register` | `POST` | `{ name, email, phone, password }` |
| Login | `/login` | `/api/auth/login` | `POST` | `{ email, password }` |
| Profile | `/profile` | `/api/auth/profile` | `GET` | `Bearer Token` |
| Setup MPIN | `/setup-mpin` | `/api/auth/setup-mpin` | `POST` | `{ mpin }` |
| Send Money | `/send-money` | `/api/transactions/send` | `POST` | `{ receiverIdentifier, amount, mpin }` |
| Add Money | `/add-money` | `/api/wallet/add-money` | `POST` | `{ amount }` |
| Pay Bills | `/pay-bills` | `/api/wallet/pay-bill` | `POST` | `{ billerName, amount, mpin }` |
| History | `/transactions` | `/api/transactions/history` | `GET` | `Bearer Token` |

---

## 🔒 Security Features
- Automatic JWT storage in `localStorage` attached via Axios interceptor.
- Unauthenticated user redirection (`ProtectedRoute`).
- Hashed MPIN required for Send Money & Bill Payments.
- Automatic session cleanup on `401 Unauthorized`.
