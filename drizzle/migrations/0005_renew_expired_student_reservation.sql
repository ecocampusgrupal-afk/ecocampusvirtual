CREATE OR REPLACE FUNCTION public.renew_ecocampus_material_reservation(_conversation_id uuid) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_material_id uuid;
  v_status text;
  v_reserved_until timestamptz;
  v_reserved_conversation_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN false;
  END IF;

  SELECT material_id INTO v_material_id
  FROM public.conversations
  WHERE id = _conversation_id AND buyer_id = auth.uid();
  IF NOT FOUND THEN
    RETURN false;
  END IF;

  SELECT status, reserved_until, reserved_conversation_id
  INTO v_status, v_reserved_until, v_reserved_conversation_id
  FROM public.materials
  WHERE id = v_material_id
  FOR UPDATE;

  IF NOT FOUND OR v_status <> 'active' OR (v_reserved_until > now() AND v_reserved_conversation_id <> _conversation_id) THEN
    RETURN false;
  END IF;

  UPDATE public.materials
  SET reserved_until = now() + interval '24 hours', reserved_conversation_id = _conversation_id
  WHERE id = v_material_id;
  RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.renew_ecocampus_material_reservation(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.renew_ecocampus_material_reservation(uuid) TO authenticated;