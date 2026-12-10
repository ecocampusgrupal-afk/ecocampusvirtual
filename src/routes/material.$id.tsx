import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { BookOpen, Clock, Heart, MapPin, MessageSquare, Share2, ShieldCheck, Star, UserRound, X } from 'lucide-react';
import { Layout } from '@/components/ecocampus/layout';
import { useFavorites } from '@/components/ecocampus/use-favorites';
import { findBuyerConversation, misChatsKey, useSession } from '@/components/ecocampus/session';
import { Button } from '@/components/ui/button';
import { materialQuery, metadata, money, demoMaterials, sourceImages } from '@/lib/ecocampus';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export const Route = createFileRoute('/material/$id')({
  loader: ({ context }) => context.queryClient.ensureQueryData(materialQuery),
  head: ({ params, loaderData }) => {
    const material = loaderData?.find((item) => item.id === params.id);
    return metadata(
      material?.title ?? 'Detalle del material',
      'Consulta el material, su estado y puntos seguros de encuentro en Trujillo.',
      material?.image,
    );
  },
  component: Detail,
});

function Detail() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(materialQuery);
  const material = data.find((item) => item.id === id);
  const { ids, toggle } = useFavorites();
  const { user } = useSession();
  const [photo, setPhoto] = useState(0);
  const [reviews, setReviews] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const requestMaterial = useMutation({
    mutationFn: async () => {
      if (!user || !material?.owner_id) throw new Error('No se puede iniciar esta conversación.');

      const { data: currentChats, error: chatsError } = await supabase.rpc('mis_chats');
      if (chatsError) throw chatsError;
      const existing = findBuyerConversation(currentChats ?? [], material.id);
      if (existing) return existing.conversation_id;

      const { data: created, error: createError } = await supabase
        .from('conversations')
        .insert({ material_id: material.id, buyer_id: user.id, seller_id: material.owner_id })
        .select('id')
        .single();
      if (!createError && created?.id) return created.id;

      // If another request created this conversation at the same time, reuse it.
      const { data: refreshedChats, error: refreshError } = await supabase.rpc('mis_chats');
      if (!refreshError) {
        const concurrentChat = findBuyerConversation(refreshedChats ?? [], material.id);
        if (concurrentChat) return concurrentChat.conversation_id;
      }
      throw createError ?? refreshError ?? new Error('No se pudo iniciar esta conversación.');
    },
    onSuccess: async (conversationId) => {
      if (user) await queryClient.invalidateQueries({ queryKey: misChatsKey(user.id) });
      await navigate({ to: '/chat/$id', params: { id: conversationId } });
    },
    onError: () => toast.error('No se pudo iniciar el chat. Inténtalo nuevamente.'),
  });

  if (!material) {
    return (
      <Layout title="Material no encontrado" back>
        <h1>Este material ya no está disponible</h1>
        <Button asChild><Link to="/">Volver al catálogo</Link></Button>
      </Layout>
    );
  }

  const images = material.images.length
    ? material.images
    : [material.image, ...(material.id === demoMaterials[0]?.id ? sourceImages['3'].slice(1, 4).map((asset) => asset.url) : [])];

  return (
    <Layout title="Detalle Del Material" back>
      <div className="detail-badges">
        <span className="tag">
          <ShieldCheck />{material.owner_id ? 'Publicación' : 'Material de muestra'} {material.university}
        </span>
        <Button variant="ghost" size="icon" className="ml-auto" aria-label="Guardar material" onClick={() => toggle(material)}>
          <Heart className={ids.includes(material.id) ? 'text-destructive' : ''} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Compartir material"
          onClick={async () => {
            await navigator.clipboard.writeText(window.location.href);
            toast.success('Enlace copiado');
          }}
        >
          <Share2 />
        </Button>
      </div>

      <div className="detail-grid">
        <div className="detail-gallery">
          <img src={images[photo] ?? material.image} alt={material.title} />
          <div className="gallery-thumbs">
            {images.map((image, index) => (
              <Button key={image} variant="outline" aria-label={`Foto ${index + 1}`} onClick={() => setPhoto(index)}>
                <img src={image} alt={`Foto ${index + 1} del material`} />
              </Button>
            ))}
          </div>
          {material.video && <video controls src={material.video} className="w-full mt-4 rounded-lg" />}
          <section className="detail-section">
            <h2><MapPin />Puntos de Encuentro Seguros</h2>
            <div className="detail-block">
              <h3>Campus {material.university} Trujillo</h3>
              <p>{material.meeting}. Entrega presencial coordinada dentro del campus.</p>
            </div>
          </section>
        </div>

        <div className="detail-info">
          <div className="detail-badges">
            <span className="tag">● Disponible</span>
            <span className="tag"><Star />{material.condition}</span>
          </div>
          <span className="tag"><BookOpen />{material.university} · {material.program} · {material.course}</span>
          <h1>{material.title}</h1>
          <div className="detail-price">
            {money(material.price)} <small className="text-xs font-normal">Precio cerrado estudiante</small>
          </div>
          <div className="detail-badges">
            {material.payments.map((payment) => (
              <span className="tag" key={payment}>
                {payment === 'Efectivo' ? 'Efectivo contraentrega' : `Acepta ${payment}`}
              </span>
            ))}
          </div>

          <section className="detail-section">
            <h2><BookOpen />Descripción del Recurso</h2>
            <div className="detail-block"><p>{material.description}</p></div>
          </section>

          <section className="detail-section">
            <h2><UserRound />Vendedor</h2>
            <div className="detail-block">
              <div className="seller-profile">
                <span className="banner-icon"><UserRound size={35} /></span>
                <div>
                  <h3>{material.seller}</h3>
                  <small>Estudiante · {material.university}</small>
                </div>
                <ShieldCheck size={18} className="text-primary" />
              </div>
              <div className="seller-stats">
                <div>
                  <Star size={15} className="inline text-primary" /> {material.rating} / 5.0
                  <small>Valoraciones de la comunidad</small>
                </div>
                <div>
                  <Clock size={15} className="inline text-primary" /> ~10 min
                  <small>Respuesta promedio</small>
                </div>
              </div>
              <Button variant="secondary" className="w-full mt-3 text-xs" onClick={() => setReviews(true)}>
                Ver historial y comentarios de compañeros
              </Button>
            </div>
          </section>

          <div className="detail-actions">
            <div>
              <small>Importe pactado</small>
              <strong>{money(material.price)}</strong>
            </div>
            {!material.owner_id ? (
              <Button variant="secondary" type="button" disabled><MessageSquare />Muestra · sin chat real</Button>
            ) : !user ? (
              <Button asChild><Link to="/auth"><MessageSquare />Iniciar sesión para solicitar</Link></Button>
            ) : user.id === material.owner_id ? (
              <Button variant="secondary" type="button" disabled><MessageSquare />Tu publicación</Button>
            ) : (
              <Button type="button" onClick={() => requestMaterial.mutate()} disabled={requestMaterial.isPending}>
                <MessageSquare />{requestMaterial.isPending ? 'Abriendo chat…' : 'Solicitar material'}
              </Button>
            )}
          </div>
        </div>
      </div>

      {reviews && (
        <div className="dialog-overlay" onClick={() => setReviews(false)}>
          <div className="dialog-box" onClick={(event) => event.stopPropagation()}>
            <div className="dialog-heading">
              <h2>Historial de {material.seller}</h2>
              <Button variant="ghost" size="icon" aria-label="Cerrar" onClick={() => setReviews(false)}><X /></Button>
            </div>
            <h1>{material.rating} <Star className="inline text-star" /></h1>
            <p>
              {material.owner_id
                ? 'Las reseñas aparecen después de intercambios confirmados.'
                : 'Perfil de muestra de los diseños proporcionados.'}
            </p>
            <Button className="w-full" onClick={() => setReviews(false)}>Entendido</Button>
          </div>
        </div>
      )}
    </Layout>
  );
}