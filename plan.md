# Kế hoạch Dự án: Ứng dụng Họp Trực Tuyến WebRTC (MVP)

## 1. Tổng quan dự án

* **Mục tiêu:** Xây dựng nền tảng gọi video và họp trực tuyến tương tự Google Meet ở mức MVP, hỗ trợ đăng nhập/đăng ký, tham gia nhanh bằng link, cơ chế kiểm soát phòng họp cho Host (Waiting Room & Kick) và gọi nhóm thời gian thực.
* **Mô hình truyền tải Media:** WebRTC **P2P Mesh** (tối ưu cho phòng họp từ **2–4 người**), giúp nắm vững bản chất kết nối WebRTC (SDP, ICE, STUN/TURN) mà không cần vận hành Media Server phức tạp ở phiên bản đầu tiên.
* **Kiến trúc công nghệ:** Next.js (App Router) + NestJS + Multi-DB (**PostgreSQL** & **MongoDB**).

---

## 2. Phạm vi tính năng (MVP Scope)

### 2.1. Tính năng cốt lõi (v1)
1. **Đăng ký & Đăng nhập (Auth):**
   * Đăng ký bằng Email, Mật khẩu, Tên hiển thị; đăng nhập và duy trì phiên qua JWT.
   * **Người dùng đã đăng nhập (User):** Có quyền tạo phòng họp mới (trở thành **Host** của phòng đó); khi vào phòng sẽ tự động điền tên hiển thị.
   * **Khách (Guest):** Không cần tài khoản, chỉ cần mở link phòng họp và nhập tên hiển thị là có thể vào Lobby.
2. **Phòng họp nhanh:**
   * Tạo mã phòng ngẫu nhiên dễ đọc (định dạng `abc-defg-hij`).
   * Copy link chia sẻ nhanh; xác thực mã phòng tồn tại trước khi cho phép truy cập.
3. **Preview thiết bị (Lobby):**
   * Kiểm tra hình ảnh từ Camera, tín hiệu âm thanh từ Micro.
   * Chọn trạng thái bật/tắt Mic và Camera ban đầu trước khi bấm **"Tham gia ngay"** (hoặc **"Xin tham gia"**).
4. **Quyền Host: Phòng chờ duyệt (Waiting Room) & Kick thành viên:**
   * **Phòng chờ (Waiting Room):** Host vào thẳng phòng họp. Các thành viên khác (User thường hoặc Guest) sau khi bấm tham gia ở Lobby sẽ chuyển sang trạng thái chờ duyệt. Host nhận thông báo realtime và có thể bấm **Chấp nhận (Admit)** hoặc **Từ chối (Reject)**.
   * **Kick thành viên:** Trong phòng họp, Host xem được danh sách thành viên và có quyền **Đuổi (Kick)** một thành viên ra khỏi phòng ngay lập tức (ngắt kết nối WebRTC và đẩy người đó về màn hình thông báo).
5. **Gọi Video & Audio nhóm (2–4 người):**
   * Kết nối trực tiếp P2P giữa các thành viên đã được duyệt vào phòng.
   * Giao diện chia lưới (**Grid Layout**) tự động co giãn cân đối theo số người thực tế (1, 2, 3 hoặc 4 ô).
6. **Điều khiển cơ bản & Đồng bộ trạng thái:**
   * Bật/tắt Micro, bật/tắt Camera, rời phòng họp.
   * Đồng bộ trạng thái Mic/Cam theo thời gian thực tới mọi người trong phòng (hiển thị icon mic gạch chéo, hiển thị Avatar chữ cái đầu khi tắt cam).
7. **Chia sẻ màn hình (Screen Sharing):**
   * Chia sẻ toàn màn hình, cửa sổ ứng dụng hoặc tab trình duyệt.
   * Thay thế trực tiếp luồng camera hiện tại (`replaceTrack`) mà không gây ngắt kết nối hay tạo lại PeerConnection.
8. **Chat trong phòng họp:**
   * Nhắn tin văn bản thời gian thực qua WebSocket kèm tên người gửi và mốc thời gian.
   * Lưu trữ tin nhắn vào MongoDB và tải lại lịch sử tin nhắn gần nhất cho người vào phòng muộn.
9. **Đa ngôn ngữ (i18n — Tiếng Việt & Tiếng Anh):**
   * Hỗ trợ chuyển đổi trực tiếp giữa **Tiếng Việt (`vi`)** và **Tiếng Anh (`en`)** trên toàn bộ giao diện (Auth, Trang chủ, Lobby, Waiting Room, Phòng họp, thông báo lỗi) và lưu lại lựa chọn ngôn ngữ của người dùng.

### 2.2. Tạm bỏ qua ở v1 (Out of Scope)
* Phòng họp quy mô lớn (trên 5 người — cần nâng cấp lên SFU ở v2).
* Ghi hình cuộc họp (Recording).
* Xóa phông / Làm mờ nền bằng AI.
* Gửi file/hình ảnh trong khung chat.
* Host tắt mic từ xa của người khác hoặc chuyển quyền Host.

---

## 3. Kiến trúc hệ thống & Tech Stack

### 3.1. Bảng công nghệ

| Lớp hệ thống | Công nghệ sử dụng | Vai trò chính |
| :--- | :--- | :--- |
| **Frontend** | Next.js (App Router), TypeScript, Tailwind CSS, Redux Toolkit (`@reduxjs/toolkit`, `react-redux`), `next-intl` | Giao diện Auth, Lobby, Waiting Room, Grid Video, quản lý state client & đa ngôn ngữ (`vi`/`en`). |
| **WebRTC & Realtime (FE)** | Native WebRTC API, `socket.io-client` | Thu luồng media, kết nối P2P, giao tiếp Signaling, duyệt phòng & Chat. |
| **Backend** | NestJS, TypeScript, `@nestjs/websockets`, `@nestjs/platform-socket.io` | Chạy song song REST API và WebSocket Gateway. |
| **Xác thực & Validation** | `@nestjs/jwt`, `@nestjs/passport`, `bcrypt`, `class-validator` (BE), `zod` (FE) | Mã hóa mật khẩu, xác thực JWT (định danh Host), validate DTO ở NestJS và form/env ở Next.js. |
| **Primary DB (Quan hệ)** | **PostgreSQL** + **Prisma ORM** | Lưu `User` và `Room` (cần tính toàn vẹn ACID, đối chiếu `hostId`). |
| **Secondary DB (Tài liệu)** | **MongoDB** + **`@nestjs/mongoose`** | Lưu `ChatMessage` và nhật ký sự kiện phòng (tối ưu ghi liên tục). |
| **NAT Traversal** | Google STUN (miễn phí) + Metered / Cloudflare TURN | Tìm IP công cộng và chuyển tiếp dữ liệu khi gặp tường lửa/4G. |
| **Môi trường Local** | Docker & Docker Compose | Chạy đồng thời PostgreSQL và MongoDB bằng 1 lệnh. |
| **Triển khai (Deploy)** | Vercel (FE), Render/Railway (BE), Neon/Supabase (PG), MongoDB Atlas | Triển khai có sẵn HTTPS (bắt buộc cho `getUserMedia`). |

### 3.2. Sơ đồ luồng kiến trúc

```text
+-----------------------+                           +-----------------------+
|   Client A (Next.js)  | <=== WebRTC P2P Media ==> |   Client B (Next.js)  |
+-----------+-----------+   (qua STUN/TURN Server)  +-----------+-----------+
            |                                                   |
            | REST API (Auth, Room) + WebSocket (Signaling/Chat)|
            v                                                   v
+---------------------------------------------------------------------------+
|                         Backend Server (NestJS)                           |
|  +-----------------------+  +-------------------+  +-------------------+  |
|  | Auth & Rooms (REST)   |  | Signaling Gateway |  |   Chat Service    |  |
|  +-----------+-----------+  +---------+---------+  +---------+---------+  |
+--------------|------------------------|----------------------|------------+
               |                        |                      |
               v                        |                      v
     +-------------------+              |            +-------------------+
     |    PostgreSQL     | <------------+            |      MongoDB      |
     | (Users, Rooms)    |  (Kiểm tra roomCode       |  (ChatMessages)   |
     +-------------------+   & xác thực hostId)      +-------------------+
```

---

## 4. Thiết kế Cơ sở dữ liệu (Multi-DB)

Hai cơ sở dữ liệu liên kết lỏng (loose coupling) qua định danh dạng chuỗi (`roomCode` và `userId`), không sử dụng Foreign Key chéo.

### 4.1. PostgreSQL — Prisma Schema (`prisma/schema.prisma`)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id           String   @id @default(uuid())
  email        String   @unique
  fullName     String
  passwordHash String
  rooms        Room[]
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}

model Room {
  id              String   @id @default(uuid())
  roomCode        String   @unique // Định dạng: "abc-defg-hij"
  hostId          String
  host            User     @relation(fields: [hostId], references: [id], onDelete: Cascade)
  requireApproval Boolean  @default(true) // Bật/tắt chế độ Waiting Room
  isActive        Boolean  @default(true)
  createdAt       DateTime @default(now())
}
```

### 4.2. MongoDB — Mongoose Schema (`chat-message.schema.ts`)

Lưu trực tiếp `senderName` trong document để đọc lịch sử chat chỉ với 1 truy vấn duy nhất mà không cần đối chiếu sang PostgreSQL (hỗ trợ tự nhiên cho cả Guest), đồng thời dùng compound index `{ roomCode: 1, createdAt: -1 }` để tối ưu truy vấn lấy 50 tin nhắn gần nhất theo phòng.

```typescript
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ChatMessageDocument = HydratedDocument<ChatMessage>;

@Schema({ timestamps: true })
export class ChatMessage {
  @Prop({ required: true })
  roomCode: string; // Khớp với Room.roomCode bên PostgreSQL

  @Prop({ type: String, default: null })
  senderId: string | null; // User.id (UUID) nếu đã đăng nhập, null nếu là Guest

  @Prop({ required: true })
  senderName: string;

  @Prop({ required: true })
  content: string;
}

export const ChatMessageSchema = SchemaFactory.createForClass(ChatMessage);
ChatMessageSchema.index({ roomCode: 1, createdAt: -1 });
```

---

## 5. Thiết kế API & WebSocket Events

### 5.1. REST API Endpoints

| Method | Endpoint | Auth | Mô tả |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/register` | Public | Đăng ký tài khoản mới (`email`, `password`, `fullName`). |
| `POST` | `/api/auth/login` | Public | Đăng nhập, trả về `accessToken` (JWT) và thông tin user. |
| `GET` | `/api/auth/me` | JWT | Lấy thông tin user hiện tại để khôi phục phiên khi F5. |
| `POST` | `/api/rooms` | JWT | Tạo mã phòng ngẫu nhiên mới, lưu vào PostgreSQL (`hostId = user.id`), cho phép truyền tùy chọn `requireApproval` (mặc định `true`). |
| `GET` | `/api/rooms/:code` | Public | Kiểm tra phòng tồn tại, `isActive`, `requireApproval` và trả về cờ `isHost` (nếu có JWT khớp). |
| `PATCH` | `/api/rooms/:code/end` | JWT (Host) | Đóng phòng họp (`isActive = false`), chỉ Host của phòng mới có quyền gọi. |

* **Lưu ý lịch sử chat:** Không mở REST API Public; 50 tin nhắn gần nhất được Server gửi qua WebSocket (`chat-history`) ngay sau khi thành viên chính thức vào phòng chính (chặn người ở Waiting Room hoặc người bị Kick đọc lén tin nhắn).
* **Lưu trữ JWT (MVP):** Lưu `accessToken` trong `localStorage` ở Frontend, gửi qua header `Authorization: Bearer <token>` (REST) và `handshake.auth.token` (Socket.io), kèm xử lý đăng xuất sạch khi gặp `401` hoặc token hết hạn.

### 5.2. WebSocket Events (Socket.io Gateway)

**Client gửi lên Server:**
* `join-room`: `{ roomCode, displayName, isAudioEnabled, isVideoEnabled }` — Nếu là Host (hoặc phòng tắt `requireApproval`) thì vào thẳng phòng; nếu không, Server đưa vào hàng đợi Waiting Room (giới hạn tối đa 4 người trong phòng chính).
* `admit-user` *(Chỉ Host)*: `{ roomCode, targetSocketId }` — Chấp nhận người từ phòng chờ vào phòng họp chính; kiểm tra phòng chưa đủ 4 người trước khi duyệt (nếu đã đủ 4 thì báo `room-full` cho Host và giữ người chờ ở lại hàng đợi).
* `reject-user` *(Chỉ Host)*: `{ roomCode, targetSocketId }` — Từ chối yêu cầu vào phòng.
* `kick-user` *(Chỉ Host)*: `{ roomCode, targetSocketId }` — Đuổi thành viên đang trong phòng ra ngoài (chặn Host tự kick chính mình: `targetSocketId !== client.id`).
* `offer`: `{ targetSocketId, sdp }` — Gửi SDP Offer tới thành viên cụ thể (Server xác minh cả người gửi lẫn `targetSocketId` đều thuộc `participants` của cùng phòng).
* `answer`: `{ targetSocketId, sdp }` — Trả lời SDP Answer (Server xác minh cả người gửi lẫn `targetSocketId` đều thuộc `participants` của cùng phòng).
* `ice-candidate`: `{ targetSocketId, candidate }` — Gửi từng ICE Candidate (Trickle ICE; Server xác minh cả người gửi lẫn `targetSocketId` đều thuộc `participants` của cùng phòng).
* `toggle-media`: `{ roomCode, kind: 'audio' | 'video' | 'screen', enabled: boolean }` — Báo thay đổi trạng thái mic/cam/chia sẻ màn hình (Server xác minh người gửi thuộc `participants`).
* `send-message`: `{ roomCode, content }` — Gửi tin nhắn chat mới (Server xác minh người gửi thuộc `participants`, tự lấy `senderName` và `senderId` từ `RoomStateService`, không tin payload từ Client).

**Server phát xuống Client:**
* `waiting-for-approval`: Báo cho Client biết mình đang ở hàng đợi Waiting Room, chờ Host duyệt.
* `waiting-list-updated` *(Gửi riêng cho Host)*: Cập nhật danh sách những người đang chờ duyệt (kèm `socketId`, `displayName`).
* `join-approved`: Báo cho người chờ biết đã được duyệt, chuyển sang giao diện phòng họp và nhận `room-users` để bắt đầu bắt tay WebRTC.
* `join-rejected`: Báo cho người chờ biết Host đã từ chối yêu cầu.
* `kicked`: Báo cho thành viên bị đuổi biết để tự đóng kết nối media, xóa state và chuyển ra màn hình thông báo.
* `room-users`: Danh sách các thành viên đang có mặt trong phòng kèm trạng thái mic/cam của họ. Quy ước tránh Offer Collision (Glare): **người mới vào phòng** nhận `room-users` sẽ chủ động tạo `offer` gửi tới các thành viên đang có mặt; thành viên cũ chỉ nhận `offer` và trả `answer`.
* `chat-history`: `{ messages }` — Gửi 50 tin nhắn gần nhất từ MongoDB ngay khi thành viên chính thức vào phòng chính.
* `user-joined`: Thông báo có thành viên mới vào phòng chính.
* `offer` / `answer` / `ice-candidate`: Chuyển tiếp tín hiệu WebRTC kèm `fromSocketId`.
* `media-toggled`: `{ socketId, kind, enabled }` — Cập nhật icon trạng thái mic/cam/chia sẻ màn hình trên giao diện.
* `new-message`: `{ id, senderName, senderId, content, createdAt }` — Hiển thị tin nhắn mới trong khung chat.
* `user-left`: `{ socketId }` — Báo đóng `RTCPeerConnection` và xóa khung video của người vừa thoát (hoặc vừa bị kick).
* `room-full`: Thông báo phòng đã đủ giới hạn 4 người (áp dụng cho cả `join-room` và `admit-user`).

---

## 6. Cấu trúc thư mục dự án

### 6.1. Backend (`backend/` — NestJS)
```text
backend/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── prisma/                # PrismaModule & PrismaService (Global)
│   ├── auth/                  # AuthController, AuthService, JwtStrategy, JwtAuthGuard
│   ├── users/                 # UsersService
│   ├── rooms/                 # RoomsController, RoomsService (tạo & kiểm tra mã phòng)
│   ├── chat/                  # ChatModule, ChatService, ChatMessageSchema (Mongoose)
│   ├── signaling/
│   │   ├── signaling.module.ts
│   │   ├── signaling.gateway.ts   # Quản lý sự kiện Socket.io (WebRTC, Waiting Room, Kick, Chat)
│   │   └── room-state.service.ts  # Quản lý danh sách participants & waitingQueue trên RAM
│   ├── app.module.ts          # Khai báo ConfigModule, PrismaModule, MongooseModule
│   └── main.ts                # Cấu hình ValidationPipe & HTTP CORS
├── docker-compose.yml         # Chạy PostgreSQL & MongoDB local
└── .env.example
```

### 6.2. Frontend (`frontend/` — Next.js App Router)
```text
frontend/
├── messages/
│   ├── vi.json                    # Bộ từ điển Tiếng Việt
│   └── en.json                    # Bộ từ điển Tiếng Anh
└── src/
    ├── app/
    │   ├── (auth)/
    │   │   ├── login/page.tsx
    │   │   └── register/page.tsx
    │   ├── room/[code]/
    │   │   └── page.tsx           # Điều phối LobbyView -> WaitingView -> MeetingRoomView
    │   ├── layout.tsx             # Root Layout (bọc NextIntlClientProvider & StoreProvider)
    │   └── page.tsx               # Trang chủ: Tạo phòng (User) / Nhập mã phòng
    ├── components/
    │   ├── common/
    │   │   └── LanguageSwitcher.tsx # Nút chuyển đổi ngôn ngữ VI / EN
    │   ├── lobby/
    │   │   ├── LobbyView.tsx      # Preview cam/mic, nhập tên Guest
    │   │   └── WaitingView.tsx    # Màn hình chờ Host duyệt (hoặc thông báo bị từ chối/kick)
    │   └── meeting/
    │       ├── MeetingRoom.tsx    # Container phòng họp
    │       ├── VideoGrid.tsx      # Lưới video tự co giãn 1-4 ô
    │       ├── VideoTile.tsx      # Khung video từng người + trạng thái mic/cam/tên
    │       ├── ControlBar.tsx     # Nút Mic, Cam, Share Screen, Participants, Chat, Rời phòng
    │       ├── ParticipantsSidebar.tsx # Danh sách người chờ (Admit/Reject) & thành viên (Kick) cho Host
    │       └── ChatSidebar.tsx    # Khung chat thời gian thực
    ├── hooks/
    │   ├── useMediaDevices.ts     # Quản lý getUserMedia & getDisplayMedia
    │   └── useWebRTC.ts           # Quản lý RTCPeerConnection Map & Socket.io
    ├── i18n/
    │   └── request.ts             # Cấu hình next-intl đọc locale từ cookie NEXT_LOCALE (mặc định 'vi')
    ├── lib/
    │   ├── api.ts                 # Axios/Fetch client gắn sẵn JWT
    │   └── socket.ts              # Khởi tạo Socket.io client (gửi kèm JWT qua handshake.auth)
    └── store/
        ├── index.ts               # makeStore() (configureStore), export AppStore, RootState, AppDispatch
        ├── hooks.ts               # Typed hooks: useAppDispatch, useAppSelector, useAppStore
        ├── StoreProvider.tsx      # Client Component ('use client') bọc Redux <Provider>
        └── slices/
            ├── authSlice.ts       # RTK Slice: thông tin user, token, trạng thái xác thực
            └── meetingSlice.ts    # RTK Slice: metadata peers (không lưu MediaStream), waitingList, isHost, trạng thái phòng, chat
```

### 6.3. Biến môi trường cần chuẩn bị

**Backend (`.env`):**
```env
PORT=4000
FRONTEND_URL=http://localhost:3000
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/meet_db
MONGODB_URI=mongodb://localhost:27017/meet_chat
```

**Frontend (`.env.local`):**
```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000
NEXT_PUBLIC_TURN_URL=
NEXT_PUBLIC_TURN_USERNAME=
NEXT_PUBLIC_TURN_CREDENTIAL=
```

---

## 7. Lộ trình triển khai (4 tuần)

### Tuần 1: Hạ tầng Multi-DB, Auth & Quản lý phòng họp
- [ ] Khởi tạo repo (Frontend Next.js + Backend NestJS) và file `docker-compose.yml` chạy PostgreSQL + MongoDB.
- [ ] Cấu hình đồng thời **Prisma** (PostgreSQL) và **Mongoose** (MongoDB) trong `AppModule`.
- [ ] Xây dựng `AuthModule` (Đăng ký, Đăng nhập, `GET /auth/me`, JWT Guard).
- [ ] Xây dựng `RoomsModule` (`POST /rooms` tạo mã ngẫu nhiên gắn `hostId` và tùy chọn `requireApproval`, `GET /rooms/:code` xác thực phòng, `PATCH /rooms/:code/end` đóng phòng).
- [ ] Thiết lập Redux Toolkit (`makeStore`, `StoreProvider`, `authSlice`), cấu hình `next-intl` (cookie-based, `messages/vi.json`, `messages/en.json`, `LanguageSwitcher`) và dựng UI `/login`, `/register`, trang chủ trên Next.js (cho phép User tạo phòng, Guest nhập mã phòng).

### Tuần 2: Lobby, Waiting Room (Backend), Gọi 1-1 & STUN/TURN
- [ ] Xây dựng trang `/room/[code]` kiểm tra phòng hợp lệ và chờ khôi phục auth (`GET /auth/me`) trước khi kết nối socket.
- [ ] Dựng `LobbyView` (xin quyền `getUserMedia()`, hỗ trợ fallback audio-only/chỉ xem khi thiếu thiết bị hoặc bị từ chối quyền, preview cam/mic, nhập tên Guest) và `WaitingView` (màn hình chờ duyệt).
- [ ] Xây dựng `SignalingGateway` và `RoomStateService` trên NestJS: quản lý `participants` và `waitingQueue`, xác thực Host qua JWT trong `handleConnection`, xử lý `join-room`, `admit-user` (kiểm tra giới hạn 4 người ở cả hai nơi), `reject-user`, xác minh membership cho `offer`/`answer`/`ice-candidate`, dọn cả `participants` + `waitingQueue` và xóa phòng trống trong `handleDisconnect`.
- [ ] Viết hook `useWebRTC` cơ bản (quy ước người mới vào chủ động tạo `offer`, kết hợp hàng đợi `pendingCandidates` cho Trickle ICE) để Host duyệt 1 người từ Waiting Room và gọi video 1-1 thành công.
- [ ] Cấu hình STUN/TURN server trong `iceServers` và kiểm thử sớm gọi 1-1 qua 2 mạng khác nhau (Wi-Fi ↔ 4G).

### Tuần 3: Gọi nhóm Mesh (2–4 người), Quyền Kick & Điều khiển Media
- [ ] Nâng cấp `useWebRTC` dùng `useRef<Map<string, RTCPeerConnection>>` để quản lý tối đa 3 kết nối peer khác nhau (phòng 4 người).
- [ ] Hoàn thiện `ParticipantsSidebar`: hiển thị thông báo có người xin vào phòng (nút Admit/Reject) và danh sách thành viên hiện tại kèm nút **Kick** (chỉ hiển thị cho Host).
- [ ] Cài đặt sự kiện `kick-user` ở Backend (chặn Host tự kick chính mình, ép `targetSocket.leave(roomCode)`, phát `kicked` cho nạn nhân và `user-left` cho cả phòng) và xử lý dọn dẹp ở Frontend.
- [ ] Dựng `VideoGrid` tự động chia bố cục 1–4 ô, `VideoTile` và `ControlBar` (bật/tắt Mic, Cam, rời phòng, đồng bộ `toggle-media`).

### Tuần 4: Chia sẻ màn hình, Chat (MongoDB) & Deploy
- [ ] Cài đặt chia sẻ màn hình bằng `getDisplayMedia()` kết hợp `RTCRtpSender.replaceTrack()` cho toàn bộ các peer đang kết nối (giữ sender bằng `track.enabled = false` khi tắt cam; gửi đúng `screenStream` track nếu có peer mới vào trong lúc đang share; tắt lật gương trên `VideoTile` khi hiển thị màn hình chia sẻ); xử lý `onended` để tự trả về camera.
- [ ] Xây dựng `ChatModule` (Mongoose) với compound index `{ roomCode: 1, createdAt: -1 }`, lưu tin nhắn và phát 50 tin nhắn gần nhất qua sự kiện `chat-history` ngay khi thành viên vào phòng chính (xác minh membership từ `RoomStateService`).
- [ ] Tích hợp `ChatSidebar` nhận/gửi tin nhắn thời gian thực qua Socket.io.
- [ ] Deploy hạ tầng (Neon/Supabase + MongoDB Atlas + Render/Railway + Vercel), kiểm thử thực tế đa thiết bị trên môi trường production (Chrome/Safari, Wi-Fi ↔ 4G) và lưu ý xử lý cold start trên Render free tier.

---

## 8. Rủi ro kỹ thuật & Quy tắc cần lưu ý

1. **Xác thực quyền Host chặt chẽ ở Backend:** Tuyệt đối không tin cờ `isHost` gửi từ Frontend. Mọi sự kiện `admit-user`, `reject-user`, `kick-user` bắt buộc phải kiểm tra trên Server: `client.data.userId` (giải mã từ JWT trong `handshake.auth.token`) phải trùng khớp với `room.hostId` trong PostgreSQL.
2. **Xử lý trường hợp Host chưa vào phòng hoặc thoát giữa chừng:** Nếu người tham gia vào Waiting Room trước khi Host có mặt, Backend vẫn lưu họ trong `waitingQueue`; ngay khi Host kết nối vào phòng, Server tự động gửi danh sách `waitingQueue` hiện có cho Host duyệt. Nếu người đang chờ đóng tab, phải xóa họ khỏi `waitingQueue` và cập nhật lại cho Host.
3. **Lỗi SSR trên Next.js:** WebRTC API (`navigator.mediaDevices`, `RTCPeerConnection`) chỉ tồn tại trên trình duyệt. Mọi component liên quan đến media/socket bắt buộc đánh dấu `'use client'` và chỉ gọi API trong `useEffect` hoặc event handler.
4. **React Strict Mode (Dev):** Trong môi trường phát triển, `useEffect` chạy 2 lần. Bắt buộc viết hàm cleanup dọn sạch: gọi `track.stop()`, `peerConnection.close()`, và `socket.disconnect()` để tránh lỗi lặp ô video ("bóng ma") và kẹt đèn camera.
5. **CORS kép trên NestJS:** Phải khai báo CORS riêng cho cả REST API trong `main.ts` và WebSocket trong decorator `@WebSocketGateway({ cors: { ... } })`.
6. **Cô lập lỗi MongoDB:** Bọc thao tác lưu tin nhắn vào MongoDB trong khối `try/catch` tại `SignalingGateway` để đảm bảo nếu MongoDB tạm thời mất kết nối, cuộc gọi video và tin nhắn realtime vẫn chạy không bị gián đoạn.
7. **Chính sách Autoplay, Echo & HTTPS:** Thẻ `<video>` hiển thị bản thân bắt buộc gắn `muted={true}`; tất cả thẻ `<video>` cần `autoPlay` và `playsInline` cho iOS Safari. Trình duyệt chỉ cho mở cam/mic trên `localhost` hoặc `https://` (dùng `ngrok` nếu test điện thoại ở local).
8. **Redux Toolkit với WebRTC & Next.js App Router:** Tuyệt đối không lưu các đối tượng non-serializable (`MediaStream`, `RTCPeerConnection`, `Socket`) vào Redux Store (gây lỗi serializability check và re-render không cần thiết). Chỉ lưu metadata dạng JSON (`socketId`, `displayName`, trạng thái mic/cam, `waitingList`, `messages`) trong `meetingSlice`; giữ `MediaStream` và `RTCPeerConnection` trong `useRef` / React Context ở `useWebRTC` và `useMediaDevices`. Đồng thời khởi tạo store qua `makeStore()` trong `StoreProvider.tsx` thay vì dùng singleton global để tránh rò rỉ state giữa các request SSR.
9. **Tránh Offer Collision (Glare) & ICE Race Condition:** Chốt 1 chiều khởi tạo kết nối (người mới vào nhận `room-users` chủ động `createOffer`, người cũ chỉ trả `answer`). Buffer `ice-candidate` vào `pendingCandidates` theo `socketId` và chỉ gọi `addIceCandidate()` sau khi `setRemoteDescription()` hoàn tất.
10. **Khôi phục Auth trước khi vào phòng & Lưu JWT:** Tại `/room/[code]`, chờ `GET /api/auth/me` cập nhật xong `authSlice` rồi mới kết nối Socket / xác định quyền Host để tránh chớp nhầm giao diện Guest khi F5. Khi lưu JWT ở `localStorage` cho MVP, cần xử lý đăng xuất sạch khi token hết hạn (`401` hoặc lỗi auth Socket).
11. **Dọn dẹp RAM (`RoomStateService`) & Cold Start Free Tier:** Trong `handleDisconnect`, bắt buộc xóa socket khỏi cả `participants` và `waitingQueue`, đồng thời xóa hẳn entry `roomCode` khỏi Map khi phòng trống hoàn toàn để tránh memory leak. Khi deploy Backend trên Render free tier, server sẽ sleep sau 15 phút không có traffic và làm mất toàn bộ state phòng trên RAM.
12. **i18n (`next-intl`) không gắn prefix vào URL:** Dùng cấu hình cookie-based (`NEXT_LOCALE`) thay vì `/vi/...` hay `/en/...` để giữ nguyên định dạng link chia sẻ phòng `/room/[code]` khi gửi giữa các người dùng khác ngôn ngữ; đồng thời Backend chỉ trả mã lỗi/sự kiện chuẩn, Frontend tự map sang thông báo tương ứng qua `useTranslations()`.

---

## 9. Định hướng mở rộng sau MVP (Phase 2)

* **Nâng cấp kiến trúc Media lên SFU:** Chuyển từ P2P Mesh sang **LiveKit** hoặc **Mediasoup** để hỗ trợ phòng họp trên 10–50 người mà không gây quá tải CPU/băng thông máy người dùng.
* **Mở rộng quy mô Backend:** Thêm **Redis Adapter** cho Socket.io và chuyển `RoomStateService` (bao gồm cả `waitingQueue`) từ RAM sang Redis khi cần chạy nhiều instance NestJS.
* **Nâng cao trải nghiệm:** Thêm tính năng giơ tay, thả cảm xúc (reaction), Host tắt mic từ xa, làm mờ nền bằng MediaPipe và thiết lập TTL Index trên MongoDB để tự động dọn tin nhắn cũ sau 30 ngày.