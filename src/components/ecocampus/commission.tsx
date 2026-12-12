import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
import { toast } from 'sonner';
import { useSession } from './session';

export type MyCommission = Database['public']['Functions']['mi_comision']['Returns'][number];

export const myCommissionKey = (userId: string | null | undefined) => ['my-commission', userId ?? null] as const;

export function blocksPublishing(commission: MyCommission | null | undefined) {
  return commission !== null && commission !== undefined;
}

export function useMyCommission() {
  const { user } = useSession();
  return useQuery({
    queryKey: myCommissionKey(user?.id),
    enabled: Boolean(user),
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase.rpc('mi_comision');
      if (error) throw error;
      return data?.[0] ?? null;
    },
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });
}

export function CommissionPanel({ commission }: { commission: MyCommission }) {
  const { user } = useSession();
  const queryClient = useQueryClient();
  const [operation, setOperation] = useState('');
  const [busy, setBusy] = useState(false);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(commission.codigo);
      toast.success('Código copiado');
    } catch {
      toast.error('No se pudo copiar el código.');
    }
  }

  async function reportPayment() {
    if (!user || !operation.trim()) return;
    setBusy(true);
    try {
      const { error } = await supabase.rpc('reportar_pago_comision', {
        p_codigo: commission.codigo,
        p_operacion: operation.trim(),
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success('Pago reportado. Las administradoras lo verificarán');
      setOperation('');
      await queryClient.invalidateQueries({ queryKey: myCommissionKey(user.id) });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo reportar el pago.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="commission-panel" aria-label="Comisión de venta pendiente">
      <p className="commission-message">
        Venta concluida: debes pagar tu comisión de S/ {Number(commission.monto).toFixed(2)} por «{commission.material}»
      </p>
      <div className="commission-code">
        <strong>Código: <code>{commission.codigo}</code></strong>
        <Button type="button" variant="outline" size="sm" onClick={copyCode}>
          <Copy />Copiar
        </Button>
      </div>
      <p className="commission-instructions">
        Yapea a {commission.yape_numero} a nombre de {commission.yape_titular} y escribe el código en el mensaje
      </p>
      {commission.estado === 'pending' ? (
        <form
          className="commission-payment-form"
          onSubmit={(event) => {
            event.preventDefault();
            void reportPayment();
          }}
        >
          <label>
            <span>Número de operación</span>
            <input
              required
              aria-label="Número de operación"
              value={operation}
              onChange={(event) => setOperation(event.target.value)}
            />
          </label>
          <Button type="submit" disabled={busy || !operation.trim()}>
            {busy ? 'Enviando…' : 'Ya pagué'}
          </Button>
        </form>
      ) : (
        <p className="commission-review-status">En verificación por las administradoras</p>
      )}
      {commission.nota_admin?.trim() && <p className="commission-note">Observación: {commission.nota_admin}</p>}
    </section>
  );
}

export function CommissionEntryGate() {
  const { user } = useSession();
  const { data: commission } = useMyCommission();
  const [shownKey, setShownKey] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const currentKey = user && commission ? `${user.id}:${commission.codigo}` : null;

  useEffect(() => {
    if (commission?.estado !== 'pending' || !currentKey) {
      setOpen(false);
      return;
    }
    if (shownKey !== currentKey) {
      setShownKey(currentKey);
      setOpen(true);
    }
  }, [commission?.estado, currentKey, shownKey]);

  if (!open || commission?.estado !== 'pending') return null;

  return (
    <div className="dialog-overlay commission-overlay">
      <section className="dialog-box commission-dialog" role="dialog" aria-modal="true" aria-labelledby="commission-dialog-title">
        <div className="dialog-heading">
          <h2 id="commission-dialog-title">Comisión pendiente</h2>
          <Button variant="ghost" size="icon" aria-label="Cerrar aviso de comisión" onClick={() => setOpen(false)}>
            <X />
          </Button>
        </div>
        <CommissionPanel commission={commission} />
      </section>
    </div>
  );
}