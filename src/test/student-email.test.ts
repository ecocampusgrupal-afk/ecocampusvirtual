import { describe, expect, it } from 'vitest';
import { emailUniversity, isReservationActive, isStudentEmail } from '../lib/student-email';

describe('institutional student email', () => {
  it.each([
    ['alumna@upao.edu.pe', 'UPAO'],
    ['N00123456@upn.pe', 'UPN'],
    ['alumno@ucvvirtual.edu.pe', 'UCV'],
    ['alumna@unitru.edu.pe', 'UNT'],
  ])('accepts %s for %s', (email, university) => {
    expect(isStudentEmail(email, university)).toBe(true);
  });

  it('rejects a non-institutional domain and a domain for another selected university', () => {
    expect(isStudentEmail('student@example.com')).toBe(false);
    expect(isStudentEmail('student@upao.edu.pe', 'UCV')).toBe(false);
  });

  it('matches an address domain to one of the four universities', () => {
    expect(emailUniversity('N00123456@UPN.PE')).toBe('UPN');
  });
});

describe('24-hour reservation expiry', () => {
  it('reserves only until the expiry timestamp', () => {
    const now = Date.parse('2026-11-18T12:00:00Z');
    expect(isReservationActive('2026-11-19T11:59:59Z', now)).toBe(true);
    expect(isReservationActive('2026-11-19T12:00:00Z', now)).toBe(false);
    expect(isReservationActive(null, now)).toBe(false);
  });
});