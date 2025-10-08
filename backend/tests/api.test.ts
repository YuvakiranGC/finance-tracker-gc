import { User } from '../src/models/User';

describe('Database Models', () => {
  test('should create a user with valid data', async () => {
    const userData = {
      email: 'test@example.com',
      password: 'SecurePass123!',
      firstName: 'John',
      lastName: 'Doe',
    };

    const user = new User(userData);
    await user.save();

    expect(user._id).toBeDefined();
    expect(user.email).toBe(userData.email);
    expect(user.password).not.toBe(userData.password); // Should be hashed
    expect(user.firstName).toBe(userData.firstName);
    expect(user.lastName).toBe(userData.lastName);
  });

  test('should validate email format', async () => {
    const userData = {
      email: 'invalid-email',
      password: 'SecurePass123!',
      firstName: 'John',
      lastName: 'Doe',
    };

    const user = new User(userData);
    
    try {
      await user.save();
      fail('Should have thrown validation error');
    } catch (error: any) {
      expect(error.errors.email).toBeDefined();
    }
  });
});