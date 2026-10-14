import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from './session';
import { toast } from 'sonner';
import type { Material } from '@/lib/ecocampus';
export function useFavorites() {
 const {user}=useSession();const qc=useQueryClient();
 const query=useQuery({queryKey:['favorites',user?.id],enabled:!!user,queryFn:async()=>{if(!user)return [];const {data,error}=await supabase.from('favorites').select('material_id').eq('user_id',user.id);if(error)throw error;return data.map(x=>x.material_id);}});
 async function toggle(m:Material) {if(!user){toast.info('Inicia sesión para guardar materiales.');return;}if(!m.owner_id){toast.info('Este recurso es una muestra del catálogo.');return;}const saved=query.data?.includes(m.id);const {error}=saved?await supabase.from('favorites').delete().eq('user_id',user.id).eq('material_id',m.id):await supabase.from('favorites').insert({user_id:user.id,material_id:m.id});if(error){toast.error(error.message);return;}await qc.invalidateQueries({queryKey:['favorites']});toast.success(saved?'Material eliminado de favoritos':'Material guardado');}
 return {ids:query.data??[],toggle};
}