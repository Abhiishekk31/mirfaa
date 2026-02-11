export {
  encryptTransaction,
  decryptTransaction,
} from './encryption';

export {
  hexToBuffer,
  bufferToHex,
  validateNonce,
  validateTag,
  validateWrappedDEK,
  validateCiphertext,
  validateSecureRecord,
} from './validation';

export type {
  TxSecureRecord,
  EncryptRequest,
  DecryptedPayload,
} from './types';

export {
  ValidationError,
  DecryptionError,
} from './types';
