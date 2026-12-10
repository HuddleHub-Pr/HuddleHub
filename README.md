# HuddleHub

Monorepo gồm **Frontend (`client/` — Next.js 16)** và **Backend (`server/` — NestJS 12)** sử dụng PostgreSQL, MongoDB, Redis, Socket.IO và WebRTC.

---

## Yêu cầu hệ thống

- **Node.js** `>= 22` (đi kèm `npm`)
- **Docker** & **Docker Compose** (Docker Desktop trên Windows/macOS)

---

## Hướng dẫn Setup Local (dưới 10 phút)

### 1. Clone repo & cấu hình biến môi trường

```bash
git clone https://github.com/HuddleHub-Pr/HuddleHub.git
cd HuddleHub
```

Tạo file `.env` từ file mẫu cho cả **Backend** và **Frontend** (Windows PowerShell hoặc Git Bash):

```bash
# Backend
cp server/.env.example server/.env

# Frontend
cp client/.env.example client/.env
```

> Lưu ý: Kiểm tra lại `server/.env` và `client/.env` đảm bảo khớp port (`PORT=3001` ↔ `NEXT_PUBLIC_API_URL=http://localhost:3001/api`, `NEXT_PUBLIC_SOCKET_URL=http://localhost:3001`, `CLIENT_URL=http://localhost:3000`).

---

### 2. Khởi chạy toàn bộ dịch vụ dữ liệu bằng 1 lệnh (có kiểm tra sẵn sàng)

Từ thư mục gốc `HuddleHub/`:

```bash
docker compose -f server/docker-compose.yml up -d --wait
```

Hoặc từ bên trong `server/`:

```bash
npm run infra:up
```

Cờ `--wait` sẽ tự động đợi **PostgreSQL**, **Redis**, và **MongoDB** vượt qua `healthcheck` (`healthy`) trước khi trả về prompt. Kiểm tra lại trạng thái bằng:

```bash
docker compose -f server/docker-compose.yml ps
```

---

### 3. Cài dependencies & tạo RSA keys cho Backend

```bash
cd server
npm install
npm run gen:keys
npm run start:dev
```

- Lệnh `npm run gen:keys` tạo cặp khóa RSA-2048 (`RS256`) trong `server/keys/*.pem` (đã được `.gitignore` loại trừ).
- Backend chạy tại `http://localhost:3001` và Swagger UI tại **`http://localhost:3001/docs`**.

---

### 4. Cài dependencies & chạy Frontend

Mở terminal mới tại thư mục gốc `HuddleHub/`:

```bash
cd client
npm install
npm run dev
```

Frontend chạy tại **`http://localhost:3000`**.

---

## Bảng tổng hợp dịch vụ Local

| Dịch vụ | URL / Kết nối | Tài khoản mặc định (`.env.example`) |
| :--- | :--- | :--- |
| **Frontend (Next.js)** | http://localhost:3000 | — |
| **Backend API (NestJS)** | http://localhost:3001 | — |
| **Swagger API Docs** | http://localhost:3001/docs | — |
| **PostgreSQL** | `localhost:5432` (DB: `huddlehub`) | `postgres` / `postgres` |
| **pgAdmin** | http://localhost:5050 | `admin@gmail.com` / `admin` |
| **MongoDB** | `localhost:27017` (DB: `huddlehub`) | `root` / `your_mongo_password` |
| **Mongo Express** | http://localhost:8081 | `admin` / `admin` |
| **Redis** | `localhost:6379` | password trong `REDIS_PASSWORD` |

---

## Lệnh hữu ích khác

```bash
# Tắt toàn bộ container dữ liệu (giữ nguyên volume dữ liệu)
docker compose -f server/docker-compose.yml down

# Chạy kiểm tra chất lượng Backend
cd server && npm run lint && npm test && npm run build

# Chạy kiểm tra chất lượng Frontend
cd client && npm run lint && npx next typegen && npm run build
```
