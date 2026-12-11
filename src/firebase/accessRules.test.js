import { describe, it, expect } from 'vitest';
import { accessFor } from './accessRules';

describe('account access', () => {
  it('gives admins full access without a profile', () => {
    expect(accessFor({ role: 'admin', emailVerified: false }).isAdmin).toBe(true);
    expect(accessFor({ role: 'admin', emailVerified: false }).isStudent).toBe(true);
  });
  it('gives an approved, verified student study access', () => {
    expect(accessFor({ profile: { access: 'approved' }, emailVerified: true }).isStudent).toBe(true);
  });
  it('withholds study access until the email is verified, even when approved', () => {
    const state = accessFor({ profile: { access: 'approved' }, emailVerified: false });
    expect(state.isStudent).toBe(false);
    expect(state.isUnverified).toBe(true);
  });
  it('keeps a pending registration pending', () => {
    const state = accessFor({ profile: { access: 'pending' }, emailVerified: true });
    expect(state.isPending).toBe(true);
    expect(state.isStudent).toBe(false);
  });
  it('gives a suspended student no access', () => {
    expect(accessFor({ profile: { access: 'suspended' }, emailVerified: true }).isStudent).toBe(false);
  });
  it('gives a visitor with no profile no access', () => {
    expect(accessFor({ emailVerified: true }).isStudent).toBe(false);
  });
});

describe('editor role', () => {
  it('lets an editor edit content but not administer', () => {
    const state = accessFor({ role: 'editor', emailVerified: true });
    expect(state.canEdit).toBe(true);
    expect(state.isAdmin).toBe(false);
  });
  it('lets an admin edit content', () => {
    expect(accessFor({ role: 'admin', emailVerified: false }).canEdit).toBe(true);
  });
  it('gives a visitor no edit access', () => {
    expect(accessFor({ role: undefined, profile: null, emailVerified: true }).canEdit).toBe(false);
  });
});
