# 🚀 Mirfa Secure Transactions - TurboRepo

> A secure transaction management system using envelope encryption with AES-256-GCM

## 📋 Overview

This project demonstrates a production-ready implementation of envelope encryption for secure transaction storage. Built as a TurboRepo monorepo with:

- **Backend (Fastify)**: RESTful API for encrypting/decrypting transactions
- **Frontend (Next.js)**: Clean UI for interacting with the API
- **Shared Crypto Package**: Reusable envelope encryption logic

## 🏗️ Architecture

```
mirfa-challenge/
├── apps/
│   ├── api/          # Fastify backend
│   └── web/          # Next.js frontend
├── packages/
│   └── crypto/       # Shared encryption logic
├── turbo.json        # TurboRepo configuration
└── pnpm-workspace.yaml
```

### Tech Stack

- **Monorepo**: TurboRepo + pnpm workspaces
- **Backend**: Fastify 4.x, TypeScript
- **Frontend**: Next.js 14 (App Router), React 18
- **Encryption**: Node.js crypto (AES-256-GCM)
- **Testing**: Vitest
- **Deployment**: Vercel

## 🔐 Encryption Implementation

### Envelope Encryption Process

1. **Generate DEK** (Data Encryption Key): Random 32-byte key
2. **Encrypt Payload**: Use DEK with AES-256-GCM
   - Input: JSON payload
   - Output: Ciphertext + Nonce (12 bytes) + Auth Tag (16 bytes)
3. **Wrap DEK**: Encrypt DEK with Master Key (AES-256-GCM)
   - Input: DEK
   - Output: Wrapped DEK + Nonce (12 bytes) + Auth Tag (16 bytes)
4. **Store**: Save all components as hex strings

### Security Features

✅ **Authenticated Encryption**: AES-GCM provides both confidentiality and authenticity  
✅ **Tamper Detection**: Authentication tags detect any modification  
✅ **Unique Nonces**: Random 12-byte nonce for each encryption  
✅ **Key Separation**: DEK is never stored in plaintext  
✅ **Validation**: Strict hex format and length validation

## 🚀 Quick Start

### Prerequisites

- Node.js 20+ 
- pnpm 8+

### 1. Clone and Install

```bash
git clone <your-repo>
cd mirfa-challenge
pnpm install
```

### 2. Generate Master Key

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Configure Environment

**API (.env in apps/api):**
```env
MASTER_KEY=<your-generated-64-char-hex-key>
PORT=3001
HOST=0.0.0.0
CORS_ORIGIN=*
```

**Web (.env.local in apps/web):**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 4. Run Development Servers

```bash
# Run everything (both API and Web)
pnpm dev

# Or run individually:
# API only
cd apps/api && pnpm dev

# Web only
cd apps/web && pnpm dev
```

### 5. Test

```bash
# Run all tests
pnpm test

# Test crypto package only
cd packages/crypto && pnpm test
```

## 📡 API Endpoints

### POST /tx/encrypt
Encrypt and store a transaction.

**Request:**
```json
{
  "partyId": "party_123",
  "payload": {
    "amount": 100,
    "currency": "AED"
  }
}
```

**Response:**
```json
{
  "id": "uuid-here",
  "partyId": "party_123",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "payload_nonce": "24-char-hex",
  "payload_ct": "hex-ciphertext",
  "payload_tag": "32-char-hex",
  "dek_wrap_nonce": "24-char-hex",
  "dek_wrapped": "64-char-hex",
  "dek_wrap_tag": "32-char-hex",
  "alg": "AES-256-GCM",
  "mk_version": 1
}
```

### GET /tx/:id
Retrieve encrypted transaction (no decryption).

**Response:** Same as encrypt response

### POST /tx/:id/decrypt
Decrypt a transaction.

**Response:**
```json
{
  "payload": {
    "amount": 100,
    "currency": "AED"
  },
  "partyId": "party_123",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

## 🧪 Testing

The crypto package includes comprehensive tests:

✅ **Encrypt → Decrypt works** (round-trip test)  
✅ **Tampered ciphertext fails** (integrity check)  
✅ **Tampered tag fails** (authentication check)  
✅ **Wrong nonce length fails** (validation check)  
✅ **Invalid hex fails** (format check)  
✅ **Unique nonces** (randomness check)  
✅ **Complex payloads** (real-world scenario)

Run tests:
```bash
cd packages/crypto
pnpm test
```

## 🚀 Deployment

### Vercel Deployment

1. **Install Vercel CLI:**
```bash
npm i -g vercel
```

2. **Deploy API:**
```bash
cd apps/api
vercel --prod
# Set environment variable in Vercel dashboard:
# MASTER_KEY=<your-key>
```

3. **Deploy Web:**
```bash
cd apps/web
vercel --prod
# Set environment variable in Vercel dashboard:
# NEXT_PUBLIC_API_URL=<your-api-url>
```

### Environment Variables (Vercel)

**API:**
- `MASTER_KEY` (required)
- `PORT` (optional, Vercel sets this)
- `CORS_ORIGIN` (set to your frontend URL)

**Web:**
- `NEXT_PUBLIC_API_URL` (your deployed API URL)

## 📂 Project Structure

```
packages/crypto/
├── src/
│   ├── types.ts         # TypeScript types
│   ├── validation.ts    # Validation utilities
│   ├── encryption.ts    # Core encryption logic
│   └── index.ts         # Public exports
└── tests/
    └── encryption.test.ts  # Test suite

apps/api/
├── src/
│   ├── routes/
│   │   └── transactions.ts  # API routes
│   ├── storage/
│   │   └── index.ts         # In-memory storage
│   └── server.ts           # Fastify server
└── .env.example

apps/web/
├── src/
│   └── app/
│       ├── page.tsx       # Main UI
│       ├── layout.tsx     # App layout
│       └── globals.css    # Global styles
└── .env.example
```

## 🔍 Code Walkthrough

### How Encryption Works

```typescript
// 1. Generate random DEK
const dek = crypto.randomBytes(32);

// 2. Encrypt payload with DEK
const cipher = crypto.createCipheriv('aes-256-gcm', dek, nonce);
const ciphertext = cipher.update(payload) + cipher.final();
const tag = cipher.getAuthTag();

// 3. Wrap DEK with Master Key
const wrappedDEK = encryptWithMasterKey(dek);

// 4. Store everything
return {
  payload_ct: ciphertext.toString('hex'),
  payload_tag: tag.toString('hex'),
  dek_wrapped: wrappedDEK.toString('hex'),
  // ... other fields
};
```

### How Decryption Works

```typescript
// 1. Unwrap DEK using Master Key
const dek = decryptWithMasterKey(wrapped_dek);

// 2. Decrypt payload using DEK
const decipher = crypto.createDecipheriv('aes-256-gcm', dek, nonce);
decipher.setAuthTag(tag);
const plaintext = decipher.update(ciphertext) + decipher.final();

return JSON.parse(plaintext);
```

## 🐛 Debugging Tips

### Common Issues

**"MASTER_KEY environment variable not set"**
- Solution: Create `.env` file in `apps/api` with `MASTER_KEY=...`

**"Failed to fetch"**
- Check API is running: `curl http://localhost:3001/health`
- Verify CORS settings in API
- Check `NEXT_PUBLIC_API_URL` in web `.env.local`

**"Decryption failed"**
- Data may be tampered (this is expected behavior!)
- Check all hex values are valid
- Verify nonce/tag lengths

## 🎯 Key Learning Points

1. **Envelope Encryption**: Why we encrypt the DEK with a Master Key
2. **AES-GCM**: Authenticated encryption prevents tampering
3. **Nonce Management**: Why unique nonces are critical
4. **Hex Encoding**: Binary-to-text encoding for storage
5. **Validation**: Importance of strict input validation
6. **TurboRepo**: Shared package management in monorepos

## 📝 What I Would Improve

1. **Database**: Replace in-memory storage with PostgreSQL/MongoDB
2. **Key Management**: Use AWS KMS or Azure Key Vault for Master Key
3. **Rate Limiting**: Add rate limiting to API endpoints
4. **Caching**: Add Redis for frequently accessed records
5. **Monitoring**: Add observability (DataDog, Sentry)
6. **Audit Logs**: Track all encryption/decryption operations
7. **Key Rotation**: Implement Master Key rotation strategy

## 📹 Loom Video

[Link to your Loom video explaining the architecture and implementation]

## 👤 Author

[Your Name]  
[Your Email]

## 📄 License

MIT
