import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import {
  TxSecureRecord,
  EncryptRequest,
  DecryptedPayload,
  ValidationError,
  DecryptionError,
} from './types';
import {
  hexToBuffer,
  bufferToHex,
  validateSecureRecord,
} from './validation';

/**
 * Master Key for wrapping DEKs
 * In production, this should be:
 * - Stored in a secure key management service (AWS KMS, Azure Key Vault, etc.)
 * - Rotatable
 * - Access-controlled
 * 
 * For this challenge, we'll use an environment variable
 */
function getMasterKey(): Buffer {
  const masterKeyHex = process.env.MASTER_KEY;
  
  if (!masterKeyHex) {
    throw new Error('MASTER_KEY environment variable not set');
  }
  
  const key = hexToBuffer(masterKeyHex);
  
  if (key.length !== 32) {
    throw new Error('MASTER_KEY must be 32 bytes (64 hex characters)');
  }
  
  return key;
}

/**
 * Generates a random Data Encryption Key (DEK)
 * @returns 32-byte key for AES-256
 */
function generateDEK(): Buffer {
  return crypto.randomBytes(32);
}

/**
 * Generates a random nonce (IV) for AES-GCM
 * @returns 12-byte nonce
 */
function generateNonce(): Buffer {
  return crypto.randomBytes(12);
}

/**
 * Encrypts data using AES-256-GCM
 * 
 * @param plaintext - Data to encrypt
 * @param key - 32-byte encryption key
 * @param nonce - 12-byte nonce
 * @returns Object containing ciphertext and authentication tag
 */
function aesGcmEncrypt(
  plaintext: Buffer,
  key: Buffer,
  nonce: Buffer
): { ciphertext: Buffer; tag: Buffer } {
  const cipher = crypto.createCipheriv('aes-256-gcm', key, nonce);
  
  const ciphertext = Buffer.concat([
    cipher.update(plaintext),
    cipher.final(),
  ]);
  
  const tag = cipher.getAuthTag();
  
  return { ciphertext, tag };
}

/**
 * Decrypts data using AES-256-GCM
 * 
 * @param ciphertext - Encrypted data
 * @param key - 32-byte decryption key
 * @param nonce - 12-byte nonce used during encryption
 * @param tag - 16-byte authentication tag
 * @returns Decrypted plaintext
 * @throws DecryptionError if authentication fails or data is tampered
 */
function aesGcmDecrypt(
  ciphertext: Buffer,
  key: Buffer,
  nonce: Buffer,
  tag: Buffer
): Buffer {
  try {
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, nonce);
    decipher.setAuthTag(tag);
    
    const plaintext = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]);
    
    return plaintext;
  } catch (error) {
    throw new DecryptionError(
      'Decryption failed - data may be tampered or corrupted'
    );
  }
}

/**
 * Implements Envelope Encryption
 * 
 * Process:
 * 1. Generate random DEK (Data Encryption Key)
 * 2. Encrypt payload with DEK using AES-256-GCM
 * 3. Wrap (encrypt) DEK with Master Key using AES-256-GCM
 * 4. Store everything (encrypted payload + wrapped DEK)
 * 
 * @param request - Encryption request with partyId and payload
 * @returns Secure record with all encrypted components
 */
export function encryptTransaction(request: EncryptRequest): TxSecureRecord {
  // Step 1: Generate random DEK
  const dek = generateDEK();
  
  // Step 2: Encrypt payload with DEK
  const payloadJson = JSON.stringify(request.payload);
  const payloadBuffer = Buffer.from(payloadJson, 'utf8');
  const payloadNonce = generateNonce();
  
  const {
    ciphertext: payloadCiphertext,
    tag: payloadTag,
  } = aesGcmEncrypt(payloadBuffer, dek, payloadNonce);
  
  // Step 3: Wrap DEK with Master Key
  const masterKey = getMasterKey();
  const dekWrapNonce = generateNonce();
  
  const {
    ciphertext: wrappedDEK,
    tag: dekWrapTag,
  } = aesGcmEncrypt(dek, masterKey, dekWrapNonce);
  
  // Step 4: Create secure record
  const record: TxSecureRecord = {
    id: uuidv4(),
    partyId: request.partyId,
    createdAt: new Date().toISOString(),
    
    // Encrypted payload
    payload_nonce: bufferToHex(payloadNonce),
    payload_ct: bufferToHex(payloadCiphertext),
    payload_tag: bufferToHex(payloadTag),
    
    // Wrapped DEK
    dek_wrap_nonce: bufferToHex(dekWrapNonce),
    dek_wrapped: bufferToHex(wrappedDEK),
    dek_wrap_tag: bufferToHex(dekWrapTag),
    
    // Metadata
    alg: 'AES-256-GCM',
    mk_version: 1,
  };
  
  return record;
}

/**
 * Decrypts a secure transaction record
 * 
 * Process:
 * 1. Validate record structure
 * 2. Unwrap (decrypt) DEK using Master Key
 * 3. Decrypt payload using unwrapped DEK
 * 4. Return original payload
 * 
 * @param record - Secure record to decrypt
 * @returns Decrypted payload
 * @throws ValidationError if record is malformed
 * @throws DecryptionError if decryption fails (tampering detected)
 */
export function decryptTransaction(record: TxSecureRecord): DecryptedPayload {
  // Step 1: Validate record
  validateSecureRecord(record);
  
  // Step 2: Unwrap DEK
  const masterKey = getMasterKey();
  const dekWrapNonce = hexToBuffer(record.dek_wrap_nonce);
  const wrappedDEK = hexToBuffer(record.dek_wrapped);
  const dekWrapTag = hexToBuffer(record.dek_wrap_tag);
  
  const dek = aesGcmDecrypt(wrappedDEK, masterKey, dekWrapNonce, dekWrapTag);
  
  // Step 3: Decrypt payload
  const payloadNonce = hexToBuffer(record.payload_nonce);
  const payloadCiphertext = hexToBuffer(record.payload_ct);
  const payloadTag = hexToBuffer(record.payload_tag);
  
  const payloadBuffer = aesGcmDecrypt(
    payloadCiphertext,
    dek,
    payloadNonce,
    payloadTag
  );
  
  // Step 4: Parse and return
  const payloadJson = payloadBuffer.toString('utf8');
  const payload = JSON.parse(payloadJson);
  
  return {
    payload,
    partyId: record.partyId,
    createdAt: record.createdAt,
  };
}
