import { describe, it, expect } from 'vitest';
import { IDLE_MINUTES, WARNING_SECONDS } from './session';

describe('session limits', () => {
  it('signs admins out sooner than students', () => expect(IDLE_MINUTES.admin).toBeLessThan(IDLE_MINUTES.student));
  it('gives a warning of one minute', () => expect(WARNING_SECONDS).toBe(60));
});
