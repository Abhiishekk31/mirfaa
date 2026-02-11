#!/usr/bin/env node

/**
 * Generate a secure Master Key for envelope encryption
 * Run with: node scripts/generate-master-key.js
 */

const crypto = require('crypto');

console.log('\n🔐 Generating Master Key for Envelope Encryption\n');
console.log('═'.repeat(60));

const masterKey = crypto.randomBytes(32).toString('hex');

console.log('\nYour Master Key (keep this secret!):\n');
console.log(`MASTER_KEY=${masterKey}\n`);
console.log('═'.repeat(60));

console.log('\n📋 Next Steps:\n');
console.log('1. Copy the key above');
console.log('2. Add it to apps/api/.env file');
console.log('3. Never commit this key to git');
console.log('4. Store it securely (password manager, secrets vault)');
console.log('5. For production, use a KMS (AWS KMS, Azure Key Vault, etc.)\n');
