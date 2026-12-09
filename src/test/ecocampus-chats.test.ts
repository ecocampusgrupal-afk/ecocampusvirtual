import { describe, expect, it } from 'vitest';
import {
  findBuyerConversation,
  formatElapsedTime,
  hasUnreadSellerRequests,
  reservedUntilText,
  sortMisChatsByRecent,
  type MisChat,
} from '@/components/ecocampus/session';

const makeChat = (overrides: Partial<MisChat> = {}): MisChat => ({
  conversation_id: 'conversation-1',
  material_id: 'material-1',
  material_title: 'Libro de prueba',
  my_role: 'comprador',
  other_name: 'Estudiante',
  other_university: 'UNT',
  other_program: 'Medicina Humana',
  created_at: '2026-12-08T10:00:00.000Z',
  last_message: 'Hola',
  last_message_at: '2026-12-08T10:05:00.000Z',
  seller_replied: true,
  reserved_until: null,
  ...overrides,
});

describe('conversaciones de EcoCampus', () => {
  it('abre la conversación del comprador para el material solicitado', () => {
    const sellerChat = makeChat({ conversation_id: 'seller-chat', my_role: 'vendedor' });
    const buyerChat = makeChat({ conversation_id: 'buyer-chat' });

    expect(findBuyerConversation([sellerChat, buyerChat], 'material-1')?.conversation_id).toBe('buyer-chat');
    expect(findBuyerConversation([buyerChat], 'another-material')).toBeUndefined();
  });

  it('ordena las conversaciones por la actividad más reciente', () => {
    const older = makeChat({ conversation_id: 'older', last_message_at: '2026-12-08T10:05:00.000Z' });
    const newer = makeChat({ conversation_id: 'newer', last_message_at: '2026-12-08T10:15:00.000Z' });

    expect(sortMisChatsByRecent([older, newer]).map((chat) => chat.conversation_id)).toEqual(['newer', 'older']);
  });

  it('marca avisos solo cuando el usuario es vendedor y aún no respondió', () => {
    expect(hasUnreadSellerRequests([makeChat({ my_role: 'comprador', seller_replied: false })])).toBe(false);
    expect(hasUnreadSellerRequests([makeChat({ my_role: 'vendedor', seller_replied: false })])).toBe(true);
  });

  it('expresa cuánto hace que llegó el mensaje', () => {
    expect(formatElapsedTime('2026-12-08T10:13:00.000Z', Date.parse('2026-12-08T10:15:00.000Z'))).toBe('hace 2 min');
  });

  it('muestra la reserva futura y oculta la vencida', () => {
    const now = Date.parse('2026-12-08T10:00:00.000Z');

    expect(reservedUntilText('2026-12-08T11:30:00.000Z', now)).toMatch(/^Apartado hasta /);
    expect(reservedUntilText('2026-12-08T09:30:00.000Z', now)).toBeNull();
  });
});