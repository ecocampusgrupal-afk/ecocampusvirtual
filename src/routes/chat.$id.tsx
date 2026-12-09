import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, MapPin, Paperclip, Send, ShieldCheck, UserRound } from 'lucide-react';
import { Layout } from '@/components/ecocampus/layout';
import { useSession } from '@/components/ecocampus/session';
import {
  formatClockTime,
  misChatsKey,
  reservedUntilText,
  useMisChats,
} from '@/components/ecocampus/session';
import { Button } from '@/components/ui/button';
import { metadata, money } from '@/lib/ecocampus';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export const Route = createFileRoute('/chat/$id')({
  head: () => metadata('Chat interno y coordinación', 'Coordina la entrega de tu material en un punto seguro del campus.'),
  component: Chat,
});

export function getQuickReplies(role: 'comprador' | 'vendedor' | null | undefined) {
  if (role === 'comprador') {
    return [
      'Hola, quiero adquirir el material',
      '¿Sigue disponible?',
      '¿Coordinamos el punto de entrega?',
      'Ya llegué al punto acordado',
      'Pagaré por Yape/Plin al recibir',
    ];
  }
  if (role === 'vendedor') {
    return [
      'Hola, sí sigue disponible',
      'Coordinemos la entrega en el campus',
      'Ya llegué al punto acordado',
      'Demoro 5 minutos',
      'Gracias, intercambio concluido',
    ];
  }
  return [];
}

function Chat() {
  const { id: conversationId } = Route.useParams();
  const { user } = useSession();
  const chatsQuery = useMisChats();
  const chat = chatsQuery.data?.find((item) => item.conversation_id === conversationId);
  const queryClient = useQueryClient();
  const [text, setText] = useState('');

  const materialQuery = useQuery({
    queryKey: ['chat-material', chat?.material_id],
    enabled: Boolean(chat),
    queryFn: async () => {
      if (!chat) return null;
      const { data, error } = await supabase.from('materials').select('*').eq('id', chat.material_id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const messagesQuery = useQuery({
    queryKey: ['messages', conversationId],
    enabled: Boolean(chat),
    queryFn: async () => {
      if (!chat) return [];
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', chat.conversation_id)
        .order('created_at');
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (!chat) return;
    const channel = supabase
      .channel(`chat-${chat.conversation_id}-${Math.random().toString(36).slice(2)}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${chat.conversation_id}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['messages', chat.conversation_id] });
          queryClient.invalidateQueries({ queryKey: misChatsKey(user?.id) });
        },
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [chat?.conversation_id, queryClient, user?.id]);

  async function send(event?: FormEvent, body = text) {
    event?.preventDefault();
    const message = body.trim();
    if (!message) return;
    if (!chat || !user) {
      toast.info('Inicia sesión para enviar mensajes.');
      return;
    }
    const { error } = await supabase.from('messages').insert({
      conversation_id: chat.conversation_id,
      sender_id: user.id,
      body: message,
    });
    if (error) {
      toast.error('No se pudo enviar el mensaje. Inténtalo nuevamente.');
      return;
    }
    setText('');
    queryClient.invalidateQueries({ queryKey: ['messages', chat.conversation_id] });
    queryClient.invalidateQueries({ queryKey: misChatsKey(user.id) });
  }

  const material = materialQuery.data;
  const role = chat?.my_role === 'comprador' || chat?.my_role === 'vendedor' ? chat.my_role : null;
  const quickReplies = getQuickReplies(role);
  const reservation = reservedUntilText(chat?.reserved_until ?? null);

  if (chatsQuery.isPending) {
    return <Layout title="Chat" back><p role="status">Cargando conversación…</p></Layout>;
  }
  if (chatsQuery.isError) {
    return <Layout title="Chat" back><p role="alert">No se pudo cargar esta conversación.</p></Layout>;
  }
  if (!chat) {
    return <Layout title="Chat" back><p role="alert">No se encontró esta conversación.</p></Layout>;
  }
  if (materialQuery.isPending) {
    return <Layout title="Chat" back><p role="status">Cargando material…</p></Layout>;
  }
  if (materialQuery.isError || !material) {
    return <Layout title="Chat" back><p role="alert">No se pudo cargar el material de esta conversación.</p></Layout>;
  }

  return (
    <Layout title="Chat Interno Y Coordinación" back>
      <div className="chat-wrap">
        <div className="chat-person">
          <span className="seller-avatar flex items-center justify-center bg-secondary"><UserRound /></span>
          <div>
            <h3>{chat.other_name || 'Estudiante'} <ShieldCheck size={15} className="inline text-primary" /></h3>
            <small>{chat.other_university} · {role === 'vendedor' ? 'Comprador' : 'Vendedor'}</small>
          </div>
        </div>

        <div className="chat-material">
          <img src={material.image} alt={material.title} />
          <div>
            <h3>{material.title}</h3>
            <strong className="price">{money(material.price)}</strong>
            <p className="text-xs text-muted-foreground mt-2">Pago directo acordado vía Yape / Plin</p>
            {reservation && <p className="reservation-label chat-reservation">{reservation}</p>}
          </div>
        </div>

        <div className="chat-safe">
          <ShieldCheck size={22} />
          <p>Reunión sugerida dentro del campus universitario por iluminación, cámaras y vigilancia institucional.</p>
        </div>
        <div className="chat-date">Hoy</div>
        {messagesQuery.isError && <p role="alert">No se pudieron cargar los mensajes.</p>}
        {(messagesQuery.data ?? []).map((message) => (
          <div key={message.id} className={`message ${message.sender_id === user?.id ? 'sent' : ''}`}>
            {message.body}
            <small>{formatClockTime(message.created_at)}</small>
          </div>
        ))}

        {quickReplies.length > 0 && (
          <div className="quick-replies">
            {quickReplies.map((message) => (
              <Button variant="secondary" key={message} onClick={() => send(undefined, message)}>
                {message}
              </Button>
            ))}
          </div>
        )}

        <div className="mt-8">
          <p className="text-xs text-muted-foreground mb-3">¿Hicieron la entrega física en el campus?</p>
          <Button asChild className="wide-cta">
            <Link to="/calificar/$id" params={{ id: chat.material_id }}>
              <CheckCircle2 />Confirmar entrega y calificar intercambio
            </Link>
          </Button>
        </div>

        <form className="chat-compose" onSubmit={(event) => send(event)}>
          <Button type="button" variant="ghost" size="icon" aria-label="Adjuntar" onClick={() => toast.info('Las fotos del material están disponibles en la publicación.')}>
            <Paperclip />
          </Button>
          <input
            aria-label="Mensaje"
            placeholder="Escribe un mensaje para coordinar..."
            maxLength={4000}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <Button type="submit" size="icon" aria-label="Enviar mensaje">
            <Send />
          </Button>
        </form>
      </div>
    </Layout>
  );
}