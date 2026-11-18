export const universityEmailDomains: Record<string, string> = {
  UPAO: 'upao.edu.pe',
  UCV: 'ucvvirtual.edu.pe',
  UNT: 'unitru.edu.pe',
  UPN: 'upn.pe',
};

export function emailUniversity(email: string): string | null {
  const normalized = email.trim().toLowerCase();
  const parts = normalized.split('@');
  if (parts.length !== 2 || !parts[0]) return null;
  return Object.entries(universityEmailDomains).find(([, domain]) => domain === parts[1])?.[0] ?? null;
}

export function isStudentEmail(email: string, university?: string): boolean {
  const matchedUniversity = emailUniversity(email);
  return matchedUniversity !== null && (!university || university === matchedUniversity);
}

export function isReservationActive(reservedUntil: string | null | undefined, now = Date.now()): boolean {
  if (!reservedUntil) return false;
  const expiration = Date.parse(reservedUntil);
  return Number.isFinite(expiration) && expiration > now;
}