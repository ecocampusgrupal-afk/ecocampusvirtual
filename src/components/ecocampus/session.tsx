import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import type { Database } from '@/integrations/supabase/types';
import { supabase } from '@/integrations/supabase/client';

const SessionContext = createContext<{ user: User | null; ready: boolean }>({ user: null, ready: false });

export type MisChat = Database['public']['Functions']['mis_chats']['Returns'][number];

export const misChatsKey = (userId: string | null | undefined) => ['mis-chats', userId ?? null] as const;

export function sortMisChatsByRecent(chats: readonly MisChat[]) {
  return [...chats].sort((a, b) => {
    const aTime = Date.parse(a.last_message_at || a.created_at);
    const bTime = Date.parse(b.last_message_at || b.created_at);
    return bTime - aTime;
  });
}

export function findBuyerConversation(chats: readonly MisChat[], materialId: string) {
  return chats.find((chat) => chat.material_id === materialId && chat.my_role === 'comprador');
}

export function hasUnreadSellerRequests(chats: readonly MisChat[]) {
  return chats.some((chat) => chat.my_role === 'vendedor' && !chat.seller_replied);
}

export function formatElapsedTime(timestamp: string, now = Date.now()) {
  const parsed = Date.parse(timestamp);
  if (Number.isNaN(parsed)) return 'sin actividad';
  const elapsed = Math.max(0, now - parsed);
  if (elapsed < 60_000) return 'ahora';
  if (elapsed < 3_600_000) return `hace ${Math.floor(elapsed / 60_000)} min`;
  if (elapsed < 86_400_000) return `hace ${Math.floor(elapsed / 3_600_000)} h`;
  return `hace ${Math.floor(elapsed / 86_400_000)} d`;
}

export function formatClockTime(timestamp: string) {
  return new Date(timestamp).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
}

export function reservedUntilText(reservedUntil: string | null, now = Date.now()) {
  if (!reservedUntil) return null;
  const timestamp = Date.parse(reservedUntil);
  if (Number.isNaN(timestamp) || timestamp <= now) return null;
  return `Apartado hasta ${formatClockTime(reservedUntil)}`;
}

export function useMisChats({ polling = false }: { polling?: boolean } = {}) {
  const { user } = useSession();
  return useQuery({
    queryKey: misChatsKey(user?.id),
    enabled: Boolean(user),
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase.rpc('mis_chats');
      if (error) throw error;
      return data ?? [];
    },
    refetchInterval: polling ? 30_000 : false,
    refetchOnWindowFocus: true,
  });
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const queryClient = useQueryClient();
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setReady(true);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (!['SIGNED_IN', 'SIGNED_OUT', 'USER_UPDATED'].includes(event)) return;
      supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
      router.invalidate();
      if (event !== 'SIGNED_OUT') queryClient.invalidateQueries();
    });
    return () => subscription.unsubscribe();
  }, [queryClient, router]);

  return <SessionContext.Provider value={{ user, ready }}>{children}</SessionContext.Provider>;
}

export const useSession = () => useContext(SessionContext);