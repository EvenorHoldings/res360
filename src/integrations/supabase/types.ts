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
      ai_matching_usage: {
        Row: {
          requests: number
          user_id: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          requests?: number
          user_id: string
          window_start: string
        }
        Update: {
          requests?: number
          user_id?: string
          window_start?: string
        }
        Relationships: []
      }
      alerts: {
        Row: {
          channel: string
          created_at: string
          dedupe_key: string | null
          delivery_status: string
          event_type: string
          id: string
          listing_id: string | null
          payload: NonNullable<Json>
          read_at: string | null
          recipient_user_id: string
          sent_at: string | null
          severity: string
        }
        ComputedFields: never
        Insert: {
          channel?: string
          created_at?: string
          dedupe_key?: string | null
          delivery_status?: string
          event_type: string
          id?: string
          listing_id?: string | null
          payload?: NonNullable<Json>
          read_at?: string | null
          recipient_user_id: string
          sent_at?: string | null
          severity?: string
        }
        Update: {
          channel?: string
          created_at?: string
          dedupe_key?: string | null
          delivery_status?: string
          event_type?: string
          id?: string
          listing_id?: string | null
          payload?: NonNullable<Json>
          read_at?: string | null
          recipient_user_id?: string
          sent_at?: string | null
          severity?: string
        }
        Relationships: [
          {
            foreignKeyName: "alerts_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      amenities: {
        Row: {
          icon: string | null
          id: string
          label: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          icon?: string | null
          id?: string
          label: string
          slug: string
        }
        Update: {
          icon?: string | null
          id?: string
          label?: string
          slug?: string
        }
        Relationships: []
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          after_data: Json | null
          before_data: Json | null
          created_at: string
          id: number
          resource_id: string | null
          resource_type: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          after_data?: Json | null
          before_data?: Json | null
          created_at?: string
          id?: number
          resource_id?: string | null
          resource_type: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          after_data?: Json | null
          before_data?: Json | null
          created_at?: string
          id?: number
          resource_id?: string | null
          resource_type?: string
        }
        Relationships: []
      }
      audit_responses: {
        Row: {
          audit_id: string
          created_at: string
          created_by: string
          evidence_ids: string[]
          id: string
          notes: string | null
          observed_at: string | null
          result: string
          review_status: string
          severity: string | null
          template_item_id: string
        }
        ComputedFields: never
        Insert: {
          audit_id: string
          created_at?: string
          created_by?: string
          evidence_ids?: string[]
          id?: string
          notes?: string | null
          observed_at?: string | null
          result: string
          review_status?: string
          severity?: string | null
          template_item_id: string
        }
        Update: {
          audit_id?: string
          created_at?: string
          created_by?: string
          evidence_ids?: string[]
          id?: string
          notes?: string | null
          observed_at?: string | null
          result?: string
          review_status?: string
          severity?: string | null
          template_item_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_responses_audit_id_fkey"
            columns: ["audit_id"]
            isOneToOne: false
            referencedRelation: "audits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_responses_template_item_id_fkey"
            columns: ["template_item_id"]
            isOneToOne: false
            referencedRelation: "audit_template_items"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_template_items: {
        Row: {
          critical_gate: boolean
          guidance: string | null
          id: string
          item_code: string
          label: string
          required_evidence_types: string[]
          section: string
          severity_if_failed: string
          sort_order: number
          template_id: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          critical_gate?: boolean
          guidance?: string | null
          id?: string
          item_code: string
          label: string
          required_evidence_types?: string[]
          section: string
          severity_if_failed?: string
          sort_order?: number
          template_id: string
          weight?: number
        }
        Update: {
          critical_gate?: boolean
          guidance?: string | null
          id?: string
          item_code?: string
          label?: string
          required_evidence_types?: string[]
          section?: string
          severity_if_failed?: string
          sort_order?: number
          template_id?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "audit_template_items_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "audit_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_templates: {
        Row: {
          created_at: string
          effective_from: string | null
          effective_to: string | null
          id: string
          jurisdiction_scope: string | null
          name: string
          property_type: string | null
          published_at: string | null
          published_by: string | null
          source_refs: string[]
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          effective_from?: string | null
          effective_to?: string | null
          id?: string
          jurisdiction_scope?: string | null
          name: string
          property_type?: string | null
          published_at?: string | null
          published_by?: string | null
          source_refs?: string[]
          version?: number
        }
        Update: {
          created_at?: string
          effective_from?: string | null
          effective_to?: string | null
          id?: string
          jurisdiction_scope?: string | null
          name?: string
          property_type?: string | null
          published_at?: string | null
          published_by?: string | null
          source_refs?: string[]
          version?: number
        }
        Relationships: []
      }
      audits: {
        Row: {
          audit_type: string
          auditor_id: string | null
          created_at: string
          decision: string | null
          decision_reason: string | null
          device_captured_at: string | null
          id: string
          listing_id: string
          location_accuracy_m: number | null
          next_due_at: string | null
          reviewer_id: string | null
          scheduled_at: string | null
          server_received_at: string | null
          started_at: string | null
          status: string
          submitted_at: string | null
          template_id: string
          template_version: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audit_type: string
          auditor_id?: string | null
          created_at?: string
          decision?: string | null
          decision_reason?: string | null
          device_captured_at?: string | null
          id?: string
          listing_id: string
          location_accuracy_m?: number | null
          next_due_at?: string | null
          reviewer_id?: string | null
          scheduled_at?: string | null
          server_received_at?: string | null
          started_at?: string | null
          status?: string
          submitted_at?: string | null
          template_id: string
          template_version: number
          updated_at?: string
        }
        Update: {
          audit_type?: string
          auditor_id?: string | null
          created_at?: string
          decision?: string | null
          decision_reason?: string | null
          device_captured_at?: string | null
          id?: string
          listing_id?: string
          location_accuracy_m?: number | null
          next_due_at?: string | null
          reviewer_id?: string | null
          scheduled_at?: string | null
          server_received_at?: string | null
          started_at?: string | null
          status?: string
          submitted_at?: string | null
          template_id?: string
          template_version?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "audits_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audits_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "audit_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_profiles: {
        Row: {
          allowance_zar: number | null
          monthly_budget_zar: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          allowance_zar?: number | null
          monthly_budget_zar?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          allowance_zar?: number | null
          monthly_budget_zar?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      campuses: {
        Row: {
          city_id: string
          geocode_confidence: string | null
          id: string
          institution_id: string
          is_main: boolean
          lat: number | null
          lng: number | null
          name: string
          needs_location_review: boolean
        }
        ComputedFields: never
        Insert: {
          city_id: string
          geocode_confidence?: string | null
          id?: string
          institution_id: string
          is_main?: boolean
          lat?: number | null
          lng?: number | null
          name: string
          needs_location_review?: boolean
        }
        Update: {
          city_id?: string
          geocode_confidence?: string | null
          id?: string
          institution_id?: string
          is_main?: boolean
          lat?: number | null
          lng?: number | null
          name?: string
          needs_location_review?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "campuses_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campuses_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      cities: {
        Row: {
          id: string
          is_other: boolean
          name: string
          province_id: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          is_other?: boolean
          name: string
          province_id: number
        }
        Update: {
          id?: string
          is_other?: boolean
          name?: string
          province_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "cities_province_id_fkey"
            columns: ["province_id"]
            isOneToOne: false
            referencedRelation: "provinces"
            referencedColumns: ["id"]
          },
        ]
      }
      city_aliases: {
        Row: {
          alias: string
          city_id: string
        }
        ComputedFields: never
        Insert: {
          alias: string
          city_id: string
        }
        Update: {
          alias?: string
          city_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "city_aliases_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_items: {
        Row: {
          collection_id: string
          created_at: string
          listing_id: string
        }
        ComputedFields: never
        Insert: {
          collection_id: string
          created_at?: string
          listing_id: string
        }
        Update: {
          collection_id?: string
          created_at?: string
          listing_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "collection_items_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_items_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      collections: {
        Row: {
          created_at: string
          id: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      consents: {
        Row: {
          granted_at: string
          id: string
          notice_version: string
          purpose_code: string
          user_id: string
          withdrawn_at: string | null
        }
        ComputedFields: never
        Insert: {
          granted_at?: string
          id?: string
          notice_version: string
          purpose_code: string
          user_id?: string
          withdrawn_at?: string | null
        }
        Update: {
          granted_at?: string
          id?: string
          notice_version?: string
          purpose_code?: string
          user_id?: string
          withdrawn_at?: string | null
        }
        Relationships: []
      }
      corrective_action_events: {
        Row: {
          action_id: string
          actor_id: string
          created_at: string
          event_type: string
          evidence_ids: string[]
          id: string
          note: string
        }
        ComputedFields: never
        Insert: {
          action_id: string
          actor_id?: string
          created_at?: string
          event_type: string
          evidence_ids?: string[]
          id?: string
          note: string
        }
        Update: {
          action_id?: string
          actor_id?: string
          created_at?: string
          event_type?: string
          evidence_ids?: string[]
          id?: string
          note?: string
        }
        Relationships: [
          {
            foreignKeyName: "corrective_action_events_action_id_fkey"
            columns: ["action_id"]
            isOneToOne: false
            referencedRelation: "corrective_actions"
            referencedColumns: ["id"]
          },
        ]
      }
      corrective_actions: {
        Row: {
          audit_id: string | null
          audit_response_id: string | null
          closure_reviewer_id: string | null
          created_at: string
          due_at: string | null
          id: string
          listing_id: string
          owner_user_id: string | null
          provider_response: string | null
          public_disclosure_level: string
          reopen_count: number
          severity: string
          status: string
          submitted_resolution_at: string | null
          title: string
          updated_at: string
          verified_closed_at: string | null
        }
        ComputedFields: never
        Insert: {
          audit_id?: string | null
          audit_response_id?: string | null
          closure_reviewer_id?: string | null
          created_at?: string
          due_at?: string | null
          id?: string
          listing_id: string
          owner_user_id?: string | null
          provider_response?: string | null
          public_disclosure_level?: string
          reopen_count?: number
          severity: string
          status?: string
          submitted_resolution_at?: string | null
          title: string
          updated_at?: string
          verified_closed_at?: string | null
        }
        Update: {
          audit_id?: string | null
          audit_response_id?: string | null
          closure_reviewer_id?: string | null
          created_at?: string
          due_at?: string | null
          id?: string
          listing_id?: string
          owner_user_id?: string | null
          provider_response?: string | null
          public_disclosure_level?: string
          reopen_count?: number
          severity?: string
          status?: string
          submitted_resolution_at?: string | null
          title?: string
          updated_at?: string
          verified_closed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "corrective_actions_audit_id_fkey"
            columns: ["audit_id"]
            isOneToOne: false
            referencedRelation: "audits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "corrective_actions_audit_response_id_fkey"
            columns: ["audit_response_id"]
            isOneToOne: false
            referencedRelation: "audit_responses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "corrective_actions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      enquiries: {
        Row: {
          created_at: string
          host_reply: string | null
          id: string
          is_demo: boolean
          kind: string
          listing_id: string
          message: string
          preferred_dates: string[]
          preferred_move_in: string | null
          preset_questions: string[]
          responded_at: string | null
          status: string
          student_id: string
          viewing_type: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          host_reply?: string | null
          id?: string
          is_demo?: boolean
          kind?: string
          listing_id: string
          message: string
          preferred_dates?: string[]
          preferred_move_in?: string | null
          preset_questions?: string[]
          responded_at?: string | null
          status?: string
          student_id: string
          viewing_type?: string | null
        }
        Update: {
          created_at?: string
          host_reply?: string | null
          id?: string
          is_demo?: boolean
          kind?: string
          listing_id?: string
          message?: string
          preferred_dates?: string[]
          preferred_move_in?: string | null
          preset_questions?: string[]
          responded_at?: string | null
          status?: string
          student_id?: string
          viewing_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "enquiries_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      evidence_documents: {
        Row: {
          access_class: string
          created_at: string
          document_type: string
          expires_at: string | null
          id: string
          issued_at: string | null
          issuer: string | null
          listing_id: string
          reference_masked: string | null
          retention_until: string | null
          review_status: string
          reviewed_at: string | null
          reviewer_id: string | null
          scan_status: string
          sha256: string | null
          storage_key: string
          uploaded_by: string
          verification_id: string | null
        }
        ComputedFields: never
        Insert: {
          access_class?: string
          created_at?: string
          document_type: string
          expires_at?: string | null
          id?: string
          issued_at?: string | null
          issuer?: string | null
          listing_id: string
          reference_masked?: string | null
          retention_until?: string | null
          review_status?: string
          reviewed_at?: string | null
          reviewer_id?: string | null
          scan_status?: string
          sha256?: string | null
          storage_key: string
          uploaded_by?: string
          verification_id?: string | null
        }
        Update: {
          access_class?: string
          created_at?: string
          document_type?: string
          expires_at?: string | null
          id?: string
          issued_at?: string | null
          issuer?: string | null
          listing_id?: string
          reference_masked?: string | null
          retention_until?: string | null
          review_status?: string
          reviewed_at?: string | null
          reviewer_id?: string | null
          scan_status?: string
          sha256?: string | null
          storage_key?: string
          uploaded_by?: string
          verification_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "evidence_documents_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evidence_documents_verification_id_fkey"
            columns: ["verification_id"]
            isOneToOne: false
            referencedRelation: "provider_verifications"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_flags: {
        Row: {
          enabled: boolean
          key: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          key: string
          updated_at?: string | null
        }
        Update: {
          enabled?: boolean
          key?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      geo_backfill_unmatched: {
        Row: {
          city_text: string | null
          created_at: string
          id: string
          institution_text: string | null
          listing_id: string
          province_text: string | null
          reason: string
          resolved_at: string | null
        }
        ComputedFields: never
        Insert: {
          city_text?: string | null
          created_at?: string
          id?: string
          institution_text?: string | null
          listing_id: string
          province_text?: string | null
          reason: string
          resolved_at?: string | null
        }
        Update: {
          city_text?: string | null
          created_at?: string
          id?: string
          institution_text?: string | null
          listing_id?: string
          province_text?: string | null
          reason?: string
          resolved_at?: string | null
        }
        Relationships: []
      }
      help_articles: {
        Row: {
          answer_md: string
          audience: string
          category_id: string | null
          helpful_no: number
          helpful_yes: number
          id: string
          question: string
          sort: number | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer_md: string
          audience?: string
          category_id?: string | null
          helpful_no?: number
          helpful_yes?: number
          id?: string
          question: string
          sort?: number | null
          status?: string
          updated_at?: string
        }
        Update: {
          answer_md?: string
          audience?: string
          category_id?: string | null
          helpful_no?: number
          helpful_yes?: number
          id?: string
          question?: string
          sort?: number | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "help_articles_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "help_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      help_categories: {
        Row: {
          audience: string
          id: string
          slug: string
          sort: number | null
          title: string
        }
        ComputedFields: never
        Insert: {
          audience?: string
          id?: string
          slug: string
          sort?: number | null
          title: string
        }
        Update: {
          audience?: string
          id?: string
          slug?: string
          sort?: number | null
          title?: string
        }
        Relationships: []
      }
      help_votes: {
        Row: {
          article_id: string
          created_at: string
          helpful: boolean
          session_id: string
        }
        ComputedFields: never
        Insert: {
          article_id: string
          created_at?: string
          helpful: boolean
          session_id: string
        }
        Update: {
          article_id?: string
          created_at?: string
          helpful?: boolean
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "help_votes_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "help_articles"
            referencedColumns: ["id"]
          },
        ]
      }
      institution_locations: {
        Row: {
          aliases: string[]
          city: string
          id: string
          institution_type: string
          location_scope: string
          name: string
          national: boolean
          province: string
        }
        ComputedFields: never
        Insert: {
          aliases?: string[]
          city: string
          id: string
          institution_type: string
          location_scope?: string
          name: string
          national?: boolean
          province: string
        }
        Update: {
          aliases?: string[]
          city?: string
          id?: string
          institution_type?: string
          location_scope?: string
          name?: string
          national?: boolean
          province?: string
        }
        Relationships: []
      }
      institutions: {
        Row: {
          accreditation_ref: string | null
          home_province_id: number | null
          id: string
          is_national: boolean
          kind: string | null
          last_verified_at: string | null
          name: string
          official_url: string | null
          province: string | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          accreditation_ref?: string | null
          home_province_id?: number | null
          id?: string
          is_national?: boolean
          kind?: string | null
          last_verified_at?: string | null
          name: string
          official_url?: string | null
          province?: string | null
          sort_order?: number
        }
        Update: {
          accreditation_ref?: string | null
          home_province_id?: number | null
          id?: string
          is_national?: boolean
          kind?: string | null
          last_verified_at?: string | null
          name?: string
          official_url?: string | null
          province?: string | null
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "institutions_home_province_id_fkey"
            columns: ["home_province_id"]
            isOneToOne: false
            referencedRelation: "provinces"
            referencedColumns: ["id"]
          },
        ]
      }
      investor_leads: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string | null
          name: string
          organisation: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message?: string | null
          name: string
          organisation?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string | null
          name?: string
          organisation?: string | null
        }
        Relationships: []
      }
      landlords: {
        Row: {
          business_name: string
          contact_email: string | null
          created_at: string
          id: string
          phone: string | null
          user_id: string
          verification: string
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          business_name: string
          contact_email?: string | null
          created_at?: string
          id?: string
          phone?: string | null
          user_id: string
          verification?: string
          whatsapp?: string | null
        }
        Update: {
          business_name?: string
          contact_email?: string | null
          created_at?: string
          id?: string
          phone?: string | null
          user_id?: string
          verification?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
      listing_amenities: {
        Row: {
          amenity_id: string
          listing_id: string
        }
        ComputedFields: never
        Insert: {
          amenity_id: string
          listing_id: string
        }
        Update: {
          amenity_id?: string
          listing_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_amenities_amenity_id_fkey"
            columns: ["amenity_id"]
            isOneToOne: false
            referencedRelation: "amenities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_amenities_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_images: {
        Row: {
          alt_text: string
          id: string
          listing_id: string
          sort_order: number
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          alt_text?: string
          id?: string
          listing_id: string
          sort_order?: number
          storage_path: string
        }
        Update: {
          alt_text?: string
          id?: string
          listing_id?: string
          sort_order?: number
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_images_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listings: {
        Row: {
          accessible: boolean
          amenities: string[]
          approval_status: string
          assurance_state: string
          authority_reviewed_at: string | null
          availability_confirmed_at: string | null
          available_from: string | null
          beds: number
          campus_id: string | null
          city: string | null
          city_id: string | null
          confidence: string
          created_at: string
          deposit_zar: number | null
          description: string
          details_reviewed_at: string | null
          distance_km: number | null
          distance_to_campus_km: number | null
          id: string
          identity_checked_at: string | null
          image_urls: string[]
          institution: string | null
          institution_location_id: string | null
          is_demo: boolean
          landlord_id: string | null
          last_audited_at: string | null
          last_confirmed_at: string | null
          lat: number | null
          lease_months: number[] | null
          lgbtq_friendly: boolean
          lng: number | null
          location: string
          monthly_rent: number
          next_review_at: string | null
          nsfas_accredited: boolean
          nsfas_verified: boolean
          organization_id: string | null
          other_fees: string | null
          owner_id: string
          pet_friendly: boolean
          pet_policy_source_url: string | null
          pet_policy_verified: boolean
          previous_monthly_rent: number | null
          price_on_request: boolean
          price_reduced_at: string | null
          province: string
          province_id: number | null
          published_at: string | null
          readiness_data: NonNullable<Json>
          readiness_status: string
          readiness_submitted_at: string | null
          residence_type: string | null
          room_type: Database["public"]["Enums"]["room_type"] | null
          source: string
          source_notes: string
          source_url: string | null
          status: string
          suburb: string | null
          title: string
          verification_status: string
          video_url: string | null
          whatsapp_public: string | null
        }
        ComputedFields: never
        Insert: {
          accessible?: boolean
          amenities?: string[]
          approval_status?: string
          assurance_state?: string
          authority_reviewed_at?: string | null
          availability_confirmed_at?: string | null
          available_from?: string | null
          beds?: number
          campus_id?: string | null
          city?: string | null
          city_id?: string | null
          confidence?: string
          created_at?: string
          deposit_zar?: number | null
          description: string
          details_reviewed_at?: string | null
          distance_km?: number | null
          distance_to_campus_km?: number | null
          id?: string
          identity_checked_at?: string | null
          image_urls?: string[]
          institution?: string | null
          institution_location_id?: string | null
          is_demo?: boolean
          landlord_id?: string | null
          last_audited_at?: string | null
          last_confirmed_at?: string | null
          lat?: number | null
          lease_months?: number[] | null
          lgbtq_friendly?: boolean
          lng?: number | null
          location: string
          monthly_rent: number
          next_review_at?: string | null
          nsfas_accredited?: boolean
          nsfas_verified?: boolean
          organization_id?: string | null
          other_fees?: string | null
          owner_id?: string
          pet_friendly?: boolean
          pet_policy_source_url?: string | null
          pet_policy_verified?: boolean
          previous_monthly_rent?: number | null
          price_on_request?: boolean
          price_reduced_at?: string | null
          province: string
          province_id?: number | null
          published_at?: string | null
          readiness_data?: NonNullable<Json>
          readiness_status?: string
          readiness_submitted_at?: string | null
          residence_type?: string | null
          room_type?: Database["public"]["Enums"]["room_type"] | null
          source?: string
          source_notes?: string
          source_url?: string | null
          status?: string
          suburb?: string | null
          title: string
          verification_status?: string
          video_url?: string | null
          whatsapp_public?: string | null
        }
        Update: {
          accessible?: boolean
          amenities?: string[]
          approval_status?: string
          assurance_state?: string
          authority_reviewed_at?: string | null
          availability_confirmed_at?: string | null
          available_from?: string | null
          beds?: number
          campus_id?: string | null
          city?: string | null
          city_id?: string | null
          confidence?: string
          created_at?: string
          deposit_zar?: number | null
          description?: string
          details_reviewed_at?: string | null
          distance_km?: number | null
          distance_to_campus_km?: number | null
          id?: string
          identity_checked_at?: string | null
          image_urls?: string[]
          institution?: string | null
          institution_location_id?: string | null
          is_demo?: boolean
          landlord_id?: string | null
          last_audited_at?: string | null
          last_confirmed_at?: string | null
          lat?: number | null
          lease_months?: number[] | null
          lgbtq_friendly?: boolean
          lng?: number | null
          location?: string
          monthly_rent?: number
          next_review_at?: string | null
          nsfas_accredited?: boolean
          nsfas_verified?: boolean
          organization_id?: string | null
          other_fees?: string | null
          owner_id?: string
          pet_friendly?: boolean
          pet_policy_source_url?: string | null
          pet_policy_verified?: boolean
          previous_monthly_rent?: number | null
          price_on_request?: boolean
          price_reduced_at?: string | null
          province?: string
          province_id?: number | null
          published_at?: string | null
          readiness_data?: NonNullable<Json>
          readiness_status?: string
          readiness_submitted_at?: string | null
          residence_type?: string | null
          room_type?: Database["public"]["Enums"]["room_type"] | null
          source?: string
          source_notes?: string
          source_url?: string | null
          status?: string
          suburb?: string | null
          title?: string
          verification_status?: string
          video_url?: string | null
          whatsapp_public?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listings_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_institution_location_id_fkey"
            columns: ["institution_location_id"]
            isOneToOne: false
            referencedRelation: "institution_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_landlord_id_fkey"
            columns: ["landlord_id"]
            isOneToOne: false
            referencedRelation: "landlords"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_province_id_fkey"
            columns: ["province_id"]
            isOneToOne: false
            referencedRelation: "provinces"
            referencedColumns: ["id"]
          },
        ]
      }
      notify_requests: {
        Row: {
          consent_popia: boolean
          created_at: string
          email: string
          id: string
          max_rent_zar: number | null
          province: string | null
        }
        ComputedFields: never
        Insert: {
          consent_popia?: boolean
          created_at?: string
          email: string
          id?: string
          max_rent_zar?: number | null
          province?: string | null
        }
        Update: {
          consent_popia?: boolean
          created_at?: string
          email?: string
          id?: string
          max_rent_zar?: number | null
          province?: string | null
        }
        Relationships: []
      }
      organization_memberships: {
        Row: {
          accepted_at: string | null
          created_at: string
          id: string
          invited_by: string | null
          member_role: string
          organization_id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string
          id?: string
          invited_by?: string | null
          member_role?: string
          organization_id: string
          status?: string
          user_id: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          id?: string
          invited_by?: string | null
          member_role?: string
          organization_id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_memberships_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string
          id: string
          name: string
          org_type: string
          registration_number: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          org_type: string
          registration_number?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          org_type?: string
          registration_number?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          age_confirmed_at: string | null
          avatar_url: string | null
          budget_zar: number | null
          created_at: string
          full_name: string | null
          id: string
          lifestyle: string | null
          marketing_opt_in: boolean
          pets: boolean | null
          phone: string | null
          phone_verified_at: string | null
          secondary_email: string | null
          secondary_email_verified_at: string | null
          student_verified: boolean
          terms_accepted_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          age_confirmed_at?: string | null
          avatar_url?: string | null
          budget_zar?: number | null
          created_at?: string
          full_name?: string | null
          id: string
          lifestyle?: string | null
          marketing_opt_in?: boolean
          pets?: boolean | null
          phone?: string | null
          phone_verified_at?: string | null
          secondary_email?: string | null
          secondary_email_verified_at?: string | null
          student_verified?: boolean
          terms_accepted_at?: string | null
          updated_at?: string
        }
        Update: {
          age_confirmed_at?: string | null
          avatar_url?: string | null
          budget_zar?: number | null
          created_at?: string
          full_name?: string | null
          id?: string
          lifestyle?: string | null
          marketing_opt_in?: boolean
          pets?: boolean | null
          phone?: string | null
          phone_verified_at?: string | null
          secondary_email?: string | null
          secondary_email_verified_at?: string | null
          student_verified?: boolean
          terms_accepted_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      provider_verifications: {
        Row: {
          checked_at: string | null
          checked_by: string | null
          created_at: string
          expires_at: string | null
          id: string
          listing_id: string | null
          method: string | null
          notes_restricted: string | null
          organization_id: string | null
          reference_last4: string | null
          source_authority: string
          status: string
          subject_name: string | null
          updated_at: string
          valid_from: string | null
          verification_type: string
        }
        ComputedFields: never
        Insert: {
          checked_at?: string | null
          checked_by?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          listing_id?: string | null
          method?: string | null
          notes_restricted?: string | null
          organization_id?: string | null
          reference_last4?: string | null
          source_authority: string
          status?: string
          subject_name?: string | null
          updated_at?: string
          valid_from?: string | null
          verification_type: string
        }
        Update: {
          checked_at?: string | null
          checked_by?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          listing_id?: string | null
          method?: string | null
          notes_restricted?: string | null
          organization_id?: string | null
          reference_last4?: string | null
          source_authority?: string
          status?: string
          subject_name?: string | null
          updated_at?: string
          valid_from?: string | null
          verification_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "provider_verifications_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "provider_verifications_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      provinces: {
        Row: {
          code: string
          id: number
          name: string
        }
        ComputedFields: never
        Insert: {
          code: string
          id: number
          name: string
        }
        Update: {
          code?: string
          id?: number
          name?: string
        }
        Relationships: []
      }
      report_events: {
        Row: {
          actor_id: string
          created_at: string
          event_type: string
          id: string
          note: string | null
          safety_report_id: string
          visibility: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string
          created_at?: string
          event_type: string
          id?: string
          note?: string | null
          safety_report_id: string
          visibility?: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          event_type?: string
          id?: string
          note?: string | null
          safety_report_id?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "report_events_safety_report_id_fkey"
            columns: ["safety_report_id"]
            isOneToOne: false
            referencedRelation: "safety_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          listing_id: string
          rating: number
          reviewer_id: string
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          listing_id: string
          rating: number
          reviewer_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          listing_id?: string
          rating?: number
          reviewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      safety_access_log: {
        Row: {
          actor_id: string
          case_id: string
          created_at: string
          id: number
          purpose: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string
          case_id: string
          created_at?: string
          id?: never
          purpose: string
        }
        Update: {
          actor_id?: string
          case_id?: string
          created_at?: string
          id?: never
          purpose?: string
        }
        Relationships: [
          {
            foreignKeyName: "safety_access_log_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "safety_cases"
            referencedColumns: ["id"]
          },
        ]
      }
      safety_case_events: {
        Row: {
          actor_id: string
          case_id: string
          created_at: string
          id: string
          public_note: string
          status: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string
          case_id: string
          created_at?: string
          id?: string
          public_note: string
          status: string
        }
        Update: {
          actor_id?: string
          case_id?: string
          created_at?: string
          id?: string
          public_note?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "safety_case_events_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "safety_cases"
            referencedColumns: ["id"]
          },
        ]
      }
      safety_cases: {
        Row: {
          acknowledged_at: string | null
          assigned_to: string | null
          category: string
          closed_at: string | null
          consent_at: string
          created_at: string
          encrypted_contact: string | null
          encrypted_description: string
          id: string
          listing_id: string | null
          notice_version: string
          reporter_user_id: string
          sharing_scope: string
          status: string
          updated_at: string
          urgency: string
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          assigned_to?: string | null
          category: string
          closed_at?: string | null
          consent_at?: string
          created_at?: string
          encrypted_contact?: string | null
          encrypted_description: string
          id?: string
          listing_id?: string | null
          notice_version: string
          reporter_user_id?: string
          sharing_scope: string
          status?: string
          updated_at?: string
          urgency?: string
        }
        Update: {
          acknowledged_at?: string | null
          assigned_to?: string | null
          category?: string
          closed_at?: string | null
          consent_at?: string
          created_at?: string
          encrypted_contact?: string | null
          encrypted_description?: string
          id?: string
          listing_id?: string | null
          notice_version?: string
          reporter_user_id?: string
          sharing_scope?: string
          status?: string
          updated_at?: string
          urgency?: string
        }
        Relationships: [
          {
            foreignKeyName: "safety_cases_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      safety_reports: {
        Row: {
          acknowledged_at: string | null
          anonymous_to_landlord: boolean
          assigned_to: string | null
          category: string
          closed_at: string | null
          description: string
          id: string
          listing_id: string | null
          occurred_at: string | null
          reported_at: string
          reporter_user_id: string | null
          retention_until: string | null
          status: string
          urgency: string
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          anonymous_to_landlord?: boolean
          assigned_to?: string | null
          category: string
          closed_at?: string | null
          description: string
          id?: string
          listing_id?: string | null
          occurred_at?: string | null
          reported_at?: string
          reporter_user_id?: string | null
          retention_until?: string | null
          status?: string
          urgency?: string
        }
        Update: {
          acknowledged_at?: string | null
          anonymous_to_landlord?: boolean
          assigned_to?: string | null
          category?: string
          closed_at?: string | null
          description?: string
          id?: string
          listing_id?: string | null
          occurred_at?: string | null
          reported_at?: string
          reporter_user_id?: string | null
          retention_until?: string | null
          status?: string
          urgency?: string
        }
        Relationships: [
          {
            foreignKeyName: "safety_reports_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_listings: {
        Row: {
          created_at: string
          listing_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          listing_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          listing_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_listings_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      search_misses: {
        Row: {
          created_at: string
          filters: NonNullable<Json>
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          filters: NonNullable<Json>
          id?: string
        }
        Update: {
          created_at?: string
          filters?: NonNullable<Json>
          id?: string
        }
        Relationships: []
      }
      share_links: {
        Row: {
          collection_id: string | null
          created_at: string
          listing_id: string | null
          owner_id: string
          revoked_at: string | null
          token: string
        }
        ComputedFields: never
        Insert: {
          collection_id?: string | null
          created_at?: string
          listing_id?: string | null
          owner_id: string
          revoked_at?: string | null
          token: string
        }
        Update: {
          collection_id?: string | null
          created_at?: string
          listing_id?: string | null
          owner_id?: string
          revoked_at?: string | null
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "share_links_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "share_links_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          assistant_daily_cost_cap: number
          assistant_system_prompt: string
          complaints_email: string | null
          emergency_contacts: NonNullable<Json>
          id: number
          information_officer_email: string | null
          information_officer_name: string | null
          legal_last_updated: string
          legal_review_complete: boolean
          legal_service_address: string | null
          nsfas_accommodation_allowance: number | null
          nsfas_deposit_source_url: string | null
          office_bearers: string | null
          pricing_host_note: string
          show_demo_listings: boolean
          staff_alert_email: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assistant_daily_cost_cap?: number
          assistant_system_prompt?: string
          complaints_email?: string | null
          emergency_contacts?: NonNullable<Json>
          id?: number
          information_officer_email?: string | null
          information_officer_name?: string | null
          legal_last_updated?: string
          legal_review_complete?: boolean
          legal_service_address?: string | null
          nsfas_accommodation_allowance?: number | null
          nsfas_deposit_source_url?: string | null
          office_bearers?: string | null
          pricing_host_note?: string
          show_demo_listings?: boolean
          staff_alert_email?: string | null
          updated_at?: string
        }
        Update: {
          assistant_daily_cost_cap?: number
          assistant_system_prompt?: string
          complaints_email?: string | null
          emergency_contacts?: NonNullable<Json>
          id?: number
          information_officer_email?: string | null
          information_officer_name?: string | null
          legal_last_updated?: string
          legal_review_complete?: boolean
          legal_service_address?: string | null
          nsfas_accommodation_allowance?: number | null
          nsfas_deposit_source_url?: string | null
          office_bearers?: string | null
          pricing_host_note?: string
          show_demo_listings?: boolean
          staff_alert_email?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      support_conversations: {
        Row: {
          consent_at: string
          created_at: string
          ended_at: string | null
          id: string
          ip_hash: string | null
          language: string | null
          last_message_at: string
          page_path: string | null
          session_id: string
          summarised_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          consent_at: string
          created_at?: string
          ended_at?: string | null
          id?: string
          ip_hash?: string | null
          language?: string | null
          last_message_at?: string
          page_path?: string | null
          session_id: string
          summarised_at?: string | null
          user_id?: string | null
        }
        Update: {
          consent_at?: string
          created_at?: string
          ended_at?: string | null
          id?: string
          ip_hash?: string | null
          language?: string | null
          last_message_at?: string
          page_path?: string | null
          session_id?: string
          summarised_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      support_issues: {
        Row: {
          category: string
          conversation_id: string | null
          created_at: string
          id: string
          institution_id: string | null
          province_id: number | null
          sentiment: string | null
          severity: Database["public"]["Enums"]["issue_severity"]
          status: string
          suggested_action: string | null
          summary: string
        }
        ComputedFields: never
        Insert: {
          category: string
          conversation_id?: string | null
          created_at?: string
          id?: string
          institution_id?: string | null
          province_id?: number | null
          sentiment?: string | null
          severity?: Database["public"]["Enums"]["issue_severity"]
          status?: string
          suggested_action?: string | null
          summary: string
        }
        Update: {
          category?: string
          conversation_id?: string | null
          created_at?: string
          id?: string
          institution_id?: string | null
          province_id?: number | null
          sentiment?: string | null
          severity?: Database["public"]["Enums"]["issue_severity"]
          status?: string
          suggested_action?: string | null
          summary?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_issues_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "support_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_issues_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_issues_province_id_fkey"
            columns: ["province_id"]
            isOneToOne: false
            referencedRelation: "provinces"
            referencedColumns: ["id"]
          },
        ]
      }
      support_messages: {
        Row: {
          content_redacted: string
          conversation_id: string
          created_at: string
          id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          content_redacted: string
          conversation_id: string
          created_at?: string
          id?: string
          role: string
        }
        Update: {
          content_redacted?: string
          conversation_id?: string
          created_at?: string
          id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "support_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      utility_events: {
        Row: {
          confidence: string
          created_at: string
          created_by: string | null
          ended_at: string | null
          id: string
          listing_id: string
          public_summary: string | null
          source: string
          started_at: string
          utility_type: string
        }
        ComputedFields: never
        Insert: {
          confidence?: string
          created_at?: string
          created_by?: string | null
          ended_at?: string | null
          id?: string
          listing_id: string
          public_summary?: string | null
          source: string
          started_at: string
          utility_type: string
        }
        Update: {
          confidence?: string
          created_at?: string
          created_by?: string | null
          ended_at?: string | null
          id?: string
          listing_id?: string
          public_summary?: string | null
          source?: string
          started_at?: string
          utility_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "utility_events_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      verification_documents: {
        Row: {
          created_at: string
          doc_type: string
          id: string
          landlord_id: string
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          doc_type: string
          id?: string
          landlord_id: string
          storage_path: string
        }
        Update: {
          created_at?: string
          doc_type?: string
          id?: string
          landlord_id?: string
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "verification_documents_landlord_id_fkey"
            columns: ["landlord_id"]
            isOneToOne: false
            referencedRelation: "landlords"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_record_listing_check: {
        Args: {
          _check: string
          _completed: boolean
          _listing: string
          _reason: string
        }
        Returns: undefined
      }
      admin_review_listing: {
        Args: { _listing: string; _reason: string; _status: string }
        Returns: undefined
      }
      become_landlord: { Args: { _business_name: string }; Returns: string }
      change_residence_photo: {
        Args: { _listing: string; _path: string; _remove?: boolean }
        Returns: undefined
      }
      claim_safety_case: { Args: { _case: string }; Returns: undefined }
      confirm_listing_available: {
        Args: { _listing: string }
        Returns: undefined
      }
      consume_ai_matching_request: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      create_share_link: {
        Args: { _collection: string; _listing: string }
        Returns: string
      }
      decide_corrective_action: {
        Args: { _action: string; _close: boolean; _reason: string }
        Returns: undefined
      }
      directory_safe_text: { Args: { _text: string }; Returns: string }
      evidence_path_listing: { Args: { _name: string }; Returns: string }
      expire_stale_listings: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      feature_flag_states: {
        Args: { _keys: string[] }
        Returns: {
          enabled: boolean
          key: string
        }[]
      }
      get_data_health: { Args: Record<PropertyKey, never>; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      haversine_km: {
        Args: { a_lat: number; a_lng: number; b_lat: number; b_lng: number }
        Returns: number
      }
      import_directory_listings: {
        Args: { _rows: Json; _source: string }
        Returns: Json
      }
      information_officer: { Args: Record<PropertyKey, never>; Returns: Json }
      is_assurance_staff: { Args: { _uid: string }; Returns: boolean }
      is_safety_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      listing_assurance: {
        Args: { _listing: string }
        Returns: {
          assurance_state: string
          last_audited_at: string
          next_review_at: string
          open_public_actions: number
          verifications: Json
        }[]
      }
      listing_response_hours: { Args: { _listing: string }; Returns: number }
      listing_review_feedback: {
        Args: { _listing: string }
        Returns: {
          decision: string
          reason: string
          recorded_at: string
        }[]
      }
      my_staff_flags: { Args: Record<PropertyKey, never>; Returns: Json }
      owns_listing: {
        Args: { _listing: string; _uid: string }
        Returns: boolean
      }
      public_assurance_detail: { Args: { _listing: string }; Returns: Json }
      public_site_settings: { Args: Record<PropertyKey, never>; Returns: Json }
      record_search_miss: { Args: { _filters: Json }; Returns: undefined }
      record_signup_consent: {
        Args: { _marketing: boolean; _role: string }
        Returns: undefined
      }
      respond_corrective_action: {
        Args: {
          _action: string
          _appeal: boolean
          _evidence?: string[]
          _note: string
        }
        Returns: undefined
      }
      respond_enquiry: {
        Args: { _enquiry: string; _reply: string }
        Returns: undefined
      }
      review_readiness: {
        Args: { _approve: boolean; _listing: string; _reason: string }
        Returns: undefined
      }
      safety_triage_queue: {
        Args: Record<PropertyKey, never>
        Returns: {
          category: string
          created_at: string
          id: string
          status: string
          urgency: string
        }[]
      }
      save_readiness: {
        Args: { _data: Json; _listing: string; _submit?: boolean }
        Returns: undefined
      }
      search_listings: {
        Args: {
          _accessible?: boolean
          _institution?: string
          _lgbtq?: boolean
          _limit?: number
          _max_distance?: number
          _max_rent?: number
          _move_in?: string
          _nsfas?: boolean
          _offset?: number
          _pet?: boolean
          _province?: string
          _room_type?: Database["public"]["Enums"]["room_type"]
          _sort?: string
        }
        Returns: {
          accessible: boolean
          amenities: string[]
          approval_status: string
          assurance_state: string
          authority_reviewed_at: string | null
          availability_confirmed_at: string | null
          available_from: string | null
          beds: number
          campus_id: string | null
          city: string | null
          city_id: string | null
          confidence: string
          created_at: string
          deposit_zar: number | null
          description: string
          details_reviewed_at: string | null
          distance_km: number | null
          distance_to_campus_km: number | null
          id: string
          identity_checked_at: string | null
          image_urls: string[]
          institution: string | null
          institution_location_id: string | null
          is_demo: boolean
          landlord_id: string | null
          last_audited_at: string | null
          last_confirmed_at: string | null
          lat: number | null
          lease_months: number[] | null
          lgbtq_friendly: boolean
          lng: number | null
          location: string
          monthly_rent: number
          next_review_at: string | null
          nsfas_accredited: boolean
          nsfas_verified: boolean
          organization_id: string | null
          other_fees: string | null
          owner_id: string
          pet_friendly: boolean
          pet_policy_source_url: string | null
          pet_policy_verified: boolean
          previous_monthly_rent: number | null
          price_on_request: boolean
          price_reduced_at: string | null
          province: string
          province_id: number | null
          published_at: string | null
          readiness_data: NonNullable<Json>
          readiness_status: string
          readiness_submitted_at: string | null
          residence_type: string | null
          room_type: Database["public"]["Enums"]["room_type"] | null
          source: string
          source_notes: string
          source_url: string | null
          status: string
          suburb: string | null
          title: string
          verification_status: string
          video_url: string | null
          whatsapp_public: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "listings"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      search_location_listings: {
        Args: {
          _city?: string
          _institution?: string
          _province?: string
          _query?: string
          _type?: string
        }
        Returns: {
          accessible: boolean
          amenities: string[]
          approval_status: string
          assurance_state: string
          authority_reviewed_at: string | null
          availability_confirmed_at: string | null
          available_from: string | null
          beds: number
          campus_id: string | null
          city: string | null
          city_id: string | null
          confidence: string
          created_at: string
          deposit_zar: number | null
          description: string
          details_reviewed_at: string | null
          distance_km: number | null
          distance_to_campus_km: number | null
          id: string
          identity_checked_at: string | null
          image_urls: string[]
          institution: string | null
          institution_location_id: string | null
          is_demo: boolean
          landlord_id: string | null
          last_audited_at: string | null
          last_confirmed_at: string | null
          lat: number | null
          lease_months: number[] | null
          lgbtq_friendly: boolean
          lng: number | null
          location: string
          monthly_rent: number
          next_review_at: string | null
          nsfas_accredited: boolean
          nsfas_verified: boolean
          organization_id: string | null
          other_fees: string | null
          owner_id: string
          pet_friendly: boolean
          pet_policy_source_url: string | null
          pet_policy_verified: boolean
          previous_monthly_rent: number | null
          price_on_request: boolean
          price_reduced_at: string | null
          province: string
          province_id: number | null
          published_at: string | null
          readiness_data: NonNullable<Json>
          readiness_status: string
          readiness_submitted_at: string | null
          residence_type: string | null
          room_type: Database["public"]["Enums"]["room_type"] | null
          source: string
          source_notes: string
          source_url: string | null
          status: string
          suburb: string | null
          title: string
          verification_status: string
          video_url: string | null
          whatsapp_public: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "listings"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      shared_list: {
        Args: { _token: string }
        Returns: {
          listing_ids: string[]
          title: string
        }[]
      }
      show_demo_listings: { Args: Record<PropertyKey, never>; Returns: boolean }
      submit_listing_for_review: {
        Args: { _listing: string }
        Returns: undefined
      }
      support_retention: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      update_safety_case: {
        Args: { _case: string; _note: string; _status: string }
        Returns: undefined
      }
      vote_help_article: {
        Args: { _article: string; _helpful: boolean; _session: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role:
        | "student"
        | "landlord"
        | "admin"
        | "auditor"
        | "reviewer"
        | "safety_manager"
        | "institution_partner"
      issue_severity: "low" | "medium" | "high" | "safety"
      room_type: "single" | "sharing" | "studio" | "bachelor"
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
    Enums: {
      app_role: [
        "student",
        "landlord",
        "admin",
        "auditor",
        "reviewer",
        "safety_manager",
        "institution_partner",
      ],
      issue_severity: ["low", "medium", "high", "safety"],
      room_type: ["single", "sharing", "studio", "bachelor"],
    },
  },
} as const
