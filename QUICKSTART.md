# ⚡ Quick Start Guide

Get up and running in 5 minutes!

## Option 1: Automated Setup (Recommended)

```bash
# 1. Make setup script executable (if not already)
chmod +x setup.sh

# 2. Run setup
./setup.sh

# 3. Start development servers
pnpm dev

# 4. Open browser
# Frontend: http://localhost:3000
# API: http://localhost:3001
```

That's it! Skip to [Testing the App](#testing-the-app) below.

---

## Option 2: Manual Setup

### Step 1: Install Dependencies

```bash
pnpm install
```

### Step 2: Generate Master Key

```bash
node scripts/generate-master-key.js
```

Copy the generated key.

### Step 3: Create Environment Files

**Create `apps/api/.env`:**
```env
MASTER_KEY=<paste-your-key-here>
PORT=3001
HOST=0.0.0.0
CORS_ORIGIN=*
```

**Create `apps/web/.env.local`:**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### Step 4: Build Crypto Package

```bash
cd packages/crypto
pnpm build
cd ../..
```

### Step 5: Start Development

```bash
pnpm dev
```

---

## Testing the App

### 1. Open Frontend

Navigate to `http://localhost:3000`

### 2. Create a Transaction

- **Party ID**: `party_123`
- **Payload**:
```json
{
  "amount": 100,
  "currency": "AED"
}
```

Click **"🔒 Encrypt & Save"**

### 3. Fetch the Record

Click **"📥 Fetch Record"**

You'll see the encrypted data with hex-encoded values.

### 4. Decrypt

Click **"🔓 Decrypt"**

You should see your original payload recovered!

---

## Verify Everything Works

### ✅ Checklist

Run these commands to verify setup:

```bash
# 1. Health check API
curl http://localhost:3001/health
# Should return: {"status":"ok","timestamp":"..."}

# 2. Run tests
pnpm test
# Should pass all 8 tests

# 3. Check frontend
# Open http://localhost:3000
# Should see the Mirfa Secure Transactions UI
```

---

## Common Issues & Fixes

### ❌ "MASTER_KEY environment variable not set"

**Fix:** Create `apps/api/.env` with valid MASTER_KEY

```bash
node scripts/generate-master-key.js
# Copy the key to apps/api/.env
```

### ❌ "Cannot find module @mirfa/crypto"

**Fix:** Build the crypto package

```bash
cd packages/crypto
pnpm build
```

### ❌ "Failed to fetch" in frontend

**Fix:** Verify API is running

```bash
# Check if API is running
curl http://localhost:3001/health

# Check .env.local in apps/web
# Should have: NEXT_PUBLIC_API_URL=http://localhost:3001
```

### ❌ Port already in use

**Fix:** Change port in `.env`

```bash
# In apps/api/.env
PORT=3002  # Change to different port

# Update apps/web/.env.local
NEXT_PUBLIC_API_URL=http://localhost:3002
```

---

## Next Steps

Once everything is working:

1. 📖 **Read the full [README.md](README.md)**
   - Learn about the architecture
   - Understand envelope encryption
   - See all available commands

2. 🧪 **Explore [TESTING.md](TESTING.md)**
   - Learn about the test suite
   - Try manual testing with curl
   - Understand security tests

3. 🚀 **Deploy with [DEPLOYMENT.md](DEPLOYMENT.md)**
   - Deploy to Vercel
   - Set up production environment
   - Test live deployment

4. 🎥 **Record your Loom video using [LOOM_SCRIPT.md](LOOM_SCRIPT.md)**
   - Follow the 2-3 minute script
   - Show your understanding
   - Explain your decisions

---

## Useful Commands

```bash
# Start everything
pnpm dev

# Run tests
pnpm test

# Build for production
pnpm build

# Start production build
pnpm start

# Clean everything
pnpm clean

# API only
cd apps/api && pnpm dev

# Web only
cd apps/web && pnpm dev

# Crypto package tests with watch mode
cd packages/crypto && pnpm test:watch
```

---

## Project Structure at a Glance

```
mirfa-challenge/
├── apps/
│   ├── api/                # Fastify backend (port 3001)
│   │   ├── src/
│   │   │   ├── routes/     # API endpoints
│   │   │   ├── storage/    # In-memory storage
│   │   │   └── server.ts   # Main server
│   │   └── .env            # API environment variables
│   │
│   └── web/                # Next.js frontend (port 3000)
│       ├── src/app/
│       │   ├── page.tsx    # Main UI
│       │   └── layout.tsx  # App layout
│       └── .env.local      # Web environment variables
│
├── packages/
│   └── crypto/             # Shared encryption package
│       ├── src/
│       │   ├── types.ts
│       │   ├── validation.ts
│       │   ├── encryption.ts
│       │   └── index.ts
│       └── tests/
│
└── scripts/
    ├── generate-master-key.js  # Generate encryption key
    └── setup.sh                # Automated setup
```

---

## Support

- 📖 Full documentation: [README.md](README.md)
- 🚀 Deployment help: [DEPLOYMENT.md](DEPLOYMENT.md)
- 🧪 Testing guide: [TESTING.md](TESTING.md)
- 🎥 Video guide: [LOOM_SCRIPT.md](LOOM_SCRIPT.md)

---

**Ready to start?**

```bash
./setup.sh && pnpm dev
```

Then open `http://localhost:3000` and start encrypting! 🔐
