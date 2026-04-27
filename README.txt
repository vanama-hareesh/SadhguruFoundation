
# LiveKit Full Project - Setup Complete

## Project Structure

```
livekit-full-project/
├── backend/
│   ├── livekit-backend.csproj
│   └── Program.cs          # Token API with CORS
└── frontend/
    ├── angular.json
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── index.html
        ├── main.ts
        └── app/
            ├── app.module.ts
            └── app.component.ts
```

## How to Run

### 1. Start LiveKit Server (Required)

**Using Docker:**
```bash
docker run -p 7880:7880 -p 7881:7881 -p 7882:7882/udp ^
  -e LIVEKIT_KEYS="devkey=secret" ^
  livekit/livekit-server
```

### 2. Start Backend
```bash
cd backend
dotnet run
```
Backend runs at `http://localhost:5000`

### 3. Start Frontend
```bash
cd frontend
npm install
npm start
```
Frontend runs at `http://localhost:4200`

## Usage

1. Open `http://localhost:4200` in your browser
2. Enter a room name (e.g., "test-room")
3. Enter your name (e.g., "user1")
4. Click "Join"
5. Open a second browser tab to test multi-participant video calls

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/token` | GET | Get JWT token for room access |

Query params: `room`, `user`
