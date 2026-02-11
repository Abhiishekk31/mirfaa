import { describe, it, expect, beforeAll } from 'vitest';
import {
  encryptTransaction,
  decryptTransaction,
  ValidationError,
  DecryptionError,
  TxSecureRecord,
} from '../src';

// Set up test master key
beforeAll(() => {
  process.env.MASTER_KEY = '0'.repeat(64); // 32 bytes in hex
});

describe('Envelope Encryption', () => {
  it('should encrypt and decrypt successfully', () => {
    const request = {
      partyId: 'party_123',
      payload: { amount: 100, currency: 'AED' },
    };

    const encrypted = encryptTransaction(request);
    const decrypted = decryptTransaction(encrypted);

    expect(decrypted.payload).toEqual(request.payload);
    expect(decrypted.partyId).toBe(request.partyId);
  });

  it('should fail when ciphertext is tampered', () => {
    const request = {
      partyId: 'party_123',
      payload: { amount: 100, currency: 'AED' },
    };

    const encrypted = encryptTransaction(request);

    // Tamper with ciphertext
    const tampered: TxSecureRecord = {
      ...encrypted,
      payload_ct: encrypted.payload_ct.replace('a', 'b'),
    };

    expect(() => decryptTransaction(tampered)).toThrow(DecryptionError);
  });

  it('should fail when tag is tampered', () => {
    const request = {
      partyId: 'party_123',
      payload: { amount: 100, currency: 'AED' },
    };

    const encrypted = encryptTransaction(request);

    // Tamper with tag
    const tampered: TxSecureRecord = {
      ...encrypted,
      payload_tag: encrypted.payload_tag.replace('a', 'b'),
    };

    expect(() => decryptTransaction(tampered)).toThrow(DecryptionError);
  });

  it('should fail when nonce length is wrong', () => {
    const request = {
      partyId: 'party_123',
      payload: { amount: 100, currency: 'AED' },
    };

    const encrypted = encryptTransaction(request);

    // Invalid nonce length (should be 12 bytes = 24 hex chars)
    const tampered: TxSecureRecord = {
      ...encrypted,
      payload_nonce: 'aabbcc', // Too short
    };

    expect(() => decryptTransaction(tampered)).toThrow(ValidationError);
  });

  it('should fail when DEK wrap tag is tampered', () => {
    const request = {
      partyId: 'party_123',
      payload: { amount: 100, currency: 'AED' },
    };

    const encrypted = encryptTransaction(request);

    // Tamper with DEK wrap tag
    const tampered: TxSecureRecord = {
      ...encrypted,
      dek_wrap_tag: encrypted.dek_wrap_tag.replace('1', '2'),
    };

    expect(() => decryptTransaction(tampered)).toThrow(DecryptionError);
  });

  it('should validate hex format', () => {
    const request = {
      partyId: 'party_123',
      payload: { amount: 100, currency: 'AED' },
    };

    const encrypted = encryptTransaction(request);

    // Invalid hex
    const tampered: TxSecureRecord = {
      ...encrypted,
      payload_ct: 'zzzz', // Invalid hex characters
    };

    expect(() => decryptTransaction(tampered)).toThrow(ValidationError);
  });

  it('should generate unique nonces for each encryption', () => {
    const request = {
      partyId: 'party_123',
      payload: { amount: 100, currency: 'AED' },
    };

    const encrypted1 = encryptTransaction(request);
    const encrypted2 = encryptTransaction(request);

    // Nonces should be different
    expect(encrypted1.payload_nonce).not.toBe(encrypted2.payload_nonce);
    expect(encrypted1.dek_wrap_nonce).not.toBe(encrypted2.dek_wrap_nonce);

    // But both should decrypt correctly
    expect(decryptTransaction(encrypted1).payload).toEqual(request.payload);
    expect(decryptTransaction(encrypted2).payload).toEqual(request.payload);
  });

  it('should handle complex payloads', () => {
    const request = {
      partyId: 'party_456',
      payload: {
        transaction: {
          amount: 1500.50,
          currency: 'AED',
          items: ['item1', 'item2'],
          metadata: {
            timestamp: '2024-01-01T00:00:00Z',
            source: 'mobile_app',
          },
        },
      },
    };

    const encrypted = encryptTransaction(request);
    const decrypted = decryptTransaction(encrypted);

    expect(decrypted.payload).toEqual(request.payload);
  });
});
