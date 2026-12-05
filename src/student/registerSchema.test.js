import { describe, it, expect } from 'vitest';
import { registerSchema } from './registerSchema';

const valid = {
  fullName: 'Asha Patel', email: 'asha@example.com', phone: '9000000000', enrolmentNumber: 'BCA2026001',
  courseId: 'bca', year: '2026', password: 'secret123', confirmPassword: 'secret123',
};

describe('student sign-up form', () => {
  it('accepts a complete form', async () => {
    await expect(registerSchema.validate(valid)).resolves.toBeTruthy();
  });

  it('requires a course', async () => {
    await expect(registerSchema.validate({ ...valid, courseId: '' })).rejects.toThrow(/Choose your course/);
  });

  it('requires a four-digit joining year', async () => {
    await expect(registerSchema.validate({ ...valid, year: '26' })).rejects.toThrow(/four-digit/);
  });

  it('requires at least 8 characters in the password', async () => {
    await expect(registerSchema.validate({ ...valid, password: 'short', confirmPassword: 'short' })).rejects.toThrow(/8 characters/);
  });

  it('requires the passwords to match', async () => {
    await expect(registerSchema.validate({ ...valid, confirmPassword: 'different1' })).rejects.toThrow(/do not match/);
  });

  it('rejects an invalid email', async () => {
    await expect(registerSchema.validate({ ...valid, email: 'not-an-email' })).rejects.toThrow(/valid email/);
  });
});
