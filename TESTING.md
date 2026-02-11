# 🧪 Testing Guide

Comprehensive guide to testing the Mirfa Secure Transactions application.

## Test Suite Overview

The project includes:
- ✅ Unit tests for encryption logic
- ✅ Validation tests
- ✅ Integration tests (encrypt → decrypt flow)
- ✅ Edge case and error handling tests

## Running Tests

### All Tests

```bash
# From root directory
pnpm test

# This runs tests in all packages
```

### Package-Specific Tests

```bash
# Crypto package tests
cd packages/crypto
pnpm test

# Watch mode (re-runs on file changes)
pnpm test:watch
```

## Test Coverage

Current test suite covers:

### ✅ Happy Path Tests
1. **Round-trip encryption**: Encrypt → Decrypt works correctly
2. **Complex payloads**: Nested JSON objects, arrays
3. **Multiple encryptions**: Same data produces different ciphertexts (unique nonces)

### ✅ Security Tests
4. **Tampered ciphertext**: Modification detected, decryption fails
5. **Tampered tag**: Authentication failure
6. **Tampered DEK wrap tag**: DEK unwrapping fails

### ✅ Validation Tests
7. **Invalid nonce length**: Rejects non-12-byte nonces
8. **Invalid hex format**: Rejects non-hex characters
9. **Odd-length hex**: Rejects incomplete bytes

## Writing New Tests

Example test structure:

```typescript
import { describe, it, expect, beforeAll } from 'vitest';
import { encryptTransaction, decryptTransaction } from '../src';

beforeAll(() => {
  // Set up test environment
  process.env.MASTER_KEY = '0'.repeat(64);
});

describe('Feature Name', () => {
  it('should do something specific', () => {
    // Arrange
    const request = {
      partyId: 'party_test',
      payload: { test: true },
    };

    // Act
    const encrypted = encryptTransaction(request);
    const decrypted = decryptTransaction(encrypted);

    // Assert
    expect(decrypted.payload).toEqual(request.payload);
  });
});
```

## Manual Testing

### Local API Testing

1. **Start API**:
```bash
cd apps/api
pnpm dev
```

2. **Test endpoints with curl**:

```bash
# Health check
curl http://localhost:3001/health

# Encrypt
curl -X POST http://localhost:3001/tx/encrypt \
  -H "Content-Type: application/json" \
  -d '{
    "partyId": "party_123",
    "payload": {"amount": 100, "currency": "AED"}
  }'

# Fetch (replace <ID> with actual ID from encrypt response)
curl http://localhost:3001/tx/<ID>

# Decrypt
curl -X POST http://localhost:3001/tx/<ID>/decrypt
```

### Frontend Testing

1. **Start both servers**:
```bash
# Terminal 1: API
cd apps/api && pnpm dev

# Terminal 2: Web
cd apps/web && pnpm dev
```

2. **Test in browser**:
- Navigate to `http://localhost:3000`
- Enter party ID: `party_test`
- Enter JSON payload:
```json
{
  "amount": 500,
  "currency": "AED",
  "items": ["item1", "item2"]
}
```
- Click "Encrypt & Save"
- Click "Fetch Record"
- Click "Decrypt"
- Verify original payload appears

## Testing Security Features

### Test 1: Tampering Detection

```typescript
it('detects tampered ciphertext', () => {
  const request = {
    partyId: 'party_123',
    payload: { secret: 'data' },
  };

  const encrypted = encryptTransaction(request);
  
  // Tamper with ciphertext
  const tampered = {
    ...encrypted,
    payload_ct: encrypted.payload_ct.replace('a', 'b'),
  };

  // Should throw DecryptionError
  expect(() => decryptTransaction(tampered)).toThrow(DecryptionError);
});
```

### Test 2: Nonce Validation

```typescript
it('rejects invalid nonce length', () => {
  const request = {
    partyId: 'party_123',
    payload: { test: true },
  };

  const encrypted = encryptTransaction(request);
  
  // Invalid nonce (too short)
  const invalid = {
    ...encrypted,
    payload_nonce: 'abc123', // Should be 24 hex chars
  };

  expect(() => decryptTransaction(invalid)).toThrow(ValidationError);
});
```

## Performance Testing

Test encryption/decryption speed:

```typescript
it('performs efficiently', () => {
  const startTime = Date.now();
  
  for (let i = 0; i < 1000; i++) {
    const encrypted = encryptTransaction({
      partyId: 'party_perf',
      payload: { iteration: i },
    });
    decryptTransaction(encrypted);
  }
  
  const duration = Date.now() - startTime;
  console.log(`1000 round-trips: ${duration}ms`);
  
  // Should complete in reasonable time
  expect(duration).toBeLessThan(5000); // 5 seconds
});
```

## Integration Testing Checklist

Before deployment, verify:

- ✅ Encryption works with various payload sizes
- ✅ Decryption correctly recovers original data
- ✅ Invalid requests are rejected with proper errors
- ✅ CORS works from frontend to backend
- ✅ Environment variables are loaded correctly
- ✅ Error messages are clear and helpful
- ✅ All API endpoints return correct status codes
- ✅ Frontend displays errors properly

## Test Data Examples

### Small Payload
```json
{
  "partyId": "party_small",
  "payload": {
    "amount": 100,
    "currency": "AED"
  }
}
```

### Large Payload
```json
{
  "partyId": "party_large",
  "payload": {
    "transaction": {
      "id": "tx_123456789",
      "amount": 15000.50,
      "currency": "AED",
      "timestamp": "2024-01-01T00:00:00Z",
      "items": [
        {
          "id": "item_1",
          "name": "Product A",
          "quantity": 2,
          "price": 5000.25
        },
        {
          "id": "item_2",
          "name": "Product B",
          "quantity": 1,
          "price": 5000.00
        }
      ],
      "customer": {
        "id": "cust_789",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "metadata": {
        "source": "mobile_app",
        "version": "2.0.1",
        "device_id": "abc-def-123"
      }
    }
  }
}
```

### Edge Cases
```json
// Empty object
{"partyId": "party_edge", "payload": {}}

// Nested arrays
{"partyId": "party_nested", "payload": {"data": [[1,2],[3,4]]}}

// Special characters
{"partyId": "party_special", "payload": {"text": "Hello 世界 🌍"}}

// Large numbers
{"partyId": "party_numbers", "payload": {"big": 999999999999999}}
```

## Debugging Failed Tests

### Common Issues

**Test fails: "MASTER_KEY environment variable not set"**
```typescript
// Add to test file
beforeAll(() => {
  process.env.MASTER_KEY = '0'.repeat(64);
});
```

**Test fails: "Cannot find module"**
```bash
# Rebuild packages
cd packages/crypto
pnpm build
```

**Tests pass locally but fail in CI**
```bash
# Check environment variables in CI
# Ensure MASTER_KEY is set in CI secrets
```

## Test Output Examples

### Passing Tests
```
 ✓ packages/crypto/tests/encryption.test.ts (8)
   ✓ Envelope Encryption (8)
     ✓ should encrypt and decrypt successfully
     ✓ should fail when ciphertext is tampered
     ✓ should fail when tag is tampered
     ✓ should fail when nonce length is wrong
     ✓ should fail when DEK wrap tag is tampered
     ✓ should validate hex format
     ✓ should generate unique nonces for each encryption
     ✓ should handle complex payloads

Test Files  1 passed (1)
     Tests  8 passed (8)
  Start at  12:00:00
  Duration  234ms
```

### Failed Test
```
 ❯ packages/crypto/tests/encryption.test.ts (8)
   ❯ Envelope Encryption (8)
     × should fail when ciphertext is tampered
       → Expected function to throw but it didn't

  AssertionError: Expected function to throw but it didn't
    at encryption.test.ts:45:10
```

## Next Steps

After all tests pass:
1. ✅ Run `pnpm build` to ensure production builds work
2. ✅ Test deployment locally: `pnpm start`
3. ✅ Review test coverage: Look for untested edge cases
4. ✅ Add tests for new features before implementing
5. ✅ Run tests before every commit

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [Testing Best Practices](https://testingjavascript.com/)
- [Cryptography Testing](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html)
