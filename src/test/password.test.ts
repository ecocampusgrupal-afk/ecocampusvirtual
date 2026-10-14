import { describe, expect, it } from 'vitest';
import { passwordSchema } from '../lib/auth-feedback';

describe('Password creation: minimum 7 characters only', () => {
  it('rejects 6 characters', () => {
    expect(passwordSchema.safeParse('123456').success).toBe(false);
  });
  it('accepts exactly 7 digits without other requirements', () => {
    expect(passwordSchema.safeParse('1234567').success).toBe(true);
  });
  it('accepts 7 lowercase letters without numbers or symbols', () => {
    expect(passwordSchema.safeParse('abcdefg').success).toBe(true);
  });
});