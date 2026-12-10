import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  ArrowRightLeft,
  CheckCheck,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Pause,
  Play,
  Star,
  Trash2,
} from 'lucide-react';
import { Layout } from '@/components/ecocampus/layout';
import {
  formatClockTime,
  formatElapsedTime,
  reservedUntilText,
  sortMisChatsByRecent,
  useMisChats,
} from '@/components/ecocampus/session';
import { useSession } from '@/components/ecocampus/session';
import { Button } from '@/components/ui/button';
import { metadata, money } from '@/lib/ecocampus';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const historyTabs = ['Todos', 'En coordinación', 'Publicaciones activas', 'Concluidas'] as const;
type HistoryTab = (typeof historyTabs)[number];

export const Route = createFileRoute('/canjes')({
  validateSearch: (search: Record<string, unknown>): { tab?: HistoryTab } => {
    const tab = historyTabs.find((candidate) => candidate === search['tab']);
    return tab ? { tab } : {};
  },
  head: () => metadata('Historial de intercambios', 'Coordina tus canjes y administra tus publicaciones académicas.'),
  component: History,
});

function History() {
  const { user } = useSession();
  const { tab: initialTab } = Route.useSearch();
  const [tab, setTab] = useState<HistoryTab>(initialTab ?? 'Todos');
  const [openRequests, setOpenRequests] = useState<Record<string, boolean>>({});
  const queryClient = useQueryClient();
  const chatsQuery = useMisChats();
  const { data: owned, error: ownedError } = useQuery({
    queryKey: ['owned-materials', user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('materials')
        .select('*')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const chats = sortMisChatsByRecent(chatsQuery.data ?? []);
  const rows = user ? (owned ?? []) : [];
  const visibleListings = rows.filter((material) => {
    if (tab === 'Todos') return true;
    if (tab === 'Publicaciones activas') return material.status === 'active';
    if (tab === 'Concluidas') return material.status === 'completed';
    return false;
  });

  async function status(id: string, current: string) {
    const { error } = await supabase.from('materials').update({ status: current === 'active' ? 'paused' : 'active' }).eq('id', id);
    if (error) toast.error(error.message);
    else {
      queryClient.invalidateQueries({ queryKey: ['owned-materials'] });
      queryClient.invalidateQueries({ queryKey: ['materials'] });
    }
  }

  return (
    <Layout title="Historial De Intercambios">
      <div className="section-heading">
        <div>
          <h1>Mis intercambios</h1>
          <p>Tu actividad en la comunidad</p>
        </div>
        <ArrowRightLeft className="text-primary" />
      </div>

      <div className="history-tabs">
        {historyTabs.map((name) => (
          <Button variant="outline" className={name === tab ? 'selected' : ''} key={name} onClick={() => setTab(name)}>
            {name}
          </Button>
        ))}
      </div>

      {chatsQuery.isError && <p role="alert">No se pudieron cargar tus conversaciones.</p>}
      {ownedError && <p role="alert">No se pudieron cargar tus publicaciones.</p>}

      {(tab === 'Todos' || tab === 'En coordinación') &&
        chats.map((chat) => {
          const activityAt = chat.last_message_at || chat.created_at;
          const reservation = reservedUntilText(chat.reserved_until);
          return (
            <article className="history-item" key={chat.conversation_id}>
              <div className="conversation-header">
                <div>
                  <span>En coordinación</span>
                  <h3>{chat.other_name || 'Estudiante'}</h3>
                  <small>
                    {chat.other_university} · {chat.other_program}
                  </small>
                </div>
                {reservation && <span className="reservation-label">{reservation}</span>}
              </div>
              <div className="conversation-material">
                <h4>{chat.material_title}</h4>
                <p>{chat.last_message || 'Aún no hay mensajes.'}</p>
                <small>
                  {formatElapsedTime(activityAt)} · {formatClockTime(activityAt)}
                </small>
              </div>
              <div className="history-actions">
                <Button asChild variant="secondary">
                  <Link to="/chat/$id" params={{ id: chat.conversation_id }}>
                    <MessageSquare />Abrir chat
                  </Link>
                </Button>
                <Button asChild>
                  <Link to="/calificar/$id" params={{ id: chat.material_id }}>
                    <CheckCheck />Confirmar entrega
                  </Link>
                </Button>
              </div>
            </article>
          );
        })}

      {visibleListings.map((material) => {
        const requests = chats.filter((chat) => chat.material_id === material.id && chat.my_role === 'vendedor');
        const isOpen = Boolean(openRequests[material.id]);
        return (
          <article className="history-item" key={material.id}>
            <span>
              {material.status === 'active'
                ? 'Publicación activa'
                : material.status === 'paused'
                  ? 'Publicación pausada'
                  : 'Concluida'}
            </span>
            <div className="history-item-inner">
              <img src={material.image} alt={material.title} />
              <div>
                <h3>{material.title}</h3>
                <strong className="price">{money(material.price)}</strong>
                <small>
                  {material.seller} · {material.university}
                </small>
              </div>
            </div>
            {material.status === 'active' && (
              <>
                <Button
                  variant="outline"
                  className="request-toggle"
                  aria-expanded={isOpen}
                  aria-controls={`requests-${material.id}`}
                  onClick={() => setOpenRequests((current) => ({ ...current, [material.id]: !current[material.id] }))}
                >
                  <span className="request-toggle-label">
                    <MessageSquare />Solicitudes ({requests.length})
                  </span>
                  {isOpen ? <ChevronUp /> : <ChevronDown />}
                </Button>
                {isOpen && (
                  <div className="request-list" id={`requests-${material.id}`}>
                    {requests.length === 0 ? (
                      <p className="empty-requests">Aún no tienes solicitudes.</p>
                    ) : (
                      requests.map((request) => {
                        const activityAt = request.last_message_at || request.created_at;
                        const reservation = reservedUntilText(request.reserved_until);
                        return (
                          <article className="request-row" key={request.conversation_id}>
                            <div className="request-row-main">
                              <div className="request-row-heading">
                                <strong>{request.other_name || 'Estudiante'}</strong>
                                {!request.seller_replied && <span className="request-new">Nueva</span>}
                              </div>
                              <small>
                                {request.other_university} · {request.other_program}
                              </small>
                              <small className="request-row-activity">
                                Escribió {formatElapsedTime(activityAt)}{reservation ? ` · ${reservation}` : ''}
                              </small>
                            </div>
                            <div className="request-row-actions">
                              <Button asChild variant="secondary">
                                <Link to="/chat/$id" params={{ id: request.conversation_id }}>
                                  <MessageSquare />Abrir chat
                                </Link>
                              </Button>
                            </div>
                          </article>
                        );
                      })
                    )}
                  </div>
                )}
              </>
            )}
            <div className="history-actions">
              <Button variant="secondary" onClick={() => status(material.id, material.status)}>
                {material.status === 'active' ? <Pause /> : <Play />}
                {material.status === 'active' ? 'Pausar' : 'Activar'}
              </Button>
              <Button
                variant="outline"
                aria-label={`Eliminar ${material.title}`}
                onClick={async () => {
                  if (!window.confirm('¿Eliminar esta publicación?')) return;
                  const { error } = await supabase.from('materials').delete().eq('id', material.id);
                  if (error) toast.error('No puedes eliminar un material con intercambios asociados.');
                  else {
                    queryClient.invalidateQueries({ queryKey: ['owned-materials'] });
                    queryClient.invalidateQueries({ queryKey: ['materials'] });
                  }
                }}
              >
                <Trash2 />Eliminar
              </Button>
            </div>
          </article>
        );
      })}

      {!chatsQuery.isPending && !chatsQuery.isError && tab === 'En coordinación' && chats.length === 0 && (
        <div className="empty-state">
          <ArrowRightLeft />
          <h2>Aún no tienes intercambios</h2>
          <p>Explora el catálogo o publica tu primer material.</p>
          <Button asChild>
            <Link to="/">Ir al Catálogo</Link>
          </Button>
        </div>
      )}
      {!chatsQuery.isPending && !chatsQuery.isError && tab === 'Publicaciones activas' && visibleListings.length === 0 && (
        <div className="empty-state">
          <ArrowRightLeft />
          <h2>No tienes publicaciones activas</h2>
          <Button asChild>
            <Link to="/publicar">Publicar material</Link>
          </Button>
        </div>
      )}
      {tab === 'Todos' && !chatsQuery.isPending && !ownedError && chats.length === 0 && rows.length === 0 && (
        <div className="empty-state">
          <ArrowRightLeft />
          <h2>Aún no tienes intercambios</h2>
          <p>Explora el catálogo o publica tu primer material.</p>
          <Button asChild>
            <Link to="/">Ir al Catálogo</Link>
          </Button>
        </div>
      )}
    </Layout>
  );
}