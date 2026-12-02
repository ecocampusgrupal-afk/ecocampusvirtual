import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import assets from './source-assets.json';

export type Material = Database['public']['Tables']['materials']['Row'];
export const isMaterialOwner = (ownerId: string | null, userId: string | undefined) => Boolean(ownerId && userId && ownerId === userId);
export const sourceImages = assets;
const titles = ['Cálculo Multivariable - James Stewart 8va Ed.', 'Kit de Disección Quirúrgica + Estuche', 'Bata Blanca Laboratorio Reglamentaria Talla M', 'Regla T y Escalímetro Profesional Faber', 'Código Civil Peruano Comentado Jurista', 'Compendio Física Universitaria Resúmenes'];
const universities = ['UPAO', 'UNT', 'UCV', 'UPN', 'UPAO', 'UNT'];
const faculties = ['Facultad de Ingeniería','Facultad de Medicina','Facultad de Ciencias de la Salud','Facultad de Arquitectura y Diseño','Facultad de Derecho y Ciencias Políticas','Facultad de Ingeniería'];
const programs = ['Ingeniería de Sistemas y Computación','Medicina Humana','Estomatología / Odontología','Arquitectura y Urbanismo','Derecho','Ingeniería Industrial'];
const categories = ['Libros de Texto','Material Laboratorio','Indumentaria / Batas','Instrumentos','Libros de Texto','Guías o Apuntes'];
export const demoMaterials: Material[] = titles.map((title,i) => ({id:`00000000-0000-4000-8000-00000000000${i+1}`,owner_id:null,reserved_conversation_id:null,reserved_until:null,seller_email:null,title,university:universities[i] ?? "",faculty:faculties[i] ?? "",program:programs[i] ?? "",course:['Cálculo II','Anatomía','Talla M','Dibujo','Derecho Civil','Física'][i] ?? '',category:categories[i] ?? "",price:[35,48,25,22,30,0][i] ?? 0,description:'Ejemplar utilizado durante el semestre 2023-II. Todas las páginas se encuentran limpias, sin subrayados con resaltador permanente ni anotaciones en bolígrafo.',image:assets['2'][i+1]?.url ?? '',images:[],video:'',seller:['Carlos M.','Valeria R.','Andrea P.','Jorge S.','Camila T.','Comunidad Eco'][i] ?? '',rating:[4.9,5,4.8,4.9,4.9,5][i] ?? 5,condition:'Físico: 9/10 - Excelente',payments:['Yape','Plin','Efectivo'],meeting:'Biblioteca Central',status:'active',created_at:'2026-10-14T12:00:00Z'}));
export const money = (value: number) => value === 0 ? 'Gratis / Donación' : `S/ ${Number(value).toFixed(2)}`;
export const metadata = (title: string, description: string, image?: string) => ({meta:[{title:`${title} | EcoCampus`},{name:'description',content:description},{property:'og:title',content:`${title} | EcoCampus`},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'},...(image ? [{property:'og:image',content:image},{name:'twitter:image',content:image}] : [])]});
export const listMaterials = createServerFn({method:'GET'}).handler(async () => {
 const key=process.env['SUPABASE_PUBLISHABLE_KEY']!;
 const client=createClient<Database>(process.env['SUPABASE_URL']!,key,{auth:{persistSession:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers); if(key.startsWith('sb_')&&headers.get('Authorization')===`Bearer ${key}`)headers.delete('Authorization');headers.set('apikey',key);return fetch(input,{...init,headers});}}});
 const {data,error}=await client.from('materials').select('*').eq('status','active').order('created_at',{ascending:false});
 if(error)throw error;
 return [...(data??[]),...demoMaterials];
});
export const materialQuery = {queryKey:['materials'],queryFn:()=>listMaterials()};