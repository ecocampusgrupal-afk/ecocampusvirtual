ALTER TABLE public.materials ADD COLUMN reserved_conversation_id uuid REFERENCES public.conversations(id);

CREATE TABLE public.material_contacts (
  material_id uuid PRIMARY KEY REFERENCES public.materials(id) ON DELETE CASCADE,
  seller_id uuid NOT NULL,
  seller_email text NOT NULL
);
GRANT SELECT ON public.material_contacts TO authenticated;
GRANT ALL ON public.material_contacts TO service_role;
ALTER TABLE public.material_contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY active_material_contacts_read ON public.material_contacts FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.materials AS m WHERE m.id = material_contacts.material_id AND m.status = 'active'));

INSERT INTO public.material_contacts (material_id, seller_id, seller_email)
SELECT id, owner_id, seller_email FROM public.materials
WHERE owner_id IS NOT NULL AND seller_email IS NOT NULL
ON CONFLICT (material_id) DO UPDATE SET seller_id = EXCLUDED.seller_id, seller_email = EXCLUDED.seller_email;

REVOKE SELECT ON public.materials FROM anon;
GRANT SELECT (id, owner_id, title, university, faculty, program, course, category, price, description, image, images, video, seller, rating, condition, payments, meeting, status, created_at, reserved_until, reserved_conversation_id) ON public.materials TO anon;
COMMENT ON COLUMN public.materials.seller_email IS 'DEPRECATED: replaced by public.material_contacts.seller_email to keep seller contact out of public catalog reads';

CREATE OR REPLACE FUNCTION public.validate_ecocampus_student_email() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_domain text;
  v_university text;
  v_expected_domain text;
BEGIN
  v_domain := lower(split_part(coalesce(NEW.email, ''), '@', 2));
  IF v_domain NOT IN ('upao.edu.pe', 'ucvvirtual.edu.pe', 'unitru.edu.pe', 'upn.pe') THEN
    RAISE EXCEPTION 'Usa tu correo universitario de UPAO, UCV, UNT o UPN.' USING ERRCODE = 'check_violation';
  END IF;

  v_university := upper(coalesce(NEW.raw_user_meta_data->>'university', ''));
  v_expected_domain := CASE v_university
    WHEN 'UPAO' THEN 'upao.edu.pe'
    WHEN 'UCV' THEN 'ucvvirtual.edu.pe'
    WHEN 'UNT' THEN 'unitru.edu.pe'
    WHEN 'UPN' THEN 'upn.pe'
    ELSE NULL
  END;
  IF v_expected_domain IS NOT NULL AND v_domain <> v_expected_domain THEN
    RAISE EXCEPTION 'El dominio del correo no corresponde a la universidad seleccionada.' USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.sync_ecocampus_material_contact() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_email text;
BEGIN
  IF NEW.owner_id IS NULL THEN
    DELETE FROM public.material_contacts WHERE material_id = NEW.id;
    RETURN NEW;
  END IF;

  SELECT email INTO v_email FROM auth.users WHERE id = NEW.owner_id;
  IF v_email IS NOT NULL THEN
    INSERT INTO public.material_contacts (material_id, seller_id, seller_email)
    VALUES (NEW.id, NEW.owner_id, v_email)
    ON CONFLICT (material_id) DO UPDATE SET seller_id = EXCLUDED.seller_id, seller_email = EXCLUDED.seller_email;
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER sync_ecocampus_material_contact
AFTER INSERT OR UPDATE OF owner_id ON public.materials
FOR EACH ROW EXECUTE FUNCTION public.sync_ecocampus_material_contact();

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
  SET reserved_until = now() + interval '24 hours', reserved_conversation_id = NEW.id
  WHERE id = NEW.material_id;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.complete_reviewed_material() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_material_id uuid;
BEGIN
  SELECT material_id INTO v_material_id
  FROM public.conversations
  WHERE id = NEW.conversation_id AND buyer_id = NEW.user_id;

  UPDATE public.materials
  SET status = 'completed', reserved_until = NULL, reserved_conversation_id = NULL
  WHERE id = v_material_id
    AND reserved_conversation_id = NEW.conversation_id
    AND reserved_until > now();

  IF NOT FOUND THEN
    RAISE EXCEPTION 'El apartado de 24 horas venció o fue liberado. Coordina nuevamente antes de confirmar la entrega.' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END;
$$;