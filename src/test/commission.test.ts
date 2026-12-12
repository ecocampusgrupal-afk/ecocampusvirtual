import { describe, expect, it } from 'vitest';
import { blocksPublishing, type MyCommission } from '@/components/ecocampus/commission';

const pendingCommission: MyCommission = {
  codigo: 'EC-123',
  monto: 5,
  estado: 'pending',
  material: 'Libro de prueba',
  yape_numero: '999999999',
  yape_titular: 'Estudiante',
  nota_admin: '',
};

describe('bloqueo de publicaciones por comisión', () => {
  it('bloquea nuevas publicaciones mientras existe una comisión pendiente', () => {
    expect(blocksPublishing(pendingCommission)).toBe(true);
  });

  it('mantiene el bloqueo mientras las administradoras verifican el pago', () => {
    expect(blocksPublishing({ ...pendingCommission, estado: 'under_review' })).toBe(true);
  });

  it('permite publicar cuando no hay una comisión', () => {
    expect(blocksPublishing(null)).toBe(false);
    expect(blocksPublishing(undefined)).toBe(false);
  });
});