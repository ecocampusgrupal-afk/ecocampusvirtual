import { describe, expect, it } from 'vitest';
import { getQuickReplies } from '../routes/chat.$id';

const conversation = { buyer_id: 'buyer-1', seller_id: 'seller-1' };

describe('respuestas rápidas de coordinación', () => {
  it('muestra las respuestas del comprador en el orden indicado', () => {
    expect(getQuickReplies(conversation, 'buyer-1')).toEqual([
      'Hola, quiero adquirir el material',
      '¿Sigue disponible?',
      '¿Coordinamos el punto de entrega?',
      'Ya llegué al punto acordado',
      'Pagaré por Yape/Plin al recibir',
    ]);
  });

  it('muestra las respuestas del vendedor en el orden indicado', () => {
    expect(getQuickReplies(conversation, 'seller-1')).toEqual([
      'Hola, sí sigue disponible',
      'Coordinemos la entrega en el campus',
      'Ya llegué al punto acordado',
      'Demoro 5 minutos',
      'Gracias, intercambio concluido',
    ]);
  });

  it('no asigna respuestas si el usuario no pertenece a la conversación', () => {
    expect(getQuickReplies(conversation, 'other-user')).toEqual([]);
    expect(getQuickReplies(null, 'buyer-1')).toEqual([]);
  });
});
