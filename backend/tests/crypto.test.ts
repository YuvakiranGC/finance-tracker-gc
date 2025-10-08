import { hashPassword, comparePassword, encrypt, decrypt } from '../src/utils/crypto';

describe('Crypto Utilities', () => {
  test('should hash and verify passwords correctly', async () => {
    const password = 'TestPassword123!';
    const hashedPassword = await hashPassword(password);
    
    expect(hashedPassword).toBeDefined();
    expect(hashedPassword).not.toBe(password);
    
    const isValid = await comparePassword(password, hashedPassword);
    expect(isValid).toBe(true);
    
    const isInvalid = await comparePassword('wrongpassword', hashedPassword);
    expect(isInvalid).toBe(false);
  });

  test('should encrypt and decrypt data correctly', () => {
    const originalText = 'Sensitive financial data';
    const encrypted = encrypt(originalText);
    
    expect(encrypted).toBeDefined();
    expect(encrypted).not.toBe(originalText);
    
    const decrypted = decrypt(encrypted);
    expect(decrypted).toBe(originalText);
  });
});