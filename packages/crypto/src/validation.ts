import { ValidationError } from './types';

/**
 * Validates hex string and converts to Buffer
 */
export function hexToBuffer(hex: string, expectedBytes?: number): Buffer {
  if (!/^[0-9a-fA-F]*$/.test(hex)) {
    throw new ValidationError(`Invalid hex string: contains non-hex characters`);
  }
  
  if (hex.length % 2 !== 0) {
    throw new ValidationError(`Invalid hex string: odd length`);
  }
  
  const buffer = Buffer.from(hex, 'hex');
  
  if (expectedBytes !== undefined && buffer.length !== expectedBytes) {
    throw new ValidationError(
      `Invalid hex length: expected ${expectedBytes} bytes (${expectedBytes * 2} hex chars), got ${buffer.length} bytes`
    );
  }
  
  return buffer;
}

/**
 * Converts Buffer to hex string
 */
export function bufferToHex(buffer: Buffer): string {
  return buffer.toString('hex');
}

/**
 * Validates a nonce (must be 12 bytes)
 */
export function validateNonce(nonce: string): void {
  hexToBuffer(nonce, 12); // Will throw if invalid
}

/**
 * Validates an authentication tag (must be 16 bytes)
 */
export function validateTag(tag: string): void {
  hexToBuffer(tag, 16); // Will throw if invalid
}

/**
 * Validates a wrapped DEK (must be 32 bytes)
 */
export function validateWrappedDEK(wrapped: string): void {
  hexToBuffer(wrapped, 32); // Will throw if invalid
}

/**
 * Validates ciphertext (must be valid hex, any length)
 */
export function validateCiphertext(ct: string): void {
  hexToBuffer(ct); // Will throw if invalid hex
}

/**
 * Validates entire TxSecureRecord structure
 */
export function validateSecureRecord(record: any): void {
  if (!record.id || typeof record.id !== 'string') {
    throw new ValidationError('Missing or invalid id');
  }
  
  if (!record.partyId || typeof record.partyId !== 'string') {
    throw new ValidationError('Missing or invalid partyId');
  }
  
  validateNonce(record.payload_nonce);
  validateCiphertext(record.payload_ct);
  validateTag(record.payload_tag);
  
  validateNonce(record.dek_wrap_nonce);
  validateWrappedDEK(record.dek_wrapped);
  validateTag(record.dek_wrap_tag);
  
  if (record.alg !== 'AES-256-GCM') {
    throw new ValidationError('Invalid algorithm');
  }
  
  if (record.mk_version !== 1) {
    throw new ValidationError('Invalid master key version');
  }
}
