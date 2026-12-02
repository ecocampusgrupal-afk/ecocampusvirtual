import { describe, expect, it } from 'vitest';
import { isMaterialOwner } from '../lib/ecocampus';

describe('permisos para eliminar publicaciones', () => {
  it('permite eliminar solo cuando existe dueño y la sesión coincide con su id', () => {
    expect(isMaterialOwner('user-1', 'user-1')).toBe(true);
    expect(isMaterialOwner('user-1', 'user-2')).toBe(false);
    expect(isMaterialOwner(null, 'user-1')).toBe(false);
    expect(isMaterialOwner('user-1', undefined)).toBe(false);
  });
});
