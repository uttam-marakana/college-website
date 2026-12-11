import { describe, it, expect } from 'vitest';
import { SESSION_HOURS, sessionExpiresAt, sessionState, WARNING_MINUTES } from './session';

const HOUR = 60 * 60 * 1000;

describe('session length', () => {
  it('gives admins 8 hours and students 12 hours', () => {
    expect(SESSION_HOURS.admin).toBe(8);
    expect(SESSION_HOURS.student).toBe(12);
  });
  it('counts the end from the sign-in time', () => {
    expect(sessionExpiresAt(1000, true)).toBe(1000 + 8 * HOUR);
    expect(sessionExpiresAt(1000, false)).toBe(1000 + 12 * HOUR);
  });
  it('is active, warns, then expires', () => {
    const end = 10 * HOUR;
    expect(sessionState(end - 2 * HOUR, end)).toBe('active');
    expect(sessionState(end - (WARNING_MINUTES * 60 * 1000) + 1, end)).toBe('warning');
    expect(sessionState(end, end)).toBe('expired');
  });
});
