/**
 * Secure transaction record structure
 * Uses envelope encryption with AES-256-GCM
 */
export type TxSecureRecord = {
  id: string;
  partyId: string;
  createdAt: string;
  
  // Encrypted payload components
  payload_nonce: string;      // 12 bytes (24 hex chars)
  payload_ct: string;          // Variable length ciphertext (hex)
  payload_tag: string;         // 16 bytes (32 hex chars) - authentication tag
  
  // Encrypted DEK (Data Encryption Key) components
  dek_wrap_nonce: string;     // 12 bytes (24 hex chars)
  dek_wrapped: string;         // 32 bytes (64 hex chars) - encrypted DEK
  dek_wrap_tag: string;        // 16 bytes (32 hex chars) - authentication tag
  
  // Metadata
  alg: "AES-256-GCM";
  mk_version: 1;
};

/**
 * Encryption request
 */
export type EncryptRequest = {
  partyId: string;
  payload: Record<string, any>;
};

/**
 * Decrypted payload response
 */
export type DecryptedPayload = {
  payload: Record<string, any>;
  partyId: string;
  createdAt: string;
};

/**
 * Validation error
 */
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

/**
 * Decryption error
 */
export class DecryptionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DecryptionError';
  }
}
