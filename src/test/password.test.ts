import { describe, expect, it } from 'vitest';
import { passwordSchema } from '../lib/auth-feedback';

describe('Password creation: minimum 8 characters only', () => {
  it('rejects 7 characters', () => {
    expect(passwordSchema.safeParse('1234567').success).toBe(false);
  });
  it('accepts exactly 8 digits without other requirements', () => {
    expect(passwordSchema.safeParse('12345678').success).toBe(true);
  });
  it('accepts 8 lowercase letters without numbers or symbols', () => {
    expect(passwordSchema.safeParse('abcdefgh').success).toBe(true);
  });
});