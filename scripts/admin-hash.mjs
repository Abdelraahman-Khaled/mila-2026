#!/usr/bin/env node
// Prints ADMIN_PASSWORD_HASH for the dashboard login.
//   npm run admin:hash -- "my long password"
import { hashPassword } from '../lib/admin/password.mjs';

const password = process.argv[2];
if (!password || password.length < 10) {
  console.error('Usage: npm run admin:hash -- "a password of at least 10 characters"');
  process.exit(1);
}
console.log(`ADMIN_PASSWORD_HASH=${hashPassword(password)}`);
