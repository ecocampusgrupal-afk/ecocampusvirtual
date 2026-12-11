export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      app_settings: {
        Row: {
          key: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          value: string
        }
        Update: {
          key?: string
          value?: string
        }
        Relationships: []
      }
      commissions: {
        Row: {
          admin_note: string | null
          amount: number
          code: string
          created_at: string
          id: string
          material_id: string | null
          material_title: string | null
          operation_ref: string | null
          paid_at: string | null
          reported_at: string | null
          sale_price: number | null
          seller_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          amount: number
          code: string
          created_at?: string
          id?: string
          material_id?: string | null
          material_title?: string | null
          operation_ref?: string | null
          paid_at?: string | null
          reported_at?: string | null
          sale_price?: number | null
          seller_id: string
          status?: string
        }
        Update: {
          admin_note?: string | null
          amount?: number
          code?: string
          created_at?: string
          id?: string
          material_id?: string | null
          material_title?: string | null
          operation_ref?: string | null
          paid_at?: string | null
          reported_at?: string | null
          sale_price?: number | null
          seller_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "commissions_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          buyer_id: string
          created_at: string
          id: string
          material_id: string
          seller_confirmed_at: string | null
          seller_id: string
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          created_at?: string
          id?: string
          material_id: string
          seller_confirmed_at?: string | null
          seller_id: string
        }
        Update: {
          buyer_id?: string
          created_at?: string
          id?: string
          material_id?: string
          seller_confirmed_at?: string | null
          seller_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          created_at: string
          material_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          material_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          material_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
        ]
      }
      material_contacts: {
        Row: {
          material_id: string
          seller_email: string
          seller_id: string
        }
        ComputedFields: never
        Insert: {
          material_id: string
          seller_email: string
          seller_id: string
        }
        Update: {
          material_id?: string
          seller_email?: string
          seller_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "material_contacts_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: true
            referencedRelation: "materials"
            referencedColumns: ["id"]
          },
        ]
      }
      materials: {
        Row: {
          category: string
          condition: string
          course: string
          created_at: string
          description: string
          faculty: string
          id: string
          image: string
          images: string[]
          meeting: string
          owner_id: string | null
          payments: string[]
          price: number
          program: string
          rating: number
          reserved_conversation_id: string | null
          reserved_until: string | null
          seller: string
          seller_email: string | null
          status: string
          title: string
          university: string
          video: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          condition?: string
          course?: string
          created_at?: string
          description?: string
          faculty: string
          id?: string
          image?: string
          images?: string[]
          meeting?: string
          owner_id?: string | null
          payments?: string[]
          price?: number
          program: string
          rating?: number
          reserved_conversation_id?: string | null
          reserved_until?: string | null
          seller?: string
          seller_email?: string | null
          status?: string
          title: string
          university: string
          video?: string
        }
        Update: {
          category?: string
          condition?: string
          course?: string
          created_at?: string
          description?: string
          faculty?: string
          id?: string
          image?: string
          images?: string[]
          meeting?: string
          owner_id?: string | null
          payments?: string[]
          price?: number
          program?: string
          rating?: number
          reserved_conversation_id?: string | null
          reserved_until?: string | null
          seller?: string
          seller_email?: string | null
          status?: string
          title?: string
          university?: string
          video?: string
        }
        Relationships: [
          {
            foreignKeyName: "materials_reserved_conversation_id_fkey"
            columns: ["reserved_conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string
          conversation_id: string
          created_at: string
          id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          conversation_id: string
          created_at?: string
          id?: string
          sender_id: string
        }
        Update: {
          body?: string
          conversation_id?: string
          created_at?: string
          id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          cycle: number
          faculty: string
          full_name: string
          id: string
          program: string
          university: string
        }
        ComputedFields: never
        Insert: {
          cycle?: number
          faculty?: string
          full_name?: string
          id: string
          program?: string
          university?: string
        }
        Update: {
          cycle?: number
          faculty?: string
          full_name?: string
          id?: string
          program?: string
          university?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          comment: string
          conversation_id: string
          created_at: string
          id: string
          rating: number
          tags: string[]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment?: string
          conversation_id: string
          created_at?: string
          id?: string
          rating: number
          tags?: string[]
          user_id: string
        }
        Update: {
          comment?: string
          conversation_id?: string
          created_at?: string
          id?: string
          rating?: number
          tags?: string[]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      aprobar_comision: { Args: { p_codigo: string }; Returns: string }
      es_participante_material: {
        Args: { p_material: string }
        Returns: boolean
      }
      make_comision: {
        Args: { p_estado: string; p_id: string }
        Returns: undefined
      }
      make_enviar: { Args: { payload: Json }; Returns: undefined }
      material_media_visible: { Args: { p_name: string }; Returns: boolean }
      mi_comision: {
        Args: Record<PropertyKey, never>
        Returns: {
          codigo: string
          estado: string
          material: string
          monto: number
          nota_admin: string
          yape_numero: string
          yape_titular: string
        }[]
      }
      mis_chats: {
        Args: Record<PropertyKey, never>
        Returns: {
          conversation_id: string
          created_at: string
          last_message: string
          last_message_at: string
          material_id: string
          material_title: string
          my_role: string
          other_name: string
          other_program: string
          other_university: string
          reserved_until: string
          seller_replied: boolean
        }[]
      }
      rechazar_comision: {
        Args: { p_codigo: string; p_nota: string }
        Returns: string
      }
      renew_ecocampus_material_reservation: {
        Args: { _conversation_id: string }
        Returns: boolean
      }
      reportar_pago_comision: {
        Args: { p_codigo: string; p_operacion: string }
        Returns: undefined
      }
      tiene_comision_pendiente: { Args: { p_user: string }; Returns: boolean }
      vendedor_confirmar_entrega: {
        Args: { p_conversation_id: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
