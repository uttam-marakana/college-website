import { describe, it, expect } from 'vitest';
import { profileSchema } from './profileSchema';

const valid = { title: 'Asha Patel', phone: '9000000000', enrolmentNumber: 'BCA2026001', courseId: 'bca', year: '2026' };

describe('student profile form', () => {
  it('accepts valid details', async () => {
    await expect(profileSchema.validate(valid)).resolves.toBeTruthy();
  });
  it('requires a course', async () => {
    await expect(profileSchema.validate({ ...valid, courseId: '' })).rejects.toThrow(/Choose your course/);
  });
  it('ignores email and access if they are sent', async () => {
    await expect(profileSchema.validate({ ...valid, access: 'approved', email: 'x@y.z' })).resolves.toBeTruthy();
  });
});
