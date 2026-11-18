ALTER TABLE public.materials ADD COLUMN reserved_until timestamptz, ADD COLUMN seller_email text;

UPDATE public.materials AS m
SET seller_email = u.email
FROM auth.users AS u
WHERE m.owner_id = u.id AND m.seller_email IS NULL;

CREATE OR REPLACE FUNCTION public.validate_ecocampus_student_email() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.email IS NULL OR lower(split_part(NEW.email, '@', 2)) NOT IN ('upao.edu.pe', 'ucvvirtual.edu.pe', 'unitru.edu.pe', 'upn.pe') THEN
    RAISE EXCEPTION 'Usa tu correo universitario de UPAO, UCV, UNT o UPN.' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_ecocampus_student_email
BEFORE INSERT OR UPDATE OF email ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.validate_ecocampus_student_email();

CREATE OR REPLACE FUNCTION public.reserve_ecocampus_material_on_conversation() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_owner_id uuid;
  v_status text;
  v_reserved_until timestamptz;
BEGIN
  SELECT owner_id, status, reserved_until
  INTO v_owner_id, v_status, v_reserved_until
  FROM public.materials
  WHERE id = NEW.material_id
  FOR UPDATE;

  IF NOT FOUND OR v_owner_id IS NULL OR v_owner_id <> NEW.seller_id OR v_owner_id = NEW.buyer_id OR v_status <> 'active' THEN
    RAISE EXCEPTION 'Este material ya no está disponible para coordinar.' USING ERRCODE = 'P0001';
  END IF;

  IF v_reserved_until IS NOT NULL AND v_reserved_until > now() THEN
    RAISE EXCEPTION 'Este material ya está apartado hasta que venza el plazo de 24 horas.' USING ERRCODE = 'P0001';
  END IF;

  UPDATE public.materials
  SET reserved_until = now() + interval '24 hours'
  WHERE id = NEW.material_id;

  RETURN NEW;
END;
$$;

CREATE TRIGGER reserve_ecocampus_material_on_conversation
BEFORE INSERT ON public.conversations
FOR EACH ROW EXECUTE FUNCTION public.reserve_ecocampus_material_on_conversation();

CREATE OR REPLACE FUNCTION public.complete_reviewed_material() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.materials
  SET status = 'completed', reserved_until = NULL
  WHERE id = (SELECT material_id FROM public.conversations WHERE id = NEW.conversation_id AND buyer_id = NEW.user_id);
  RETURN NEW;
END;
$$;