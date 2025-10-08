#!/usr/bin/env node

const crypto = require('crypto');

console.log('🔐 Generating secure keys for Finance Tracker backend...\n');

// Generate 256-bit JWT secret (32 bytes)
const jwtSecret = crypto.randomBytes(32).toString('hex');
console.log('JWT_SECRET=' + jwtSecret);

// Generate 256-bit encryption key (32 bytes)
const encryptionKey = crypto.randomBytes(32).toString('hex');
console.log('ENCRYPTION_KEY=' + encryptionKey);

console.log('\n✅ Copy these values to your .env file');
console.log('⚠️  Keep these keys secure and never commit them to version control');