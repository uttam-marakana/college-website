import { describe, it, expect } from 'vitest';
import { isNewerBuild } from './version';

describe('isNewerBuild', () => {
  it('detects a different deployed version', () => expect(isNewerBuild('100', '200')).toBe(true));
  it('ignores the same version', () => expect(isNewerBuild('100', '100')).toBe(false));
  it('ignores development builds', () => expect(isNewerBuild('development', '200')).toBe(false));
  it('ignores a missing version', () => expect(isNewerBuild('100', undefined)).toBe(false));
});
