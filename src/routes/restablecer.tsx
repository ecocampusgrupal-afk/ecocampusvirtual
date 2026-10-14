import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { Layout } from '@/components/ecocampus/layout';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { metadata } from '@/lib/ecocampus';
import { toast } from 'sonner';
import { authErrorMessage, passwordSchema } from '@/lib/auth-feedback';
export const Route=createFileRoute('/restablecer')({head:()=>metadata('Restablecer contraseña','Configura una nueva contraseña para tu cuenta EcoCampus.'),component:Reset});
function Reset(){const [password,setPassword]=useState('');const navigate=useNavigate();async function submit(e:FormEvent){e.preventDefault();const result=passwordSchema.safeParse(password);if(!result.success){toast.error(result.error.issues[0]?.message??'La contraseña debe tener al menos 8 caracteres.');return;}const {error}=await supabase.auth.updateUser({password});if(error)toast.error(authErrorMessage(error));else{toast.success('Contraseña actualizada');navigate({to:'/'});}}return <Layout title="Restablecer contraseña"><form className="auth-page form-section field-stack" onSubmit={submit}><h1>Nueva contraseña</h1><label><span>Contraseña (mínimo 8 caracteres)</span><input type="password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)}/></label><Button type="submit">Guardar contraseña</Button></form></Layout>;}