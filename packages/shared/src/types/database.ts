// Généré par `pnpm db:types` (supabase gen types) — ne pas modifier à la main.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "account_messages": {
                  Row: {
                    "attempt": number,"channel": string,"created_at": string,"dedupe_key": string,"error": string | null,"id": string,"kind": string,"locale": string,"next_attempt_at": string,"organization_id": string | null,"payload": NonNullable<Json>,"sent_at": string | null,"status": string,"to_email": string | null,"to_phone": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "attempt"?: number,"channel": string,"created_at"?: string,"dedupe_key": string,"error"?: string | null,"id"?: string,"kind": string,"locale"?: string,"next_attempt_at"?: string,"organization_id"?: string | null,"payload"?: NonNullable<Json>,"sent_at"?: string | null,"status"?: string,"to_email"?: string | null,"to_phone"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "attempt"?: number,"channel"?: string,"created_at"?: string,"dedupe_key"?: string,"error"?: string | null,"id"?: string,"kind"?: string,"locale"?: string,"next_attempt_at"?: string,"organization_id"?: string | null,"payload"?: NonNullable<Json>,"sent_at"?: string | null,"status"?: string,"to_email"?: string | null,"to_phone"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "account_messages_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"ad_campaign_branches": {
                  Row: {
                    "branch_id": string,"campaign_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "branch_id": string,"campaign_id": string
                  }
                  Update: {
                    "branch_id"?: string,"campaign_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ad_campaign_branches_branch_id_fkey"
      columns: ["branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_campaign_branches_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: false
      referencedRelation: "ad_campaigns"
      referencedColumns: ["id"]
    }
                  ]
                },"ad_campaigns": {
                  Row: {
                    "advertiser_id": string | null,"chosen_branches": (string)[],"created_at": string,"created_by": string | null,"ends_on": string,"health_visa_document_path": string | null,"health_visa_number": string | null,"id": string,"moderation_note": string | null,"name": string,"organization_id": string | null,"package_code": string,"paid_at": string | null,"price_xaf": number,"reviewed_at": string | null,"reviewed_by": string | null,"sector": string,"starts_on": string,"status": Database["public"]['Enums']["campaign_status"],"submitted_at": string | null,"surfaces": (Database["public"]['Enums']["ad_surface"])[],"target_cities": (string)[],"target_org_types": (Database["public"]['Enums']["org_type"])[],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "advertiser_id"?: string | null,"chosen_branches"?: (string)[],"created_at"?: string,"created_by"?: string | null,"ends_on": string,"health_visa_document_path"?: string | null,"health_visa_number"?: string | null,"id"?: string,"moderation_note"?: string | null,"name": string,"organization_id"?: string | null,"package_code": string,"paid_at"?: string | null,"price_xaf"?: number,"reviewed_at"?: string | null,"reviewed_by"?: string | null,"sector": string,"starts_on": string,"status"?: Database["public"]['Enums']["campaign_status"],"submitted_at"?: string | null,"surfaces": (Database["public"]['Enums']["ad_surface"])[],"target_cities"?: (string)[],"target_org_types"?: (Database["public"]['Enums']["org_type"])[],"updated_at"?: string
                  }
                  Update: {
                    "advertiser_id"?: string | null,"chosen_branches"?: (string)[],"created_at"?: string,"created_by"?: string | null,"ends_on"?: string,"health_visa_document_path"?: string | null,"health_visa_number"?: string | null,"id"?: string,"moderation_note"?: string | null,"name"?: string,"organization_id"?: string | null,"package_code"?: string,"paid_at"?: string | null,"price_xaf"?: number,"reviewed_at"?: string | null,"reviewed_by"?: string | null,"sector"?: string,"starts_on"?: string,"status"?: Database["public"]['Enums']["campaign_status"],"submitted_at"?: string | null,"surfaces"?: (Database["public"]['Enums']["ad_surface"])[],"target_cities"?: (string)[],"target_org_types"?: (Database["public"]['Enums']["org_type"])[],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ad_campaigns_advertiser_id_fkey"
      columns: ["advertiser_id"]
isOneToOne: false
      referencedRelation: "advertisers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_campaigns_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_campaigns_package_code_fkey"
      columns: ["package_code"]
isOneToOne: false
      referencedRelation: "ad_packages"
      referencedColumns: ["code"]
    },{
      foreignKeyName: "ad_campaigns_sector_fkey"
      columns: ["sector"]
isOneToOne: false
      referencedRelation: "ad_sectors"
      referencedColumns: ["code"]
    }
                  ]
                },"ad_coupons": {
                  Row: {
                    "branch_id": string | null,"campaign_id": string,"code": string,"expires_at": string,"game_play_id": string | null,"id": string,"issued_at": string,"qr_token": string,"quiz_play_id": string | null,"redeemed_at": string | null,"redeemed_by": string | null,"reward_text": string,"reward_text_en": string | null,"ticket_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "branch_id"?: string | null,"campaign_id": string,"code": string,"expires_at": string,"game_play_id"?: string | null,"id"?: string,"issued_at"?: string,"qr_token": string,"quiz_play_id"?: string | null,"redeemed_at"?: string | null,"redeemed_by"?: string | null,"reward_text": string,"reward_text_en"?: string | null,"ticket_id"?: string | null
                  }
                  Update: {
                    "branch_id"?: string | null,"campaign_id"?: string,"code"?: string,"expires_at"?: string,"game_play_id"?: string | null,"id"?: string,"issued_at"?: string,"qr_token"?: string,"quiz_play_id"?: string | null,"redeemed_at"?: string | null,"redeemed_by"?: string | null,"reward_text"?: string,"reward_text_en"?: string | null,"ticket_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "ad_coupons_branch_id_fkey"
      columns: ["branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_coupons_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: false
      referencedRelation: "ad_campaigns"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_coupons_game_play_id_fkey"
      columns: ["game_play_id"]
isOneToOne: false
      referencedRelation: "ad_game_plays"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_coupons_quiz_play_id_fkey"
      columns: ["quiz_play_id"]
isOneToOne: false
      referencedRelation: "ad_quiz_plays"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_coupons_ticket_id_fkey"
      columns: ["ticket_id"]
isOneToOne: false
      referencedRelation: "tickets"
      referencedColumns: ["id"]
    }
                  ]
                },"ad_creatives": {
                  Row: {
                    "campaign_id": string,"created_at": string,"cta_url": string | null,"duration_seconds": number,"headline": string,"id": string,"kind": Database["public"]['Enums']["ad_creative_kind"],"offer_text": string | null,"sort_order": number,"storage_path": string
                  }
                  ComputedFields: never
                  Insert: {
                    "campaign_id": string,"created_at"?: string,"cta_url"?: string | null,"duration_seconds"?: number,"headline": string,"id"?: string,"kind"?: Database["public"]['Enums']["ad_creative_kind"],"offer_text"?: string | null,"sort_order"?: number,"storage_path": string
                  }
                  Update: {
                    "campaign_id"?: string,"created_at"?: string,"cta_url"?: string | null,"duration_seconds"?: number,"headline"?: string,"id"?: string,"kind"?: Database["public"]['Enums']["ad_creative_kind"],"offer_text"?: string | null,"sort_order"?: number,"storage_path"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ad_creatives_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: false
      referencedRelation: "ad_campaigns"
      referencedColumns: ["id"]
    }
                  ]
                },"ad_daily_stats": {
                  Row: {
                    "branch_id": string,"campaign_id": string,"clicks": number,"coupons_issued": number,"coupons_redeemed": number,"day": string,"game_plays": number,"impressions": number,"interstitial_impressions": number,"interstitial_skips": number,"quiz_plays": number,"skips": number,"visits": number
                  }
                  ComputedFields: never
                  Insert: {
                    "branch_id": string,"campaign_id": string,"clicks"?: number,"coupons_issued"?: number,"coupons_redeemed"?: number,"day": string,"game_plays"?: number,"impressions"?: number,"interstitial_impressions"?: number,"interstitial_skips"?: number,"quiz_plays"?: number,"skips"?: number,"visits"?: number
                  }
                  Update: {
                    "branch_id"?: string,"campaign_id"?: string,"clicks"?: number,"coupons_issued"?: number,"coupons_redeemed"?: number,"day"?: string,"game_plays"?: number,"impressions"?: number,"interstitial_impressions"?: number,"interstitial_skips"?: number,"quiz_plays"?: number,"skips"?: number,"visits"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "ad_daily_stats_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: false
      referencedRelation: "ad_campaigns"
      referencedColumns: ["id"]
    }
                  ]
                },"ad_events": {
                  Row: {
                    "branch_id": string | null,"campaign_id": string,"client_event_id": string,"creative_id": string | null,"display_id": string | null,"id": number,"occurred_at": string,"received_at": string,"surface": Database["public"]['Enums']["ad_surface"],"type": Database["public"]['Enums']["ad_event_type"]
                  }
                  ComputedFields: never
                  Insert: {
                    "branch_id"?: string | null,"campaign_id": string,"client_event_id": string,"creative_id"?: string | null,"display_id"?: string | null,"id"?: never,"occurred_at": string,"received_at"?: string,"surface": Database["public"]['Enums']["ad_surface"],"type": Database["public"]['Enums']["ad_event_type"]
                  }
                  Update: {
                    "branch_id"?: string | null,"campaign_id"?: string,"client_event_id"?: string,"creative_id"?: string | null,"display_id"?: string | null,"id"?: never,"occurred_at"?: string,"received_at"?: string,"surface"?: Database["public"]['Enums']["ad_surface"],"type"?: Database["public"]['Enums']["ad_event_type"]
                  }
                  Relationships: [
                    
                  ]
                },"ad_events_202612": {
                  Row: {
                    "branch_id": string | null,"campaign_id": string,"client_event_id": string,"creative_id": string | null,"display_id": string | null,"id": number,"occurred_at": string,"received_at": string,"surface": Database["public"]['Enums']["ad_surface"],"type": Database["public"]['Enums']["ad_event_type"]
                  }
                  ComputedFields: never
                  Insert: {
                    "branch_id"?: string | null,"campaign_id": string,"client_event_id": string,"creative_id"?: string | null,"display_id"?: string | null,"id"?: never,"occurred_at": string,"received_at"?: string,"surface": Database["public"]['Enums']["ad_surface"],"type": Database["public"]['Enums']["ad_event_type"]
                  }
                  Update: {
                    "branch_id"?: string | null,"campaign_id"?: string,"client_event_id"?: string,"creative_id"?: string | null,"display_id"?: string | null,"id"?: never,"occurred_at"?: string,"received_at"?: string,"surface"?: Database["public"]['Enums']["ad_surface"],"type"?: Database["public"]['Enums']["ad_event_type"]
                  }
                  Relationships: [
                    
                  ]
                },"ad_events_202701": {
                  Row: {
                    "branch_id": string | null,"campaign_id": string,"client_event_id": string,"creative_id": string | null,"display_id": string | null,"id": number,"occurred_at": string,"received_at": string,"surface": Database["public"]['Enums']["ad_surface"],"type": Database["public"]['Enums']["ad_event_type"]
                  }
                  ComputedFields: never
                  Insert: {
                    "branch_id"?: string | null,"campaign_id": string,"client_event_id": string,"creative_id"?: string | null,"display_id"?: string | null,"id"?: never,"occurred_at": string,"received_at"?: string,"surface": Database["public"]['Enums']["ad_surface"],"type": Database["public"]['Enums']["ad_event_type"]
                  }
                  Update: {
                    "branch_id"?: string | null,"campaign_id"?: string,"client_event_id"?: string,"creative_id"?: string | null,"display_id"?: string | null,"id"?: never,"occurred_at"?: string,"received_at"?: string,"surface"?: Database["public"]['Enums']["ad_surface"],"type"?: Database["public"]['Enums']["ad_event_type"]
                  }
                  Relationships: [
                    
                  ]
                },"ad_events_202702": {
                  Row: {
                    "branch_id": string | null,"campaign_id": string,"client_event_id": string,"creative_id": string | null,"display_id": string | null,"id": number,"occurred_at": string,"received_at": string,"surface": Database["public"]['Enums']["ad_surface"],"type": Database["public"]['Enums']["ad_event_type"]
                  }
                  ComputedFields: never
                  Insert: {
                    "branch_id"?: string | null,"campaign_id": string,"client_event_id": string,"creative_id"?: string | null,"display_id"?: string | null,"id"?: never,"occurred_at": string,"received_at"?: string,"surface": Database["public"]['Enums']["ad_surface"],"type": Database["public"]['Enums']["ad_event_type"]
                  }
                  Update: {
                    "branch_id"?: string | null,"campaign_id"?: string,"client_event_id"?: string,"creative_id"?: string | null,"display_id"?: string | null,"id"?: never,"occurred_at"?: string,"received_at"?: string,"surface"?: Database["public"]['Enums']["ad_surface"],"type"?: Database["public"]['Enums']["ad_event_type"]
                  }
                  Relationships: [
                    
                  ]
                },"ad_events_default": {
                  Row: {
                    "branch_id": string | null,"campaign_id": string,"client_event_id": string,"creative_id": string | null,"display_id": string | null,"id": number,"occurred_at": string,"received_at": string,"surface": Database["public"]['Enums']["ad_surface"],"type": Database["public"]['Enums']["ad_event_type"]
                  }
                  ComputedFields: never
                  Insert: {
                    "branch_id"?: string | null,"campaign_id": string,"client_event_id": string,"creative_id"?: string | null,"display_id"?: string | null,"id"?: never,"occurred_at": string,"received_at"?: string,"surface": Database["public"]['Enums']["ad_surface"],"type": Database["public"]['Enums']["ad_event_type"]
                  }
                  Update: {
                    "branch_id"?: string | null,"campaign_id"?: string,"client_event_id"?: string,"creative_id"?: string | null,"display_id"?: string | null,"id"?: never,"occurred_at"?: string,"received_at"?: string,"surface"?: Database["public"]['Enums']["ad_surface"],"type"?: Database["public"]['Enums']["ad_event_type"]
                  }
                  Relationships: [
                    
                  ]
                },"ad_game_plays": {
                  Row: {
                    "branch_id": string | null,"campaign_id": string | null,"finished_at": string | null,"game": string,"id": string,"interstitials_shown": number,"levels_completed": number,"score": number,"skin_id": string | null,"started_at": string,"ticket_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "branch_id"?: string | null,"campaign_id"?: string | null,"finished_at"?: string | null,"game"?: string,"id"?: string,"interstitials_shown"?: number,"levels_completed"?: number,"score"?: number,"skin_id"?: string | null,"started_at"?: string,"ticket_id"?: string | null
                  }
                  Update: {
                    "branch_id"?: string | null,"campaign_id"?: string | null,"finished_at"?: string | null,"game"?: string,"id"?: string,"interstitials_shown"?: number,"levels_completed"?: number,"score"?: number,"skin_id"?: string | null,"started_at"?: string,"ticket_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "ad_game_plays_branch_id_fkey"
      columns: ["branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_game_plays_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: false
      referencedRelation: "ad_campaigns"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_game_plays_skin_id_fkey"
      columns: ["skin_id"]
isOneToOne: false
      referencedRelation: "ad_game_skins"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_game_plays_ticket_id_fkey"
      columns: ["ticket_id"]
isOneToOne: false
      referencedRelation: "tickets"
      referencedColumns: ["id"]
    }
                  ]
                },"ad_game_skins": {
                  Row: {
                    "campaign_id": string,"coin_logo_path": string | null,"coupon_validity_days": number,"end_title": string,"end_title_en": string | null,"id": string,"max_coupons": number | null,"min_levels": number,"plane_primary": string,"plane_secondary": string,"reward_text": string,"reward_text_en": string | null,"status": string
                  }
                  ComputedFields: never
                  Insert: {
                    "campaign_id": string,"coin_logo_path"?: string | null,"coupon_validity_days"?: number,"end_title": string,"end_title_en"?: string | null,"id"?: string,"max_coupons"?: number | null,"min_levels"?: number,"plane_primary": string,"plane_secondary": string,"reward_text": string,"reward_text_en"?: string | null,"status"?: string
                  }
                  Update: {
                    "campaign_id"?: string,"coin_logo_path"?: string | null,"coupon_validity_days"?: number,"end_title"?: string,"end_title_en"?: string | null,"id"?: string,"max_coupons"?: number | null,"min_levels"?: number,"plane_primary"?: string,"plane_secondary"?: string,"reward_text"?: string,"reward_text_en"?: string | null,"status"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ad_game_skins_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: true
      referencedRelation: "ad_campaigns"
      referencedColumns: ["id"]
    }
                  ]
                },"ad_packages": {
                  Row: {
                    "active": boolean,"code": string,"description": string | null,"description_en": string | null,"duration_days": number,"game_skin_allowed": boolean,"house": boolean,"max_branches": number | null,"name": string,"name_en": string,"price_xaf": number,"quiz_allowed": boolean,"share_of_voice": number,"sort_order": number,"surfaces": (Database["public"]['Enums']["ad_surface"])[],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"code": string,"description"?: string | null,"description_en"?: string | null,"duration_days": number,"game_skin_allowed"?: boolean,"house"?: boolean,"max_branches"?: number | null,"name": string,"name_en": string,"price_xaf": number,"quiz_allowed"?: boolean,"share_of_voice": number,"sort_order"?: number,"surfaces": (Database["public"]['Enums']["ad_surface"])[],"updated_at"?: string
                  }
                  Update: {
                    "active"?: boolean,"code"?: string,"description"?: string | null,"description_en"?: string | null,"duration_days"?: number,"game_skin_allowed"?: boolean,"house"?: boolean,"max_branches"?: number | null,"name"?: string,"name_en"?: string,"price_xaf"?: number,"quiz_allowed"?: boolean,"share_of_voice"?: number,"sort_order"?: number,"surfaces"?: (Database["public"]['Enums']["ad_surface"])[],"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"ad_quiz_plays": {
                  Row: {
                    "branch_id": string | null,"campaign_id": string,"finished_at": string | null,"id": string,"quiz_id": string,"score": number | null,"started_at": string,"ticket_id": string | null,"total": number
                  }
                  ComputedFields: never
                  Insert: {
                    "branch_id"?: string | null,"campaign_id": string,"finished_at"?: string | null,"id"?: string,"quiz_id": string,"score"?: number | null,"started_at"?: string,"ticket_id"?: string | null,"total": number
                  }
                  Update: {
                    "branch_id"?: string | null,"campaign_id"?: string,"finished_at"?: string | null,"id"?: string,"quiz_id"?: string,"score"?: number | null,"started_at"?: string,"ticket_id"?: string | null,"total"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "ad_quiz_plays_branch_id_fkey"
      columns: ["branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_quiz_plays_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: false
      referencedRelation: "ad_campaigns"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_quiz_plays_quiz_id_fkey"
      columns: ["quiz_id"]
isOneToOne: false
      referencedRelation: "ad_quizzes"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ad_quiz_plays_ticket_id_fkey"
      columns: ["ticket_id"]
isOneToOne: false
      referencedRelation: "tickets"
      referencedColumns: ["id"]
    }
                  ]
                },"ad_quiz_questions": {
                  Row: {
                    "answers": NonNullable<Json>,"id": string,"position": number,"question": string,"question_en": string | null,"quiz_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answers": NonNullable<Json>,"id"?: string,"position": number,"question": string,"question_en"?: string | null,"quiz_id": string
                  }
                  Update: {
                    "answers"?: NonNullable<Json>,"id"?: string,"position"?: number,"question"?: string,"question_en"?: string | null,"quiz_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ad_quiz_questions_quiz_id_fkey"
      columns: ["quiz_id"]
isOneToOne: false
      referencedRelation: "ad_quizzes"
      referencedColumns: ["id"]
    }
                  ]
                },"ad_quizzes": {
                  Row: {
                    "campaign_id": string,"coupon_validity_days": number,"id": string,"max_coupons": number | null,"reward_text": string,"reward_text_en": string | null,"status": string,"title": string,"title_en": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "campaign_id": string,"coupon_validity_days"?: number,"id"?: string,"max_coupons"?: number | null,"reward_text": string,"reward_text_en"?: string | null,"status"?: string,"title": string,"title_en"?: string | null
                  }
                  Update: {
                    "campaign_id"?: string,"coupon_validity_days"?: number,"id"?: string,"max_coupons"?: number | null,"reward_text"?: string,"reward_text_en"?: string | null,"status"?: string,"title"?: string,"title_en"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "ad_quizzes_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: true
      referencedRelation: "ad_campaigns"
      referencedColumns: ["id"]
    }
                  ]
                },"ad_schedules": {
                  Row: {
                    "campaign_id": string,"end_time": string,"id": string,"start_time": string,"weekday": number
                  }
                  ComputedFields: never
                  Insert: {
                    "campaign_id": string,"end_time": string,"id"?: string,"start_time": string,"weekday": number
                  }
                  Update: {
                    "campaign_id"?: string,"end_time"?: string,"id"?: string,"start_time"?: string,"weekday"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "ad_schedules_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: false
      referencedRelation: "ad_campaigns"
      referencedColumns: ["id"]
    }
                  ]
                },"ad_sectors": {
                  Row: {
                    "active": boolean,"code": string,"name": string,"name_en": string,"requires_health_visa": boolean,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"code": string,"name": string,"name_en": string,"requires_health_visa"?: boolean,"sort_order"?: number
                  }
                  Update: {
                    "active"?: boolean,"code"?: string,"name"?: string,"name_en"?: string,"requires_health_visa"?: boolean,"sort_order"?: number
                  }
                  Relationships: [
                    
                  ]
                },"advertiser_members": {
                  Row: {
                    "advertiser_id": string,"created_at": string,"role": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "advertiser_id": string,"created_at"?: string,"role"?: string,"user_id": string
                  }
                  Update: {
                    "advertiser_id"?: string,"created_at"?: string,"role"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "advertiser_members_advertiser_id_fkey"
      columns: ["advertiser_id"]
isOneToOne: false
      referencedRelation: "advertisers"
      referencedColumns: ["id"]
    }
                  ]
                },"advertisers": {
                  Row: {
                    "address": string | null,"city": string | null,"created_at": string,"created_by": string | null,"id": string,"name": string,"phone_e164": string | null,"sector": string,"status": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"city"?: string | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"name": string,"phone_e164"?: string | null,"sector": string,"status"?: string,"updated_at"?: string
                  }
                  Update: {
                    "address"?: string | null,"city"?: string | null,"created_at"?: string,"created_by"?: string | null,"id"?: string,"name"?: string,"phone_e164"?: string | null,"sector"?: string,"status"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "advertisers_sector_fkey"
      columns: ["sector"]
isOneToOne: false
      referencedRelation: "ad_sectors"
      referencedColumns: ["code"]
    }
                  ]
                },"announcement_settings": {
                  Row: {
                    "branch_id": string,"chime_enabled": boolean,"languages": (string)[],"organization_id": string,"quiet_hours": NonNullable<Json>,"repeat_count": number,"updated_at": string,"volume": number
                  }
                  ComputedFields: never
                  Insert: {
                    "branch_id": string,"chime_enabled"?: boolean,"languages"?: (string)[],"organization_id": string,"quiet_hours"?: NonNullable<Json>,"repeat_count"?: number,"updated_at"?: string,"volume"?: number
                  }
                  Update: {
                    "branch_id"?: string,"chime_enabled"?: boolean,"languages"?: (string)[],"organization_id"?: string,"quiet_hours"?: NonNullable<Json>,"repeat_count"?: number,"updated_at"?: string,"volume"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "announcement_settings_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    }
                  ]
                },"appointment_requests": {
                  Row: {
                    "appointment_id": string | null,"branch_id": string,"code_attempts": number,"code_expires_at": string | null,"code_hash": string | null,"codes_sent": number,"created_at": string,"customer_age": number | null,"customer_file_number": string | null,"customer_label": string | null,"customer_user_id": string | null,"decline_reason": string | null,"email": string | null,"handled_at": string | null,"handled_by": string | null,"id": string,"locale": string,"organization_id": string,"phone_e164": string | null,"practitioner_id": string | null,"preferred_day": string | null,"preferred_period": string | null,"preferred_starts_at": string | null,"public_token": string,"requester_key": string | null,"service_id": string,"status": Database["public"]['Enums']["appointment_request_status"],"updated_at": string,"verified_at": string | null,"verify_channel": string
                  }
                  ComputedFields: never
                  Insert: {
                    "appointment_id"?: string | null,"branch_id": string,"code_attempts"?: number,"code_expires_at"?: string | null,"code_hash"?: string | null,"codes_sent"?: number,"created_at"?: string,"customer_age"?: number | null,"customer_file_number"?: string | null,"customer_label"?: string | null,"customer_user_id"?: string | null,"decline_reason"?: string | null,"email"?: string | null,"handled_at"?: string | null,"handled_by"?: string | null,"id"?: string,"locale"?: string,"organization_id": string,"phone_e164"?: string | null,"practitioner_id"?: string | null,"preferred_day"?: string | null,"preferred_period"?: string | null,"preferred_starts_at"?: string | null,"public_token": string,"requester_key"?: never,"service_id": string,"status"?: Database["public"]['Enums']["appointment_request_status"],"updated_at"?: string,"verified_at"?: string | null,"verify_channel"?: string
                  }
                  Update: {
                    "appointment_id"?: string | null,"branch_id"?: string,"code_attempts"?: number,"code_expires_at"?: string | null,"code_hash"?: string | null,"codes_sent"?: number,"created_at"?: string,"customer_age"?: number | null,"customer_file_number"?: string | null,"customer_label"?: string | null,"customer_user_id"?: string | null,"decline_reason"?: string | null,"email"?: string | null,"handled_at"?: string | null,"handled_by"?: string | null,"id"?: string,"locale"?: string,"organization_id"?: string,"phone_e164"?: string | null,"practitioner_id"?: string | null,"preferred_day"?: string | null,"preferred_period"?: string | null,"preferred_starts_at"?: string | null,"public_token"?: string,"requester_key"?: never,"service_id"?: string,"status"?: Database["public"]['Enums']["appointment_request_status"],"updated_at"?: string,"verified_at"?: string | null,"verify_channel"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "appointment_requests_organization_id_appointment_id_fkey"
      columns: ["organization_id","appointment_id"]
isOneToOne: false
      referencedRelation: "appointments"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "appointment_requests_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "appointment_requests_organization_id_practitioner_id_fkey"
      columns: ["organization_id","practitioner_id"]
isOneToOne: false
      referencedRelation: "practitioners"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "appointment_requests_organization_id_service_id_fkey"
      columns: ["organization_id","service_id"]
isOneToOne: false
      referencedRelation: "services"
      referencedColumns: ["organization_id","id"]
    }
                  ]
                },"appointments": {
                  Row: {
                    "booked_by": string | null,"branch_id": string,"cancel_reason": string | null,"checked_in_at": string | null,"created_at": string,"customer_age": number | null,"customer_file_number": string | null,"customer_label": string | null,"email": string | null,"ends_at": string,"id": string,"locale": string,"organization_id": string,"phone_e164": string | null,"practitioner_id": string,"rescheduled_from_id": string | null,"service_id": string,"starts_at": string,"status": Database["public"]['Enums']["appointment_status"],"ticket_id": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "booked_by"?: string | null,"branch_id": string,"cancel_reason"?: string | null,"checked_in_at"?: string | null,"created_at"?: string,"customer_age"?: number | null,"customer_file_number"?: string | null,"customer_label"?: string | null,"email"?: string | null,"ends_at": string,"id"?: string,"locale"?: string,"organization_id": string,"phone_e164"?: string | null,"practitioner_id": string,"rescheduled_from_id"?: string | null,"service_id": string,"starts_at": string,"status"?: Database["public"]['Enums']["appointment_status"],"ticket_id"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "booked_by"?: string | null,"branch_id"?: string,"cancel_reason"?: string | null,"checked_in_at"?: string | null,"created_at"?: string,"customer_age"?: number | null,"customer_file_number"?: string | null,"customer_label"?: string | null,"email"?: string | null,"ends_at"?: string,"id"?: string,"locale"?: string,"organization_id"?: string,"phone_e164"?: string | null,"practitioner_id"?: string,"rescheduled_from_id"?: string | null,"service_id"?: string,"starts_at"?: string,"status"?: Database["public"]['Enums']["appointment_status"],"ticket_id"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "appointments_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "appointments_organization_id_practitioner_id_fkey"
      columns: ["organization_id","practitioner_id"]
isOneToOne: false
      referencedRelation: "practitioners"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "appointments_organization_id_service_id_fkey"
      columns: ["organization_id","service_id"]
isOneToOne: false
      referencedRelation: "services"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "appointments_organization_id_ticket_id_fkey"
      columns: ["organization_id","ticket_id"]
isOneToOne: false
      referencedRelation: "tickets"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "appointments_rescheduled_from_id_fkey"
      columns: ["rescheduled_from_id"]
isOneToOne: false
      referencedRelation: "appointments"
      referencedColumns: ["id"]
    }
                  ]
                },"audit_log": {
                  Row: {
                    "action": string,"actor_user_id": string | null,"created_at": string,"diff": NonNullable<Json>,"entity_id": string | null,"entity_type": string,"id": number,"ip_hash": string | null,"organization_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"actor_user_id"?: string | null,"created_at"?: string,"diff"?: NonNullable<Json>,"entity_id"?: string | null,"entity_type": string,"id"?: never,"ip_hash"?: string | null,"organization_id"?: string | null
                  }
                  Update: {
                    "action"?: string,"actor_user_id"?: string | null,"created_at"?: string,"diff"?: NonNullable<Json>,"entity_id"?: string | null,"entity_type"?: string,"id"?: never,"ip_hash"?: string | null,"organization_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "audit_log_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"billing_reminders": {
                  Row: {
                    "channel": string,"id": number,"kind": string,"offset_days": number,"sent_at": string,"subscription_id": string,"target_date": string
                  }
                  ComputedFields: never
                  Insert: {
                    "channel": string,"id"?: never,"kind": string,"offset_days": number,"sent_at"?: string,"subscription_id": string,"target_date": string
                  }
                  Update: {
                    "channel"?: string,"id"?: never,"kind"?: string,"offset_days"?: number,"sent_at"?: string,"subscription_id"?: string,"target_date"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "billing_reminders_subscription_id_fkey"
      columns: ["subscription_id"]
isOneToOne: false
      referencedRelation: "subscriptions"
      referencedColumns: ["id"]
    }
                  ]
                },"branch_closures": {
                  Row: {
                    "branch_id": string,"date": string,"id": string,"organization_id": string,"reason": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "branch_id": string,"date": string,"id"?: string,"organization_id": string,"reason"?: string | null
                  }
                  Update: {
                    "branch_id"?: string,"date"?: string,"id"?: string,"organization_id"?: string,"reason"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "branch_closures_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    }
                  ]
                },"branch_presence_secrets": {
                  Row: {
                    "branch_id": string,"created_at": string,"organization_id": string,"secret": string
                  }
                  ComputedFields: never
                  Insert: {
                    "branch_id": string,"created_at"?: string,"organization_id": string,"secret": string
                  }
                  Update: {
                    "branch_id"?: string,"created_at"?: string,"organization_id"?: string,"secret"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "branch_presence_secrets_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    }
                  ]
                },"branch_settings": {
                  Row: {
                    "almost_turn_threshold": number,"appointment_early_minutes": number,"appointment_late_grace_minutes": number,"appointment_mode": string,"appointment_no_show_minutes": number,"appointment_request_days": number,"appointment_request_max_pending": number,"appointment_requests_enabled": boolean,"appointment_walkin_ratio": number,"auto_no_show_enabled": boolean,"branch_id": string,"customer_name_extra": string,"customer_name_mode": string,"max_active_tickets_per_customer": number,"no_show_grace_seconds": number,"no_show_move_back_places": number,"organization_id": string,"priorities_enabled": boolean,"public_listing_enabled": boolean,"rating_enabled": boolean,"remote_confirm_threshold": number,"remote_leave_margin_minutes": number,"remote_max_delays": number,"remote_max_distance_km": number | null,"remote_penalty_places": number,"remote_presence_tv_only": boolean,"remote_tickets_enabled": boolean,"remote_travel_kmh": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "almost_turn_threshold"?: number,"appointment_early_minutes"?: number,"appointment_late_grace_minutes"?: number,"appointment_mode"?: string,"appointment_no_show_minutes"?: number,"appointment_request_days"?: number,"appointment_request_max_pending"?: number,"appointment_requests_enabled"?: boolean,"appointment_walkin_ratio"?: number,"auto_no_show_enabled"?: boolean,"branch_id": string,"customer_name_extra"?: string,"customer_name_mode": string,"max_active_tickets_per_customer"?: number,"no_show_grace_seconds"?: number,"no_show_move_back_places"?: number,"organization_id": string,"priorities_enabled"?: boolean,"public_listing_enabled"?: boolean,"rating_enabled"?: boolean,"remote_confirm_threshold"?: number,"remote_leave_margin_minutes"?: number,"remote_max_delays"?: number,"remote_max_distance_km"?: number | null,"remote_penalty_places"?: number,"remote_presence_tv_only"?: boolean,"remote_tickets_enabled"?: boolean,"remote_travel_kmh"?: number,"updated_at"?: string
                  }
                  Update: {
                    "almost_turn_threshold"?: number,"appointment_early_minutes"?: number,"appointment_late_grace_minutes"?: number,"appointment_mode"?: string,"appointment_no_show_minutes"?: number,"appointment_request_days"?: number,"appointment_request_max_pending"?: number,"appointment_requests_enabled"?: boolean,"appointment_walkin_ratio"?: number,"auto_no_show_enabled"?: boolean,"branch_id"?: string,"customer_name_extra"?: string,"customer_name_mode"?: string,"max_active_tickets_per_customer"?: number,"no_show_grace_seconds"?: number,"no_show_move_back_places"?: number,"organization_id"?: string,"priorities_enabled"?: boolean,"public_listing_enabled"?: boolean,"rating_enabled"?: boolean,"remote_confirm_threshold"?: number,"remote_leave_margin_minutes"?: number,"remote_max_delays"?: number,"remote_max_distance_km"?: number | null,"remote_penalty_places"?: number,"remote_presence_tv_only"?: boolean,"remote_tickets_enabled"?: boolean,"remote_travel_kmh"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "branch_settings_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    }
                  ]
                },"branches": {
                  Row: {
                    "active": boolean,"address": string | null,"city": string | null,"created_at": string,"id": string,"latitude": number | null,"location": unknown,"longitude": number | null,"name": string,"organization_id": string,"phone_e164": string | null,"photo_updated_at": string | null,"sort_order": number,"timezone": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"address"?: string | null,"city"?: string | null,"created_at"?: string,"id"?: string,"latitude"?: never,"location"?: unknown,"longitude"?: never,"name": string,"organization_id": string,"phone_e164"?: string | null,"photo_updated_at"?: string | null,"sort_order"?: number,"timezone"?: string,"updated_at"?: string
                  }
                  Update: {
                    "active"?: boolean,"address"?: string | null,"city"?: string | null,"created_at"?: string,"id"?: string,"latitude"?: never,"location"?: unknown,"longitude"?: never,"name"?: string,"organization_id"?: string,"phone_e164"?: string | null,"photo_updated_at"?: string | null,"sort_order"?: number,"timezone"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "branches_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"client_ops": {
                  Row: {
                    "client_op_id": string,"created_at": string,"op": string,"result": Json | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "client_op_id": string,"created_at"?: string,"op": string,"result"?: Json | null,"user_id": string
                  }
                  Update: {
                    "client_op_id"?: string,"created_at"?: string,"op"?: string,"result"?: Json | null,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"counter_pauses": {
                  Row: {
                    "branch_id": string,"counter_id": string,"ended_at": string | null,"id": string,"organization_id": string,"session_id": string | null,"started_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "branch_id": string,"counter_id": string,"ended_at"?: string | null,"id"?: string,"organization_id": string,"session_id"?: string | null,"started_at"?: string
                  }
                  Update: {
                    "branch_id"?: string,"counter_id"?: string,"ended_at"?: string | null,"id"?: string,"organization_id"?: string,"session_id"?: string | null,"started_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "counter_pauses_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "counter_pauses_organization_id_counter_id_fkey"
      columns: ["organization_id","counter_id"]
isOneToOne: false
      referencedRelation: "counters"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "counter_pauses_session_id_fkey"
      columns: ["session_id"]
isOneToOne: false
      referencedRelation: "counter_sessions"
      referencedColumns: ["id"]
    }
                  ]
                },"counter_services": {
                  Row: {
                    "counter_id": string,"organization_id": string,"service_id": string,"weight": number
                  }
                  ComputedFields: never
                  Insert: {
                    "counter_id": string,"organization_id": string,"service_id": string,"weight"?: number
                  }
                  Update: {
                    "counter_id"?: string,"organization_id"?: string,"service_id"?: string,"weight"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "counter_services_organization_id_counter_id_fkey"
      columns: ["organization_id","counter_id"]
isOneToOne: false
      referencedRelation: "counters"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "counter_services_organization_id_service_id_fkey"
      columns: ["organization_id","service_id"]
isOneToOne: false
      referencedRelation: "services"
      referencedColumns: ["organization_id","id"]
    }
                  ]
                },"counter_sessions": {
                  Row: {
                    "agent_id": string | null,"branch_id": string,"counter_id": string,"ended_at": string | null,"id": string,"organization_id": string,"started_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "agent_id"?: string | null,"branch_id": string,"counter_id": string,"ended_at"?: string | null,"id"?: string,"organization_id": string,"started_at"?: string
                  }
                  Update: {
                    "agent_id"?: string | null,"branch_id"?: string,"counter_id"?: string,"ended_at"?: string | null,"id"?: string,"organization_id"?: string,"started_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "counter_sessions_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "counter_sessions_organization_id_counter_id_fkey"
      columns: ["organization_id","counter_id"]
isOneToOne: false
      referencedRelation: "counters"
      referencedColumns: ["organization_id","id"]
    }
                  ]
                },"counters": {
                  Row: {
                    "active": boolean,"branch_id": string,"created_at": string,"current_agent_id": string | null,"default_practitioner_id": string | null,"fairness_day": string | null,"fairness_walkins": number | null,"id": string,"kind": Database["public"]['Enums']["counter_kind"],"label": string | null,"number": number,"organization_id": string,"sort_order": number,"status": Database["public"]['Enums']["counter_status"],"status_changed_at": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"branch_id": string,"created_at"?: string,"current_agent_id"?: string | null,"default_practitioner_id"?: string | null,"fairness_day"?: string | null,"fairness_walkins"?: number | null,"id"?: string,"kind": Database["public"]['Enums']["counter_kind"],"label"?: string | null,"number": number,"organization_id": string,"sort_order"?: number,"status"?: Database["public"]['Enums']["counter_status"],"status_changed_at"?: string,"updated_at"?: string
                  }
                  Update: {
                    "active"?: boolean,"branch_id"?: string,"created_at"?: string,"current_agent_id"?: string | null,"default_practitioner_id"?: string | null,"fairness_day"?: string | null,"fairness_walkins"?: number | null,"id"?: string,"kind"?: Database["public"]['Enums']["counter_kind"],"label"?: string | null,"number"?: number,"organization_id"?: string,"sort_order"?: number,"status"?: Database["public"]['Enums']["counter_status"],"status_changed_at"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "counters_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "counters_organization_id_default_practitioner_id_fkey"
      columns: ["organization_id","default_practitioner_id"]
isOneToOne: false
      referencedRelation: "practitioners"
      referencedColumns: ["organization_id","id"]
    }
                  ]
                },"daily_branch_stats": {
                  Row: {
                    "appointment": number,"branch_id": string,"cancelled": number,"day": string,"hourly": (number)[],"issued": number,"max_wait_seconds": number,"no_show": number,"organization_id": string,"rating_count": number,"rating_sum": number,"remote": number,"served": number,"service_count": number,"service_id": string,"service_seconds_sum": number,"transferred": number,"updated_at": string,"wait_count": number,"wait_seconds_sum": number
                  }
                  ComputedFields: never
                  Insert: {
                    "appointment"?: number,"branch_id": string,"cancelled"?: number,"day": string,"hourly"?: (number)[],"issued"?: number,"max_wait_seconds"?: number,"no_show"?: number,"organization_id": string,"rating_count"?: number,"rating_sum"?: number,"remote"?: number,"served"?: number,"service_count"?: number,"service_id": string,"service_seconds_sum"?: number,"transferred"?: number,"updated_at"?: string,"wait_count"?: number,"wait_seconds_sum"?: number
                  }
                  Update: {
                    "appointment"?: number,"branch_id"?: string,"cancelled"?: number,"day"?: string,"hourly"?: (number)[],"issued"?: number,"max_wait_seconds"?: number,"no_show"?: number,"organization_id"?: string,"rating_count"?: number,"rating_sum"?: number,"remote"?: number,"served"?: number,"service_count"?: number,"service_id"?: string,"service_seconds_sum"?: number,"transferred"?: number,"updated_at"?: string,"wait_count"?: number,"wait_seconds_sum"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "daily_branch_stats_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "daily_branch_stats_organization_id_service_id_fkey"
      columns: ["organization_id","service_id"]
isOneToOne: false
      referencedRelation: "services"
      referencedColumns: ["organization_id","id"]
    }
                  ]
                },"daily_counter_stats": {
                  Row: {
                    "branch_id": string,"called": number,"counter_id": string,"day": string,"no_show": number,"open_seconds": number,"organization_id": string,"pause_seconds": number,"practitioner_id": string | null,"rating_count": number,"rating_sum": number,"served": number,"service_count": number,"service_seconds_sum": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "branch_id": string,"called"?: number,"counter_id": string,"day": string,"no_show"?: number,"open_seconds"?: number,"organization_id": string,"pause_seconds"?: number,"practitioner_id"?: string | null,"rating_count"?: number,"rating_sum"?: number,"served"?: number,"service_count"?: number,"service_seconds_sum"?: number,"updated_at"?: string
                  }
                  Update: {
                    "branch_id"?: string,"called"?: number,"counter_id"?: string,"day"?: string,"no_show"?: number,"open_seconds"?: number,"organization_id"?: string,"pause_seconds"?: number,"practitioner_id"?: string | null,"rating_count"?: number,"rating_sum"?: number,"served"?: number,"service_count"?: number,"service_seconds_sum"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "daily_counter_stats_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "daily_counter_stats_organization_id_counter_id_fkey"
      columns: ["organization_id","counter_id"]
isOneToOne: false
      referencedRelation: "counters"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "daily_counter_stats_organization_id_practitioner_id_fkey"
      columns: ["organization_id","practitioner_id"]
isOneToOne: false
      referencedRelation: "practitioners"
      referencedColumns: ["organization_id","id"]
    }
                  ]
                },"daily_sequences": {
                  Row: {
                    "last_number": number,"service_day": string,"service_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "last_number"?: number,"service_day": string,"service_id": string
                  }
                  Update: {
                    "last_number"?: number,"service_day"?: string,"service_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "daily_sequences_service_id_fkey"
      columns: ["service_id"]
isOneToOne: false
      referencedRelation: "services"
      referencedColumns: ["id"]
    }
                  ]
                },"discounts": {
                  Row: {
                    "code": string | null,"created_at": string,"created_by": string | null,"expires_at": string | null,"id": string,"kind": string,"organization_id": string | null,"reason": string | null,"remaining_invoices": number,"value": number
                  }
                  ComputedFields: never
                  Insert: {
                    "code"?: string | null,"created_at"?: string,"created_by"?: string | null,"expires_at"?: string | null,"id"?: string,"kind": string,"organization_id"?: string | null,"reason"?: string | null,"remaining_invoices"?: number,"value": number
                  }
                  Update: {
                    "code"?: string | null,"created_at"?: string,"created_by"?: string | null,"expires_at"?: string | null,"id"?: string,"kind"?: string,"organization_id"?: string | null,"reason"?: string | null,"remaining_invoices"?: number,"value"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "discounts_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"display_services": {
                  Row: {
                    "display_id": string,"organization_id": string,"service_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "display_id": string,"organization_id": string,"service_id": string
                  }
                  Update: {
                    "display_id"?: string,"organization_id"?: string,"service_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "display_services_organization_id_display_id_fkey"
      columns: ["organization_id","display_id"]
isOneToOne: false
      referencedRelation: "displays"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "display_services_organization_id_service_id_fkey"
      columns: ["organization_id","service_id"]
isOneToOne: false
      referencedRelation: "services"
      referencedColumns: ["organization_id","id"]
    }
                  ]
                },"displays": {
                  Row: {
                    "app_version": string | null,"branch_id": string | null,"created_at": string,"device_token_hash": string | null,"id": string,"last_seen_at": string | null,"name": string | null,"organization_id": string | null,"paired_at": string | null,"paired_by": string | null,"pairing_code": string | null,"pairing_expires_at": string | null,"poll_secret_hash": string | null,"revoked_at": string | null,"show_ads": boolean,"status": Database["public"]['Enums']["display_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "app_version"?: string | null,"branch_id"?: string | null,"created_at"?: string,"device_token_hash"?: string | null,"id"?: string,"last_seen_at"?: string | null,"name"?: string | null,"organization_id"?: string | null,"paired_at"?: string | null,"paired_by"?: string | null,"pairing_code"?: string | null,"pairing_expires_at"?: string | null,"poll_secret_hash"?: string | null,"revoked_at"?: string | null,"show_ads"?: boolean,"status"?: Database["public"]['Enums']["display_status"],"updated_at"?: string
                  }
                  Update: {
                    "app_version"?: string | null,"branch_id"?: string | null,"created_at"?: string,"device_token_hash"?: string | null,"id"?: string,"last_seen_at"?: string | null,"name"?: string | null,"organization_id"?: string | null,"paired_at"?: string | null,"paired_by"?: string | null,"pairing_code"?: string | null,"pairing_expires_at"?: string | null,"poll_secret_hash"?: string | null,"revoked_at"?: string | null,"show_ads"?: boolean,"status"?: Database["public"]['Enums']["display_status"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "displays_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    }
                  ]
                },"invitations": {
                  Row: {
                    "accepted_at": string | null,"accepted_by": string | null,"branch_id": string | null,"created_at": string,"email": string | null,"expires_at": string,"id": string,"invited_by": string | null,"organization_id": string,"phone_e164": string | null,"role": Database["public"]['Enums']["member_role"],"token_hash": string
                  }
                  ComputedFields: never
                  Insert: {
                    "accepted_at"?: string | null,"accepted_by"?: string | null,"branch_id"?: string | null,"created_at"?: string,"email"?: string | null,"expires_at"?: string,"id"?: string,"invited_by"?: string | null,"organization_id": string,"phone_e164"?: string | null,"role": Database["public"]['Enums']["member_role"],"token_hash": string
                  }
                  Update: {
                    "accepted_at"?: string | null,"accepted_by"?: string | null,"branch_id"?: string | null,"created_at"?: string,"email"?: string | null,"expires_at"?: string,"id"?: string,"invited_by"?: string | null,"organization_id"?: string,"phone_e164"?: string | null,"role"?: Database["public"]['Enums']["member_role"],"token_hash"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "invitations_branch_fk"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "invitations_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"invoice_sequences": {
                  Row: {
                    "last_number": number,"year": number
                  }
                  ComputedFields: never
                  Insert: {
                    "last_number"?: number,"year": number
                  }
                  Update: {
                    "last_number"?: number,"year"?: number
                  }
                  Relationships: [
                    
                  ]
                },"invoices": {
                  Row: {
                    "advertiser_id": string | null,"billing_period": Database["public"]['Enums']["billing_period"],"buyer_snapshot": NonNullable<Json>,"campaign_id": string | null,"discount_xaf": number,"due_at": string,"id": string,"issued_at": string,"kind": string,"lines": NonNullable<Json>,"number": string,"organization_id": string | null,"paid_at": string | null,"paid_channel": Database["public"]['Enums']["payment_channel"] | null,"period_end": string,"period_start": string,"plan_id": string | null,"quota_pack_id": string | null,"seller_snapshot": NonNullable<Json>,"status": Database["public"]['Enums']["invoice_status"],"subscription_id": string | null,"subtotal_xaf": number,"tax_xaf": number,"total_xaf": number,"vat_rate": number,"void_reason": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "advertiser_id"?: string | null,"billing_period": Database["public"]['Enums']["billing_period"],"buyer_snapshot": NonNullable<Json>,"campaign_id"?: string | null,"discount_xaf"?: number,"due_at": string,"id"?: string,"issued_at"?: string,"kind": string,"lines": NonNullable<Json>,"number": string,"organization_id"?: string | null,"paid_at"?: string | null,"paid_channel"?: Database["public"]['Enums']["payment_channel"] | null,"period_end": string,"period_start": string,"plan_id"?: string | null,"quota_pack_id"?: string | null,"seller_snapshot": NonNullable<Json>,"status"?: Database["public"]['Enums']["invoice_status"],"subscription_id"?: string | null,"subtotal_xaf": number,"tax_xaf"?: number,"total_xaf": number,"vat_rate"?: number,"void_reason"?: string | null
                  }
                  Update: {
                    "advertiser_id"?: string | null,"billing_period"?: Database["public"]['Enums']["billing_period"],"buyer_snapshot"?: NonNullable<Json>,"campaign_id"?: string | null,"discount_xaf"?: number,"due_at"?: string,"id"?: string,"issued_at"?: string,"kind"?: string,"lines"?: NonNullable<Json>,"number"?: string,"organization_id"?: string | null,"paid_at"?: string | null,"paid_channel"?: Database["public"]['Enums']["payment_channel"] | null,"period_end"?: string,"period_start"?: string,"plan_id"?: string | null,"quota_pack_id"?: string | null,"seller_snapshot"?: NonNullable<Json>,"status"?: Database["public"]['Enums']["invoice_status"],"subscription_id"?: string | null,"subtotal_xaf"?: number,"tax_xaf"?: number,"total_xaf"?: number,"vat_rate"?: number,"void_reason"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "invoices_advertiser_id_fkey"
      columns: ["advertiser_id"]
isOneToOne: false
      referencedRelation: "advertisers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "invoices_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: false
      referencedRelation: "ad_campaigns"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "invoices_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "invoices_plan_id_fkey"
      columns: ["plan_id"]
isOneToOne: false
      referencedRelation: "plans"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "invoices_quota_pack_id_fkey"
      columns: ["quota_pack_id"]
isOneToOne: false
      referencedRelation: "quota_packs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "invoices_subscription_id_fkey"
      columns: ["subscription_id"]
isOneToOne: false
      referencedRelation: "subscriptions"
      referencedColumns: ["id"]
    }
                  ]
                },"login_failures": {
                  Row: {
                    "at": string,"email_hash": string
                  }
                  ComputedFields: never
                  Insert: {
                    "at"?: string,"email_hash": string
                  }
                  Update: {
                    "at"?: string,"email_hash"?: string
                  }
                  Relationships: [
                    
                  ]
                },"manual_payments": {
                  Row: {
                    "advertiser_id": string | null,"amount_xaf": number,"campaign_status_before": string | null,"cancel_reason": string | null,"cancelled_at": string | null,"cancelled_by": string | null,"created_at": string,"id": string,"invoice_id": string,"method": string,"note": string | null,"organization_id": string | null,"paid_on": string,"recorded_by": string | null,"reference": string | null,"subscription_before": Json | null
                  }
                  ComputedFields: never
                  Insert: {
                    "advertiser_id"?: string | null,"amount_xaf": number,"campaign_status_before"?: string | null,"cancel_reason"?: string | null,"cancelled_at"?: string | null,"cancelled_by"?: string | null,"created_at"?: string,"id"?: string,"invoice_id": string,"method": string,"note"?: string | null,"organization_id"?: string | null,"paid_on": string,"recorded_by"?: string | null,"reference"?: string | null,"subscription_before"?: Json | null
                  }
                  Update: {
                    "advertiser_id"?: string | null,"amount_xaf"?: number,"campaign_status_before"?: string | null,"cancel_reason"?: string | null,"cancelled_at"?: string | null,"cancelled_by"?: string | null,"created_at"?: string,"id"?: string,"invoice_id"?: string,"method"?: string,"note"?: string | null,"organization_id"?: string | null,"paid_on"?: string,"recorded_by"?: string | null,"reference"?: string | null,"subscription_before"?: Json | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "manual_payments_advertiser_id_fkey"
      columns: ["advertiser_id"]
isOneToOne: false
      referencedRelation: "advertisers"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "manual_payments_invoice_id_fkey"
      columns: ["invoice_id"]
isOneToOne: false
      referencedRelation: "invoices"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "manual_payments_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"memberships": {
                  Row: {
                    "active": boolean,"branch_id": string | null,"created_at": string,"id": string,"invited_by": string | null,"organization_id": string,"role": Database["public"]['Enums']["member_role"],"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"branch_id"?: string | null,"created_at"?: string,"id"?: string,"invited_by"?: string | null,"organization_id": string,"role": Database["public"]['Enums']["member_role"],"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "active"?: boolean,"branch_id"?: string | null,"created_at"?: string,"id"?: string,"invited_by"?: string | null,"organization_id"?: string,"role"?: Database["public"]['Enums']["member_role"],"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "memberships_branch_fk"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "memberships_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"messaging_usage": {
                  Row: {
                    "alerted_at": string | null,"alerts": (string)[],"month": string,"organization_id": string,"sms_sent": number,"tickets_created": number,"tickets_reached_on": string | null,"whatsapp_reached_on": string | null,"whatsapp_sent": number
                  }
                  ComputedFields: never
                  Insert: {
                    "alerted_at"?: string | null,"alerts"?: (string)[],"month": string,"organization_id": string,"sms_sent"?: number,"tickets_created"?: number,"tickets_reached_on"?: string | null,"whatsapp_reached_on"?: string | null,"whatsapp_sent"?: number
                  }
                  Update: {
                    "alerted_at"?: string | null,"alerts"?: (string)[],"month"?: string,"organization_id"?: string,"sms_sent"?: number,"tickets_created"?: number,"tickets_reached_on"?: string | null,"whatsapp_reached_on"?: string | null,"whatsapp_sent"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "messaging_usage_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"notification_contacts": {
                  Row: {
                    "appointment_id": string | null,"appointment_request_id": string | null,"branch_id": string,"channel": string,"consent_at": string,"consent_by": string | null,"consent_source": string,"created_at": string,"email": string | null,"id": string,"locale": string,"opted_out_at": string | null,"organization_id": string,"phone_e164": string | null,"push_subscription": Json | null,"ticket_id": string | null,"wa_id": string | null,"window_expires_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "appointment_id"?: string | null,"appointment_request_id"?: string | null,"branch_id": string,"channel": string,"consent_at": string,"consent_by"?: string | null,"consent_source": string,"created_at"?: string,"email"?: string | null,"id"?: string,"locale"?: string,"opted_out_at"?: string | null,"organization_id": string,"phone_e164"?: string | null,"push_subscription"?: Json | null,"ticket_id"?: string | null,"wa_id"?: string | null,"window_expires_at"?: string | null
                  }
                  Update: {
                    "appointment_id"?: string | null,"appointment_request_id"?: string | null,"branch_id"?: string,"channel"?: string,"consent_at"?: string,"consent_by"?: string | null,"consent_source"?: string,"created_at"?: string,"email"?: string | null,"id"?: string,"locale"?: string,"opted_out_at"?: string | null,"organization_id"?: string,"phone_e164"?: string | null,"push_subscription"?: Json | null,"ticket_id"?: string | null,"wa_id"?: string | null,"window_expires_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "notification_contacts_appointment_fkey"
      columns: ["organization_id","appointment_id"]
isOneToOne: false
      referencedRelation: "appointments"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "notification_contacts_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "notification_contacts_organization_id_ticket_id_fkey"
      columns: ["organization_id","ticket_id"]
isOneToOne: false
      referencedRelation: "tickets"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "notification_contacts_request_fkey"
      columns: ["organization_id","appointment_request_id"]
isOneToOne: false
      referencedRelation: "appointment_requests"
      referencedColumns: ["organization_id","id"]
    }
                  ]
                },"notification_jobs": {
                  Row: {
                    "appointment_id": string | null,"appointment_request_id": string | null,"attempt": number,"branch_id": string,"channel": Database["public"]['Enums']["notif_channel"],"contact_id": string | null,"created_at": string,"dedupe_key": string,"delivered_at": string | null,"error": string | null,"event": Database["public"]['Enums']["notif_event"],"fallback_of": string | null,"guard": boolean,"id": string,"next_attempt_at": string,"organization_id": string,"payload": NonNullable<Json>,"provider_message_id": string | null,"sent_at": string | null,"status": Database["public"]['Enums']["job_status"],"template_name": string | null,"ticket_id": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "appointment_id"?: string | null,"appointment_request_id"?: string | null,"attempt"?: number,"branch_id": string,"channel": Database["public"]['Enums']["notif_channel"],"contact_id"?: string | null,"created_at"?: string,"dedupe_key": string,"delivered_at"?: string | null,"error"?: string | null,"event": Database["public"]['Enums']["notif_event"],"fallback_of"?: string | null,"guard"?: boolean,"id"?: string,"next_attempt_at"?: string,"organization_id": string,"payload"?: NonNullable<Json>,"provider_message_id"?: string | null,"sent_at"?: string | null,"status"?: Database["public"]['Enums']["job_status"],"template_name"?: string | null,"ticket_id"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "appointment_id"?: string | null,"appointment_request_id"?: string | null,"attempt"?: number,"branch_id"?: string,"channel"?: Database["public"]['Enums']["notif_channel"],"contact_id"?: string | null,"created_at"?: string,"dedupe_key"?: string,"delivered_at"?: string | null,"error"?: string | null,"event"?: Database["public"]['Enums']["notif_event"],"fallback_of"?: string | null,"guard"?: boolean,"id"?: string,"next_attempt_at"?: string,"organization_id"?: string,"payload"?: NonNullable<Json>,"provider_message_id"?: string | null,"sent_at"?: string | null,"status"?: Database["public"]['Enums']["job_status"],"template_name"?: string | null,"ticket_id"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notification_jobs_appointment_fkey"
      columns: ["organization_id","appointment_id"]
isOneToOne: false
      referencedRelation: "appointments"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "notification_jobs_contact_id_fkey"
      columns: ["contact_id"]
isOneToOne: false
      referencedRelation: "notification_contacts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "notification_jobs_fallback_of_fkey"
      columns: ["fallback_of"]
isOneToOne: false
      referencedRelation: "notification_jobs"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "notification_jobs_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "notification_jobs_organization_id_ticket_id_fkey"
      columns: ["organization_id","ticket_id"]
isOneToOne: false
      referencedRelation: "tickets"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "notification_jobs_request_fkey"
      columns: ["organization_id","appointment_request_id"]
isOneToOne: false
      referencedRelation: "appointment_requests"
      referencedColumns: ["organization_id","id"]
    }
                  ]
                },"opening_hours": {
                  Row: {
                    "branch_id": string,"closes_at": string,"id": string,"opens_at": string,"organization_id": string,"weekday": number
                  }
                  ComputedFields: never
                  Insert: {
                    "branch_id": string,"closes_at": string,"id"?: string,"opens_at": string,"organization_id": string,"weekday": number
                  }
                  Update: {
                    "branch_id"?: string,"closes_at"?: string,"id"?: string,"opens_at"?: string,"organization_id"?: string,"weekday"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "opening_hours_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    }
                  ]
                },"organization_ad_preferences": {
                  Row: {
                    "blocked_sectors": (string)[],"house_ads_enabled": boolean,"organization_id": string,"quiz_enabled": boolean,"sky_catch_enabled": boolean,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "blocked_sectors"?: (string)[],"house_ads_enabled"?: boolean,"organization_id": string,"quiz_enabled"?: boolean,"sky_catch_enabled"?: boolean,"updated_at"?: string
                  }
                  Update: {
                    "blocked_sectors"?: (string)[],"house_ads_enabled"?: boolean,"organization_id"?: string,"quiz_enabled"?: boolean,"sky_catch_enabled"?: boolean,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "organization_ad_preferences_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: true
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"organizations": {
                  Row: {
                    "country": string,"created_at": string,"created_by": string | null,"currency": string,"data_retention_days": number,"default_locale": string,"id": string,"logo_path": string | null,"mfa_required_all": boolean,"name": string,"onboarding_step": number,"phone_e164": string | null,"slug": string,"status": Database["public"]['Enums']["org_status"],"suspended_reason": string | null,"type": Database["public"]['Enums']["org_type"],"updated_at": string,"validated_at": string | null,"validated_by": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "country"?: string,"created_at"?: string,"created_by"?: string | null,"currency"?: string,"data_retention_days"?: number,"default_locale"?: string,"id"?: string,"logo_path"?: string | null,"mfa_required_all"?: boolean,"name": string,"onboarding_step"?: number,"phone_e164"?: string | null,"slug": string,"status"?: Database["public"]['Enums']["org_status"],"suspended_reason"?: string | null,"type": Database["public"]['Enums']["org_type"],"updated_at"?: string,"validated_at"?: string | null,"validated_by"?: string | null
                  }
                  Update: {
                    "country"?: string,"created_at"?: string,"created_by"?: string | null,"currency"?: string,"data_retention_days"?: number,"default_locale"?: string,"id"?: string,"logo_path"?: string | null,"mfa_required_all"?: boolean,"name"?: string,"onboarding_step"?: number,"phone_e164"?: string | null,"slug"?: string,"status"?: Database["public"]['Enums']["org_status"],"suspended_reason"?: string | null,"type"?: Database["public"]['Enums']["org_type"],"updated_at"?: string,"validated_at"?: string | null,"validated_by"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"pay_links": {
                  Row: {
                    "created_at": string,"expires_at": string,"invoice_id": string,"token_hash": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"expires_at": string,"invoice_id": string,"token_hash": string
                  }
                  Update: {
                    "created_at"?: string,"expires_at"?: string,"invoice_id"?: string,"token_hash"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "pay_links_invoice_id_fkey"
      columns: ["invoice_id"]
isOneToOne: false
      referencedRelation: "invoices"
      referencedColumns: ["id"]
    }
                  ]
                },"payments": {
                  Row: {
                    "amount_xaf": number,"channel": Database["public"]['Enums']["payment_channel"],"confirmed_at": string | null,"created_at": string,"external_id": string,"failure_reason": string | null,"id": string,"invoice_id": string,"last_checked_at": string | null,"msisdn_masked": string,"provider": Database["public"]['Enums']["payment_provider"],"provider_ref": string | null,"raw": Json | null,"status": Database["public"]['Enums']["payment_status"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "amount_xaf": number,"channel": Database["public"]['Enums']["payment_channel"],"confirmed_at"?: string | null,"created_at"?: string,"external_id": string,"failure_reason"?: string | null,"id"?: string,"invoice_id": string,"last_checked_at"?: string | null,"msisdn_masked": string,"provider": Database["public"]['Enums']["payment_provider"],"provider_ref"?: string | null,"raw"?: Json | null,"status"?: Database["public"]['Enums']["payment_status"],"updated_at"?: string
                  }
                  Update: {
                    "amount_xaf"?: number,"channel"?: Database["public"]['Enums']["payment_channel"],"confirmed_at"?: string | null,"created_at"?: string,"external_id"?: string,"failure_reason"?: string | null,"id"?: string,"invoice_id"?: string,"last_checked_at"?: string | null,"msisdn_masked"?: string,"provider"?: Database["public"]['Enums']["payment_provider"],"provider_ref"?: string | null,"raw"?: Json | null,"status"?: Database["public"]['Enums']["payment_status"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "payments_invoice_id_fkey"
      columns: ["invoice_id"]
isOneToOne: false
      referencedRelation: "invoices"
      referencedColumns: ["id"]
    }
                  ]
                },"phone_verifications": {
                  Row: {
                    "attempts": number,"channel": string,"code_hash": string | null,"created_at": string,"expires_at": string,"id": string,"phone_e164": string | null,"phone_hash": string,"used_at": string | null,"user_id": string,"verified_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "attempts"?: number,"channel"?: string,"code_hash"?: string | null,"created_at"?: string,"expires_at": string,"id"?: string,"phone_e164"?: string | null,"phone_hash": string,"used_at"?: string | null,"user_id": string,"verified_at"?: string | null
                  }
                  Update: {
                    "attempts"?: number,"channel"?: string,"code_hash"?: string | null,"created_at"?: string,"expires_at"?: string,"id"?: string,"phone_e164"?: string | null,"phone_hash"?: string,"used_at"?: string | null,"user_id"?: string,"verified_at"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"plans": {
                  Row: {
                    "active": boolean,"annual_free_months": number,"base_price_xaf": number,"code": string,"description": string | null,"description_en": string | null,"extra_branch_price_xaf": number | null,"features": NonNullable<Json>,"history_months": number | null,"id": string,"included_branches": number,"max_counters": number | null,"max_displays": number | null,"max_services": number | null,"max_users": number | null,"name": string,"name_en": string | null,"quote_only": boolean,"sort_order": number,"tickets_per_month": number | null,"trial_eligible": boolean,"updated_at": string,"whatsapp_quota": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"annual_free_months"?: number,"base_price_xaf": number,"code": string,"description"?: string | null,"description_en"?: string | null,"extra_branch_price_xaf"?: number | null,"features"?: NonNullable<Json>,"history_months"?: number | null,"id"?: string,"included_branches": number,"max_counters"?: number | null,"max_displays"?: number | null,"max_services"?: number | null,"max_users"?: number | null,"name": string,"name_en"?: string | null,"quote_only"?: boolean,"sort_order"?: number,"tickets_per_month"?: number | null,"trial_eligible"?: boolean,"updated_at"?: string,"whatsapp_quota"?: number | null
                  }
                  Update: {
                    "active"?: boolean,"annual_free_months"?: number,"base_price_xaf"?: number,"code"?: string,"description"?: string | null,"description_en"?: string | null,"extra_branch_price_xaf"?: number | null,"features"?: NonNullable<Json>,"history_months"?: number | null,"id"?: string,"included_branches"?: number,"max_counters"?: number | null,"max_displays"?: number | null,"max_services"?: number | null,"max_users"?: number | null,"name"?: string,"name_en"?: string | null,"quote_only"?: boolean,"sort_order"?: number,"tickets_per_month"?: number | null,"trial_eligible"?: boolean,"updated_at"?: string,"whatsapp_quota"?: number | null
                  }
                  Relationships: [
                    
                  ]
                },"platform_admins": {
                  Row: {
                    "granted_at": string,"granted_by": string | null,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "granted_at"?: string,"granted_by"?: string | null,"user_id": string
                  }
                  Update: {
                    "granted_at"?: string,"granted_by"?: string | null,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"platform_settings": {
                  Row: {
                    "company_address": string,"company_email": string,"company_legal_name": string,"company_niu": string,"company_phone": string,"company_rc": string,"default_closing_time": string,"grace_days": number,"id": boolean,"interstitial_min_gap_seconds": number,"interstitial_skip_after_seconds": number,"invoice_footer": string,"invoice_lead_days": number,"mfa_required": boolean,"quota_alert_percent": number,"read_only_days": number,"request_channels": (string)[],"retention_after_suspension_days": number,"security_alert_email": string | null,"signup_code_channel": string,"trial_days": number,"updated_at": string,"updated_by": string | null,"vat_rate": number
                  }
                  ComputedFields: never
                  Insert: {
                    "company_address"?: string,"company_email"?: string,"company_legal_name"?: string,"company_niu"?: string,"company_phone"?: string,"company_rc"?: string,"default_closing_time"?: string,"grace_days"?: number,"id"?: boolean,"interstitial_min_gap_seconds"?: number,"interstitial_skip_after_seconds"?: number,"invoice_footer"?: string,"invoice_lead_days"?: number,"mfa_required"?: boolean,"quota_alert_percent"?: number,"read_only_days"?: number,"request_channels"?: (string)[],"retention_after_suspension_days"?: number,"security_alert_email"?: string | null,"signup_code_channel"?: string,"trial_days"?: number,"updated_at"?: string,"updated_by"?: string | null,"vat_rate"?: number
                  }
                  Update: {
                    "company_address"?: string,"company_email"?: string,"company_legal_name"?: string,"company_niu"?: string,"company_phone"?: string,"company_rc"?: string,"default_closing_time"?: string,"grace_days"?: number,"id"?: boolean,"interstitial_min_gap_seconds"?: number,"interstitial_skip_after_seconds"?: number,"invoice_footer"?: string,"invoice_lead_days"?: number,"mfa_required"?: boolean,"quota_alert_percent"?: number,"read_only_days"?: number,"request_channels"?: (string)[],"retention_after_suspension_days"?: number,"security_alert_email"?: string | null,"signup_code_channel"?: string,"trial_days"?: number,"updated_at"?: string,"updated_by"?: string | null,"vat_rate"?: number
                  }
                  Relationships: [
                    
                  ]
                },"practitioner_absences": {
                  Row: {
                    "branch_id": string,"created_at": string,"declared_by": string | null,"ended_at": string | null,"id": string,"kind": Database["public"]['Enums']["absence_kind"],"organization_id": string,"practitioner_id": string,"reason": string | null,"starts_at": string,"until": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "branch_id": string,"created_at"?: string,"declared_by"?: string | null,"ended_at"?: string | null,"id"?: string,"kind": Database["public"]['Enums']["absence_kind"],"organization_id": string,"practitioner_id": string,"reason"?: string | null,"starts_at"?: string,"until"?: string | null
                  }
                  Update: {
                    "branch_id"?: string,"created_at"?: string,"declared_by"?: string | null,"ended_at"?: string | null,"id"?: string,"kind"?: Database["public"]['Enums']["absence_kind"],"organization_id"?: string,"practitioner_id"?: string,"reason"?: string | null,"starts_at"?: string,"until"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "practitioner_absences_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "practitioner_absences_organization_id_practitioner_id_fkey"
      columns: ["organization_id","practitioner_id"]
isOneToOne: false
      referencedRelation: "practitioners"
      referencedColumns: ["organization_id","id"]
    }
                  ]
                },"practitioner_leaves": {
                  Row: {
                    "branch_id": string,"created_at": string,"created_by": string | null,"ends_on": string,"id": string,"organization_id": string,"practitioner_id": string,"reason": string | null,"starts_on": string
                  }
                  ComputedFields: never
                  Insert: {
                    "branch_id": string,"created_at"?: string,"created_by"?: string | null,"ends_on": string,"id"?: string,"organization_id": string,"practitioner_id": string,"reason"?: string | null,"starts_on": string
                  }
                  Update: {
                    "branch_id"?: string,"created_at"?: string,"created_by"?: string | null,"ends_on"?: string,"id"?: string,"organization_id"?: string,"practitioner_id"?: string,"reason"?: string | null,"starts_on"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "practitioner_leaves_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "practitioner_leaves_organization_id_practitioner_id_fkey"
      columns: ["organization_id","practitioner_id"]
isOneToOne: false
      referencedRelation: "practitioners"
      referencedColumns: ["organization_id","id"]
    }
                  ]
                },"practitioner_schedules": {
                  Row: {
                    "branch_id": string,"created_at": string,"ends_at": string,"id": string,"organization_id": string,"practitioner_id": string,"service_id": string,"slot_minutes": number,"starts_at": string,"weekday": number
                  }
                  ComputedFields: never
                  Insert: {
                    "branch_id": string,"created_at"?: string,"ends_at": string,"id"?: string,"organization_id": string,"practitioner_id": string,"service_id": string,"slot_minutes": number,"starts_at": string,"weekday": number
                  }
                  Update: {
                    "branch_id"?: string,"created_at"?: string,"ends_at"?: string,"id"?: string,"organization_id"?: string,"practitioner_id"?: string,"service_id"?: string,"slot_minutes"?: number,"starts_at"?: string,"weekday"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "practitioner_schedules_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "practitioner_schedules_organization_id_practitioner_id_fkey"
      columns: ["organization_id","practitioner_id"]
isOneToOne: false
      referencedRelation: "practitioners"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "practitioner_schedules_organization_id_service_id_fkey"
      columns: ["organization_id","service_id"]
isOneToOne: false
      referencedRelation: "services"
      referencedColumns: ["organization_id","id"]
    }
                  ]
                },"practitioners": {
                  Row: {
                    "active": boolean,"branch_id": string,"created_at": string,"display_name": string,"id": string,"organization_id": string,"sort_order": number,"specialty_id": string | null,"title": string | null,"updated_at": string,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"branch_id": string,"created_at"?: string,"display_name": string,"id"?: string,"organization_id": string,"sort_order"?: number,"specialty_id"?: string | null,"title"?: string | null,"updated_at"?: string,"user_id"?: string | null
                  }
                  Update: {
                    "active"?: boolean,"branch_id"?: string,"created_at"?: string,"display_name"?: string,"id"?: string,"organization_id"?: string,"sort_order"?: number,"specialty_id"?: string | null,"title"?: string | null,"updated_at"?: string,"user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "practitioners_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "practitioners_organization_id_specialty_id_fkey"
      columns: ["organization_id","specialty_id"]
isOneToOne: false
      referencedRelation: "specialties"
      referencedColumns: ["organization_id","id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "avatar_path": string | null,"created_at": string,"full_name": string | null,"id": string,"locale": string,"phone_e164": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_path"?: string | null,"created_at"?: string,"full_name"?: string | null,"id": string,"locale"?: string,"phone_e164"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "avatar_path"?: string | null,"created_at"?: string,"full_name"?: string | null,"id"?: string,"locale"?: string,"phone_e164"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"provider_webhook_events": {
                  Row: {
                    "event_id": string,"id": string,"payload": NonNullable<Json>,"processed_at": string | null,"provider": string,"received_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "event_id": string,"id"?: string,"payload": NonNullable<Json>,"processed_at"?: string | null,"provider": string,"received_at"?: string
                  }
                  Update: {
                    "event_id"?: string,"id"?: string,"payload"?: NonNullable<Json>,"processed_at"?: string | null,"provider"?: string,"received_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"qr_codes": {
                  Row: {
                    "active": boolean,"branch_id": string,"created_at": string,"created_by": string | null,"id": string,"organization_id": string,"revoked_at": string | null,"service_id": string | null,"short_code": string,"token": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"branch_id": string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"organization_id": string,"revoked_at"?: string | null,"service_id"?: string | null,"short_code": string,"token": string
                  }
                  Update: {
                    "active"?: boolean,"branch_id"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"organization_id"?: string,"revoked_at"?: string | null,"service_id"?: string | null,"short_code"?: string,"token"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "qr_codes_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "qr_codes_organization_id_service_id_fkey"
      columns: ["organization_id","service_id"]
isOneToOne: false
      referencedRelation: "services"
      referencedColumns: ["organization_id","id"]
    }
                  ]
                },"quiz_bank_questions": {
                  Row: {
                    "active": boolean,"answers": NonNullable<Json>,"category": string,"correct": number,"created_at": string,"difficulty": number,"explanation": string | null,"explanation_en": string | null,"id": string,"illustration": string | null,"question": string,"question_en": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"answers": NonNullable<Json>,"category": string,"correct": number,"created_at"?: string,"difficulty": number,"explanation"?: string | null,"explanation_en"?: string | null,"id": string,"illustration"?: string | null,"question": string,"question_en"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "active"?: boolean,"answers"?: NonNullable<Json>,"category"?: string,"correct"?: number,"created_at"?: string,"difficulty"?: number,"explanation"?: string | null,"explanation_en"?: string | null,"id"?: string,"illustration"?: string | null,"question"?: string,"question_en"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"quota_extensions": {
                  Row: {
                    "created_at": string,"id": string,"invoice_id": string | null,"kind": string,"month": string,"organization_id": string,"pack_id": string | null,"quantity": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"invoice_id"?: string | null,"kind": string,"month": string,"organization_id": string,"pack_id"?: string | null,"quantity": number
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"invoice_id"?: string | null,"kind"?: string,"month"?: string,"organization_id"?: string,"pack_id"?: string | null,"quantity"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "quota_extensions_invoice_fk"
      columns: ["invoice_id"]
isOneToOne: true
      referencedRelation: "invoices"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quota_extensions_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "quota_extensions_pack_id_fkey"
      columns: ["pack_id"]
isOneToOne: false
      referencedRelation: "quota_packs"
      referencedColumns: ["id"]
    }
                  ]
                },"quota_packs": {
                  Row: {
                    "active": boolean,"code": string,"id": string,"kind": string,"name": string,"name_en": string | null,"price_xaf": number,"quantity": number,"sort_order": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"code": string,"id"?: string,"kind": string,"name": string,"name_en"?: string | null,"price_xaf": number,"quantity": number,"sort_order"?: number,"updated_at"?: string
                  }
                  Update: {
                    "active"?: boolean,"code"?: string,"id"?: string,"kind"?: string,"name"?: string,"name_en"?: string | null,"price_xaf"?: number,"quantity"?: number,"sort_order"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"rate_limits": {
                  Row: {
                    "count": number,"key": string,"window_start": string
                  }
                  ComputedFields: never
                  Insert: {
                    "count"?: number,"key": string,"window_start": string
                  }
                  Update: {
                    "count"?: number,"key"?: string,"window_start"?: string
                  }
                  Relationships: [
                    
                  ]
                },"security_alerts": {
                  Row: {
                    "attempt": number,"created_at": string,"dedupe_key": string,"detail": NonNullable<Json>,"id": string,"kind": string,"last_error": string | null,"locale": string,"next_attempt_at": string,"organization_id": string | null,"status": string,"to_email": string,"updated_at": string,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "attempt"?: number,"created_at"?: string,"dedupe_key": string,"detail"?: NonNullable<Json>,"id"?: string,"kind": string,"last_error"?: string | null,"locale"?: string,"next_attempt_at"?: string,"organization_id"?: string | null,"status"?: string,"to_email": string,"updated_at"?: string,"user_id"?: string | null
                  }
                  Update: {
                    "attempt"?: number,"created_at"?: string,"dedupe_key"?: string,"detail"?: NonNullable<Json>,"id"?: string,"kind"?: string,"last_error"?: string | null,"locale"?: string,"next_attempt_at"?: string,"organization_id"?: string | null,"status"?: string,"to_email"?: string,"updated_at"?: string,"user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "security_alerts_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"service_time_stats": {
                  Row: {
                    "counter_id": string | null,"ewma_seconds": number,"organization_id": string,"samples": number,"service_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "counter_id"?: string | null,"ewma_seconds": number,"organization_id": string,"samples"?: number,"service_id": string,"updated_at"?: string
                  }
                  Update: {
                    "counter_id"?: string | null,"ewma_seconds"?: number,"organization_id"?: string,"samples"?: number,"service_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "service_time_stats_counter_id_fkey"
      columns: ["counter_id"]
isOneToOne: false
      referencedRelation: "counters"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "service_time_stats_service_id_fkey"
      columns: ["service_id"]
isOneToOne: false
      referencedRelation: "services"
      referencedColumns: ["id"]
    }
                  ]
                },"services": {
                  Row: {
                    "active": boolean,"allow_priority": boolean,"allow_remote": boolean,"branch_id": string,"color": string,"created_at": string,"default_service_seconds": number,"description": string | null,"id": string,"max_daily_tickets": number | null,"name": string,"name_en": string | null,"organization_id": string,"prefix": string,"sort_order": number,"specialty_id": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"allow_priority"?: boolean,"allow_remote"?: boolean,"branch_id": string,"color"?: string,"created_at"?: string,"default_service_seconds": number,"description"?: string | null,"id"?: string,"max_daily_tickets"?: number | null,"name": string,"name_en"?: string | null,"organization_id": string,"prefix": string,"sort_order"?: number,"specialty_id"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "active"?: boolean,"allow_priority"?: boolean,"allow_remote"?: boolean,"branch_id"?: string,"color"?: string,"created_at"?: string,"default_service_seconds"?: number,"description"?: string | null,"id"?: string,"max_daily_tickets"?: number | null,"name"?: string,"name_en"?: string | null,"organization_id"?: string,"prefix"?: string,"sort_order"?: number,"specialty_id"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "services_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "services_organization_id_specialty_id_fkey"
      columns: ["organization_id","specialty_id"]
isOneToOne: false
      referencedRelation: "specialties"
      referencedColumns: ["organization_id","id"]
    }
                  ]
                },"specialties": {
                  Row: {
                    "active": boolean,"created_at": string,"id": string,"name": string,"name_en": string | null,"organization_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"created_at"?: string,"id"?: string,"name": string,"name_en"?: string | null,"organization_id": string
                  }
                  Update: {
                    "active"?: boolean,"created_at"?: string,"id"?: string,"name"?: string,"name_en"?: string | null,"organization_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "specialties_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"staff_devices": {
                  Row: {
                    "device_hash": string,"first_seen_at": string,"label": string | null,"last_seen_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "device_hash": string,"first_seen_at"?: string,"label"?: string | null,"last_seen_at"?: string,"user_id": string
                  }
                  Update: {
                    "device_hash"?: string,"first_seen_at"?: string,"label"?: string | null,"last_seen_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"subscription_events": {
                  Row: {
                    "actor_user_id": string | null,"created_at": string,"id": number,"organization_id": string | null,"payload": NonNullable<Json>,"subscription_id": string | null,"type": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actor_user_id"?: string | null,"created_at"?: string,"id"?: never,"organization_id"?: string | null,"payload"?: NonNullable<Json>,"subscription_id"?: string | null,"type": string
                  }
                  Update: {
                    "actor_user_id"?: string | null,"created_at"?: string,"id"?: never,"organization_id"?: string | null,"payload"?: NonNullable<Json>,"subscription_id"?: string | null,"type"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "subscription_events_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "subscription_events_subscription_id_fkey"
      columns: ["subscription_id"]
isOneToOne: false
      referencedRelation: "subscriptions"
      referencedColumns: ["id"]
    }
                  ]
                },"subscriptions": {
                  Row: {
                    "billing_email": string | null,"billing_period": Database["public"]['Enums']["billing_period"],"billing_phone_e164": string | null,"created_at": string,"current_period_end": string | null,"current_period_start": string | null,"deletion_due_at": string | null,"discount_id": string | null,"grace_ends_at": string | null,"id": string,"limit_overrides": NonNullable<Json>,"locale": string,"next_plan_id": string | null,"organization_id": string,"pending_status": Database["public"]['Enums']["subscription_status"] | null,"pending_status_after": string | null,"plan_id": string,"read_only_since": string | null,"status": Database["public"]['Enums']["subscription_status"],"suspended_since": string | null,"trial_ends_at": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "billing_email"?: string | null,"billing_period"?: Database["public"]['Enums']["billing_period"],"billing_phone_e164"?: string | null,"created_at"?: string,"current_period_end"?: string | null,"current_period_start"?: string | null,"deletion_due_at"?: string | null,"discount_id"?: string | null,"grace_ends_at"?: string | null,"id"?: string,"limit_overrides"?: NonNullable<Json>,"locale"?: string,"next_plan_id"?: string | null,"organization_id": string,"pending_status"?: Database["public"]['Enums']["subscription_status"] | null,"pending_status_after"?: string | null,"plan_id": string,"read_only_since"?: string | null,"status": Database["public"]['Enums']["subscription_status"],"suspended_since"?: string | null,"trial_ends_at"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "billing_email"?: string | null,"billing_period"?: Database["public"]['Enums']["billing_period"],"billing_phone_e164"?: string | null,"created_at"?: string,"current_period_end"?: string | null,"current_period_start"?: string | null,"deletion_due_at"?: string | null,"discount_id"?: string | null,"grace_ends_at"?: string | null,"id"?: string,"limit_overrides"?: NonNullable<Json>,"locale"?: string,"next_plan_id"?: string | null,"organization_id"?: string,"pending_status"?: Database["public"]['Enums']["subscription_status"] | null,"pending_status_after"?: string | null,"plan_id"?: string,"read_only_since"?: string | null,"status"?: Database["public"]['Enums']["subscription_status"],"suspended_since"?: string | null,"trial_ends_at"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "subscriptions_discount_id_fkey"
      columns: ["discount_id"]
isOneToOne: false
      referencedRelation: "discounts"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "subscriptions_next_plan_id_fkey"
      columns: ["next_plan_id"]
isOneToOne: false
      referencedRelation: "plans"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "subscriptions_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: true
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "subscriptions_plan_id_fkey"
      columns: ["plan_id"]
isOneToOne: false
      referencedRelation: "plans"
      referencedColumns: ["id"]
    }
                  ]
                },"ticket_events": {
                  Row: {
                    "actor_user_id": string | null,"branch_id": string,"counter_id": string | null,"created_at": string,"id": number,"organization_id": string,"payload": NonNullable<Json>,"ticket_id": string,"type": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actor_user_id"?: string | null,"branch_id": string,"counter_id"?: string | null,"created_at"?: string,"id"?: never,"organization_id": string,"payload"?: NonNullable<Json>,"ticket_id": string,"type": string
                  }
                  Update: {
                    "actor_user_id"?: string | null,"branch_id"?: string,"counter_id"?: string | null,"created_at"?: string,"id"?: never,"organization_id"?: string,"payload"?: NonNullable<Json>,"ticket_id"?: string,"type"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ticket_events_ticket_id_fkey"
      columns: ["ticket_id"]
isOneToOne: false
      referencedRelation: "tickets"
      referencedColumns: ["id"]
    }
                  ]
                },"ticket_help_requests": {
                  Row: {
                    "branch_id": string,"handled_at": string | null,"handled_by": string | null,"id": string,"organization_id": string,"requested_at": string,"ticket_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "branch_id": string,"handled_at"?: string | null,"handled_by"?: string | null,"id"?: string,"organization_id": string,"requested_at"?: string,"ticket_id": string
                  }
                  Update: {
                    "branch_id"?: string,"handled_at"?: string | null,"handled_by"?: string | null,"id"?: string,"organization_id"?: string,"requested_at"?: string,"ticket_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ticket_help_requests_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "ticket_help_requests_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ticket_help_requests_ticket_id_fkey"
      columns: ["ticket_id"]
isOneToOne: false
      referencedRelation: "tickets"
      referencedColumns: ["id"]
    }
                  ]
                },"ticket_identities": {
                  Row: {
                    "age": number | null,"branch_id": string,"file_number": string | null,"full_name": string | null,"organization_id": string,"ticket_id": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "age"?: number | null,"branch_id": string,"file_number"?: string | null,"full_name"?: string | null,"organization_id": string,"ticket_id": string,"updated_at"?: string
                  }
                  Update: {
                    "age"?: number | null,"branch_id"?: string,"file_number"?: string | null,"full_name"?: string | null,"organization_id"?: string,"ticket_id"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "ticket_identities_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "ticket_identities_ticket_id_fkey"
      columns: ["ticket_id"]
isOneToOne: true
      referencedRelation: "tickets"
      referencedColumns: ["id"]
    }
                  ]
                },"tickets": {
                  Row: {
                    "appointment_id": string | null,"branch_id": string,"called_at": string | null,"counter_id": string | null,"created_at": string,"created_by": string | null,"customer_user_id": string | null,"delay_count": number,"display_code": string,"finished_at": string | null,"id": string,"is_remote": boolean,"missed_calls": number,"number": number,"on_my_way_at": string | null,"organization_id": string,"preferred_counter_id": string | null,"presence_confirmed_at": string | null,"priority_level": number,"priority_reason": Database["public"]['Enums']["priority_reason"] | null,"public_token": string | null,"rated_at": string | null,"rating": number | null,"rating_comment": string | null,"recall_count": number,"recalled_at": string | null,"remote_travel_seconds": number | null,"service_day": string,"service_id": string,"serving_started_at": string | null,"sort_key": number,"source": Database["public"]['Enums']["ticket_source"],"status": Database["public"]['Enums']["ticket_status"],"transferred_from_id": string | null,"updated_at": string,"finish_ticket_internal": {
              "appointment_id": string | null,
"branch_id": string,
"called_at": string | null,
"counter_id": string | null,
"created_at": string,
"created_by": string | null,
"customer_user_id": string | null,
"delay_count": number,
"display_code": string,
"finished_at": string | null,
"id": string,
"is_remote": boolean,
"missed_calls": number,
"number": number,
"on_my_way_at": string | null,
"organization_id": string,
"preferred_counter_id": string | null,
"presence_confirmed_at": string | null,
"priority_level": number,
"priority_reason": Database["public"]['Enums']["priority_reason"] | null,
"public_token": string | null,
"rated_at": string | null,
"rating": number | null,
"rating_comment": string | null,
"recall_count": number,
"recalled_at": string | null,
"remote_travel_seconds": number | null,
"service_day": string,
"service_id": string,
"serving_started_at": string | null,
"sort_key": number,
"source": Database["public"]['Enums']["ticket_source"],
"status": Database["public"]['Enums']["ticket_status"],
"transferred_from_id": string | null,
"updated_at": string
            } | null,"penalize_remote_ticket": undefined | null,"staff_ticket_json": Json | null
                  }
                  ComputedFields: "finish_ticket_internal" | "penalize_remote_ticket" | "staff_ticket_json"
                  Insert: {
                    "appointment_id"?: string | null,"branch_id": string,"called_at"?: string | null,"counter_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"customer_user_id"?: string | null,"delay_count"?: number,"display_code": string,"finished_at"?: string | null,"id"?: string,"is_remote"?: boolean,"missed_calls"?: number,"number": number,"on_my_way_at"?: string | null,"organization_id": string,"preferred_counter_id"?: string | null,"presence_confirmed_at"?: string | null,"priority_level"?: number,"priority_reason"?: Database["public"]['Enums']["priority_reason"] | null,"public_token"?: string | null,"rated_at"?: string | null,"rating"?: number | null,"rating_comment"?: string | null,"recall_count"?: number,"recalled_at"?: string | null,"remote_travel_seconds"?: number | null,"service_day": string,"service_id": string,"serving_started_at"?: string | null,"sort_key": number,"source": Database["public"]['Enums']["ticket_source"],"status"?: Database["public"]['Enums']["ticket_status"],"transferred_from_id"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "appointment_id"?: string | null,"branch_id"?: string,"called_at"?: string | null,"counter_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"customer_user_id"?: string | null,"delay_count"?: number,"display_code"?: string,"finished_at"?: string | null,"id"?: string,"is_remote"?: boolean,"missed_calls"?: number,"number"?: number,"on_my_way_at"?: string | null,"organization_id"?: string,"preferred_counter_id"?: string | null,"presence_confirmed_at"?: string | null,"priority_level"?: number,"priority_reason"?: Database["public"]['Enums']["priority_reason"] | null,"public_token"?: string | null,"rated_at"?: string | null,"rating"?: number | null,"rating_comment"?: string | null,"recall_count"?: number,"recalled_at"?: string | null,"remote_travel_seconds"?: number | null,"service_day"?: string,"service_id"?: string,"serving_started_at"?: string | null,"sort_key"?: number,"source"?: Database["public"]['Enums']["ticket_source"],"status"?: Database["public"]['Enums']["ticket_status"],"transferred_from_id"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "tickets_appointment_fkey"
      columns: ["organization_id","appointment_id"]
isOneToOne: false
      referencedRelation: "appointments"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "tickets_organization_id_branch_id_fkey"
      columns: ["organization_id","branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "tickets_organization_id_counter_id_fkey"
      columns: ["organization_id","counter_id"]
isOneToOne: false
      referencedRelation: "counters"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "tickets_organization_id_preferred_counter_id_fkey"
      columns: ["organization_id","preferred_counter_id"]
isOneToOne: false
      referencedRelation: "counters"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "tickets_organization_id_service_id_fkey"
      columns: ["organization_id","service_id"]
isOneToOne: false
      referencedRelation: "services"
      referencedColumns: ["organization_id","id"]
    },{
      foreignKeyName: "tickets_transferred_from_id_fkey"
      columns: ["transferred_from_id"]
isOneToOne: false
      referencedRelation: "tickets"
      referencedColumns: ["id"]
    }
                  ]
                },"trial_claims": {
                  Row: {
                    "claimed_at": string,"organization_id": string | null,"phone_hash": string
                  }
                  ComputedFields: never
                  Insert: {
                    "claimed_at"?: string,"organization_id"?: string | null,"phone_hash": string
                  }
                  Update: {
                    "claimed_at"?: string,"organization_id"?: string | null,"phone_hash"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "trial_claims_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: true
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"trial_email_claims": {
                  Row: {
                    "claimed_at": string,"email_hash": string,"organization_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "claimed_at"?: string,"email_hash": string,"organization_id"?: string | null
                  }
                  Update: {
                    "claimed_at"?: string,"email_hash"?: string,"organization_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "trial_email_claims_organization_id_fkey"
      columns: ["organization_id"]
isOneToOne: false
      referencedRelation: "organizations"
      referencedColumns: ["id"]
    }
                  ]
                },"whatsapp_opt_outs": {
                  Row: {
                    "opted_out_at": string,"phone_hash": string
                  }
                  ComputedFields: never
                  Insert: {
                    "opted_out_at"?: string,"phone_hash": string
                  }
                  Update: {
                    "opted_out_at"?: string,"phone_hash"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "accept_appointment_request":
{ Args: { "p_practitioner": string,"p_request": string,"p_starts_at": string }; Returns: Json
                           },
"accept_appointment_request_core":
{ Args: { "p_practitioner": string,"p_request": string,"p_starts_at": string }; Returns: Json
                           },
"accept_invitation":
{ Args: { "p_token": string }; Returns: string
                           },
"active_discount":
{ Args: { "p_org": string }; Returns: {
              "code": string | null,
"created_at": string,
"created_by": string | null,
"expires_at": string | null,
"id": string,
"kind": string,
"organization_id": string | null,
"reason": string | null,
"remaining_invoices": number,
"value": number
            }
                          SetofOptions: {
        from: "*"
        to: "discounts"
        isOneToOne: true
        isSetofReturn: false
      } },
"ad_candidates":
{ Args: { "p_at"?: string,"p_branch": string,"p_surface": Database["public"]['Enums']["ad_surface"] }; Returns: {
              "advertiser": string,"campaign_id": string,"creative_id": string,"cta_url": string,"duration_seconds": number,"headline": string,"kind": Database["public"]['Enums']["ad_creative_kind"],"offer_text": string,"package_code": string,"storage_path": string,"weight": number
            }[]
                           },
"ad_candidates_json":
{ Args: { "p_branch": string,"p_surface": Database["public"]['Enums']["ad_surface"] }; Returns: Json
                           },
"ad_file_size":
{ Args: { "p_path": string }; Returns: number
                           },
"ad_target_cities":
{ Args: Record<PropertyKey, never>; Returns: (string)[]
                           },
"ad_weighted_draw":
{ Args: { "p_candidates": Json,"p_count": number }; Returns: (string)[]
                           },
"add_advertiser_cashier":
{ Args: { "p_advertiser": string,"p_email": string }; Returns: string
                           },
"admin_apply_discount":
{ Args: { "p_invoices": number,"p_kind": string,"p_org": string,"p_reason": string,"p_value": number }; Returns: string
                           },
"admin_cancel_manual_payment":
{ Args: { "p_manual": string,"p_reason": string }; Returns: undefined
                           },
"admin_change_plan":
{ Args: { "p_plan": string,"p_reason": string,"p_subscription": string }; Returns: undefined
                           },
"admin_console_overview":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"admin_console_subscriptions":
{ Args: { "p_query"?: string,"p_status"?: string }; Returns: Json
                           },
"admin_create_organization":
{ Args: { "p_fields": Json }; Returns: Json
                           },
"admin_grant_days":
{ Args: { "p_days": number,"p_reason": string,"p_subscription": string }; Returns: Json
                           },
"admin_record_manual_payment":
{ Args: { "p_fields": Json,"p_invoice": string }; Returns: Json
                           },
"admin_reset_mfa":
{ Args: { "p_email": string,"p_reason": string }; Returns: number
                           },
"admin_revenue":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"admin_save_quota_pack":
{ Args: { "p_fields": Json,"p_pack": string }; Returns: string
                           },
"admin_set_campaign_paused":
{ Args: { "p_campaign": string,"p_paused": boolean,"p_reason": string }; Returns: undefined
                           },
"admin_set_limits":
{ Args: { "p_limits": Json,"p_reason": string,"p_subscription": string }; Returns: undefined
                           },
"admin_set_security_alert_email":
{ Args: { "p_email": string }; Returns: undefined
                           },
"admin_set_suspension":
{ Args: { "p_org": string,"p_reason": string,"p_suspended": boolean }; Returns: undefined
                           },
"admin_subscription_detail":
{ Args: { "p_subscription": string }; Returns: Json
                           },
"admin_subscription_view":
{ Args: { "p_subscription": string }; Returns: Json
                           },
"admin_subscriptions":
{ Args: { "p_query"?: string,"p_status"?: string }; Returns: Json
                           },
"admin_update_ad_package":
{ Args: { "p_code": string,"p_fields": Json }; Returns: undefined
                           },
"admin_update_plan":
{ Args: { "p_fields": Json,"p_plan": string }; Returns: undefined
                           },
"admin_update_settings":
{ Args: { "p_fields": Json }; Returns: undefined
                           },
"admin_upsert_ad_sector":
{ Args: { "p_active": boolean,"p_code": string,"p_name": string,"p_name_en": string,"p_requires_visa": boolean }; Returns: undefined
                           },
"admin_void_invoice":
{ Args: { "p_invoice": string,"p_reason": string }; Returns: Json
                           },
"admit_ticket":
{ Args: { "p_client_op_id"?: string,"p_ticket": string }; Returns: Json
                           },
"advertiser_cashiers":
{ Args: { "p_advertiser": string }; Returns: Json
                           },
"app_ad":
{ Args: { "p_ticket_token": string }; Returns: Json
                           },
"apply_pending_transitions":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"apply_quota_extension":
{ Args: { "p_invoice": string }; Returns: undefined
                           },
"apply_subscription_status":
{ Args: { "p_status": Database["public"]['Enums']["subscription_status"],"p_sub": string }; Returns: undefined
                           },
"appointment_json":
{ Args: { "p_appointment": string }; Returns: Json
                           },
"appointment_notification_view":
{ Args: { "p_appointment": string }; Returns: Json
                           },
"assert_branch_staff":
{ Args: { "p_branch": string }; Returns: string
                           },
"assert_can_issue":
{ Args: { "p_check_hours": boolean,"p_priority_reason": Database["public"]['Enums']["priority_reason"],"p_service": string }; Returns: {
              "active": boolean,
"allow_priority": boolean,
"allow_remote": boolean,
"branch_id": string,
"color": string,
"created_at": string,
"default_service_seconds": number,
"description": string | null,
"id": string,
"max_daily_tickets": number | null,
"name": string,
"name_en": string | null,
"organization_id": string,
"prefix": string,
"sort_order": number,
"specialty_id": string | null,
"updated_at": string
            }
                          SetofOptions: {
        from: "*"
        to: "services"
        isOneToOne: true
        isSetofReturn: false
      } },
"assert_customer_name":
{ Args: { "p_branch": string,"p_name": string }; Returns: undefined
                           },
"assert_feature":
{ Args: { "p_feature": string,"p_org": string }; Returns: undefined
                           },
"assert_mfa":
{ Args: { "p_org": string,"p_recent"?: boolean }; Returns: undefined
                           },
"assert_org_admin":
{ Args: { "p_org": string }; Returns: undefined
                           },
"assert_platform_admin":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"assert_request_allowed":
{ Args: { "p_branch": string,"p_exclude": string,"p_key": string,"p_slot": string }; Returns: undefined
                           },
"assert_requests_open":
{ Args: { "p_branch": string }; Returns: {
              "almost_turn_threshold": number,
"appointment_early_minutes": number,
"appointment_late_grace_minutes": number,
"appointment_mode": string,
"appointment_no_show_minutes": number,
"appointment_request_days": number,
"appointment_request_max_pending": number,
"appointment_requests_enabled": boolean,
"appointment_walkin_ratio": number,
"auto_no_show_enabled": boolean,
"branch_id": string,
"customer_name_extra": string,
"customer_name_mode": string,
"max_active_tickets_per_customer": number,
"no_show_grace_seconds": number,
"no_show_move_back_places": number,
"organization_id": string,
"priorities_enabled": boolean,
"public_listing_enabled": boolean,
"rating_enabled": boolean,
"remote_confirm_threshold": number,
"remote_leave_margin_minutes": number,
"remote_max_delays": number,
"remote_max_distance_km": number | null,
"remote_penalty_places": number,
"remote_presence_tv_only": boolean,
"remote_tickets_enabled": boolean,
"remote_travel_kmh": number,
"updated_at": string
            }
                          SetofOptions: {
        from: "*"
        to: "branch_settings"
        isOneToOne: true
        isSetofReturn: false
      } },
"assert_stats_access":
{ Args: { "p_branch": string,"p_org": string }; Returns: undefined
                           },
"audit":
{ Args: { "p_action": string,"p_diff"?: Json,"p_entity_id": string,"p_entity_type": string,"p_ip_hash"?: string,"p_org": string }; Returns: undefined
                           },
"available_slots":
{ Args: { "p_days"?: number,"p_from": string,"p_practitioner": string }; Returns: Json
                           },
"billable_branches":
{ Args: { "p_org": string }; Returns: number
                           },
"billing_checkout":
{ Args: { "p_org": string,"p_period": Database["public"]['Enums']["billing_period"],"p_plan": string }; Returns: Json
                           },
"billing_daily":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"billing_overview":
{ Args: { "p_org": string }; Returns: Json
                           },
"book_appointment":
{ Args: { "p_consent"?: boolean,"p_customer_age"?: number,"p_customer_file_number"?: string,"p_customer_label"?: string,"p_locale"?: string,"p_phone_e164"?: string,"p_practitioner": string,"p_rescheduled_from"?: string,"p_starts_at": string }; Returns: Json
                           },
"branch_board":
{ Args: { "p_branch": string }; Returns: Json
                           },
"branch_is_open":
{ Args: { "p_at"?: string,"p_branch": string }; Returns: boolean
                           },
"branch_public":
{ Args: { "p_branch": string }; Returns: Json
                           },
"branch_service_day":
{ Args: { "p_branch": string }; Returns: string
                           },
"branch_summary":
{ Args: { "p_branch": string,"p_distance_m": number }; Returns: Json
                           },
"broadcast":
{ Args: { "p_event": string,"p_payload": Json,"p_private": boolean,"p_topic": string }; Returns: undefined
                           },
"broadcast_branch":
{ Args: { "p_branch": string }; Returns: undefined
                           },
"broadcast_practitioner_tickets":
{ Args: { "p_practitioner": string }; Returns: undefined
                           },
"call_next":
{ Args: { "p_client_op_id"?: string,"p_counter": string,"p_finish_current"?: boolean }; Returns: Json
                           },
"call_ticket":
{ Args: { "p_client_op_id"?: string,"p_counter": string,"p_finish_current"?: boolean,"p_ticket": string }; Returns: Json
                           },
"call_ticket_internal":
{ Args: { "p_counter": string,"p_ticket": Omit<Database["public"]['Tables']["tickets"]['Row'], Database["public"]['Tables']["tickets"]['ComputedFields']> }; Returns: Json
                           },
"campaign_branch_list":
{ Args: { "p_campaign": string }; Returns: Json
                           },
"campaign_branch_options":
{ Args: { "p_campaign": string }; Returns: Json
                           },
"campaign_checkout":
{ Args: { "p_campaign": string }; Returns: Json
                           },
"campaign_eligible_branches":
{ Args: { "p_campaign": string }; Returns: string[]
                           },
"campaign_stats":
{ Args: { "p_campaign": string }; Returns: Json
                           },
"can_access_branch":
{ Args: { "p_branch": string,"p_org": string,"p_roles"?: (Database["public"]['Enums']["member_role"])[] }; Returns: boolean
                           },
"can_access_branch_topic":
{ Args: { "p_topic": string }; Returns: boolean
                           },
"can_manage_branch":
{ Args: { "p_branch": string,"p_org": string }; Returns: boolean
                           },
"can_manage_member":
{ Args: { "p_branch": string,"p_org": string,"p_role": Database["public"]['Enums']["member_role"] }; Returns: boolean
                           },
"can_read_ad_document":
{ Args: { "p_name": string }; Returns: boolean
                           },
"can_view_campaign":
{ Args: { "p_campaign": string }; Returns: boolean
                           },
"can_write_ad_file":
{ Args: { "p_name": string }; Returns: boolean
                           },
"can_write_branch_photo":
{ Args: { "p_name": string }; Returns: boolean
                           },
"cancel_appointment":
{ Args: { "p_appointment": string,"p_reason"?: string }; Returns: Json
                           },
"cancel_appointment_reminders":
{ Args: { "p_appointment": string }; Returns: undefined
                           },
"cancel_my_appointment_request":
{ Args: { "p_token": string }; Returns: Json
                           },
"cancel_my_ticket":
{ Args: { "p_token": string }; Returns: Json
                           },
"cancel_ticket":
{ Args: { "p_client_op_id"?: string,"p_ticket": string }; Returns: Json
                           },
"check_in_appointment":
{ Args: { "p_appointment": string }; Returns: Json
                           },
"check_in_appointment_core":
{ Args: { "p_appointment": string }; Returns: Json
                           },
"check_rate_limit":
{ Args: { "p_key": string,"p_max": number,"p_window": string }; Returns: boolean
                           },
"claim_account_messages":
{ Args: { "p_limit"?: number }; Returns: {
              "attempt": number,
"channel": string,
"created_at": string,
"dedupe_key": string,
"error": string | null,
"id": string,
"kind": string,
"locale": string,
"next_attempt_at": string,
"organization_id": string | null,
"payload": NonNullable<Json>,
"sent_at": string | null,
"status": string,
"to_email": string | null,
"to_phone": string | null,
"updated_at": string
            }[]
                          SetofOptions: {
        from: "*"
        to: "account_messages"
        isOneToOne: false
        isSetofReturn: true
      } },
"claim_notification_jobs":
{ Args: { "p_limit"?: number }; Returns: Json
                           },
"claim_security_alerts":
{ Args: { "p_limit"?: number }; Returns: {
              "attempt": number,
"created_at": string,
"dedupe_key": string,
"detail": NonNullable<Json>,
"id": string,
"kind": string,
"last_error": string | null,
"locale": string,
"next_attempt_at": string,
"organization_id": string | null,
"status": string,
"to_email": string,
"updated_at": string,
"user_id": string | null
            }[]
                          SetofOptions: {
        from: "*"
        to: "security_alerts"
        isOneToOne: false
        isSetofReturn: true
      } },
"clear_phone_code":
{ Args: { "p_verification": string }; Returns: undefined
                           },
"clear_request_codes":
{ Args: { "p_request": string }; Returns: undefined
                           },
"client_op_replay":
{ Args: { "p_op": string }; Returns: Json
                           },
"client_op_save":
{ Args: { "p_name": string,"p_op": string,"p_result": Json }; Returns: undefined
                           },
"close_counter":
{ Args: { "p_counter": string }; Returns: Json
                           },
"complete_account_message":
{ Args: { "p_error"?: string,"p_message": string,"p_retry_in_seconds"?: number,"p_status": string }; Returns: undefined
                           },
"complete_notification_job":
{ Args: { "p_error"?: string,"p_job": string,"p_payload"?: Json,"p_provider_message_id"?: string,"p_retry_in_seconds"?: number,"p_status": Database["public"]['Enums']["job_status"],"p_template_name"?: string }; Returns: undefined
                           },
"complete_security_alert":
{ Args: { "p_alert": string,"p_error"?: string,"p_retry_in_seconds"?: number,"p_status": string }; Returns: undefined
                           },
"compute_branch_stats":
{ Args: { "p_branch": string,"p_day": string }; Returns: {
              "appointment": number,
"branch_id": string,
"cancelled": number,
"day": string,
"hourly": (number)[],
"issued": number,
"max_wait_seconds": number,
"no_show": number,
"organization_id": string,
"rating_count": number,
"rating_sum": number,
"remote": number,
"served": number,
"service_count": number,
"service_id": string,
"service_seconds_sum": number,
"transferred": number,
"updated_at": string,
"wait_count": number,
"wait_seconds_sum": number
            }[]
                          SetofOptions: {
        from: "*"
        to: "daily_branch_stats"
        isOneToOne: false
        isSetofReturn: true
      } },
"compute_counter_stats":
{ Args: { "p_branch": string,"p_day": string }; Returns: {
              "branch_id": string,
"called": number,
"counter_id": string,
"day": string,
"no_show": number,
"open_seconds": number,
"organization_id": string,
"pause_seconds": number,
"practitioner_id": string | null,
"rating_count": number,
"rating_sum": number,
"served": number,
"service_count": number,
"service_seconds_sum": number,
"updated_at": string
            }[]
                          SetofOptions: {
        from: "*"
        to: "daily_counter_stats"
        isOneToOne: false
        isSetofReturn: true
      } },
"configure_notification_dispatch":
{ Args: { "p_secret": string,"p_url": string }; Returns: undefined
                           },
"confirm_payment":
{ Args: { "p_external_id": string,"p_failure"?: string,"p_provider_ref"?: string,"p_raw"?: Json,"p_status": Database["public"]['Enums']["payment_status"] }; Returns: Json
                           },
"confirm_presence":
{ Args: { "p_entry_code": string,"p_token": string }; Returns: Json
                           },
"count_messaging_usage":
{ Args: { "p_channel": Database["public"]['Enums']["notif_channel"],"p_org": string }; Returns: undefined
                           },
"coupon_view":
{ Args: { "p_qr_token": string }; Returns: Json
                           },
"create_advertiser":
{ Args: { "p_city": string,"p_name": string,"p_phone": string,"p_sector": string }; Returns: string
                           },
"create_appointment_request":
{ Args: { "p_branch": string,"p_channel"?: string,"p_customer": string,"p_customer_age"?: number,"p_customer_file_number"?: string,"p_day": string,"p_email"?: string,"p_label": string,"p_locale": string,"p_period": string,"p_phone_e164": string,"p_practitioner": string,"p_service": string,"p_starts_at": string }; Returns: Json
                           },
"create_branch":
{ Args: { "p_address"?: string,"p_city"?: string,"p_lat"?: number,"p_lng"?: number,"p_name": string,"p_org": string,"p_phone_e164"?: string }; Returns: string
                           },
"create_invitation":
{ Args: { "p_branch"?: string,"p_email"?: string,"p_org": string,"p_phone_e164"?: string,"p_role": Database["public"]['Enums']["member_role"] }; Returns: string
                           },
"create_organization":
{ Args: { "p_data_retention_days"?: number,"p_default_locale"?: string,"p_name": string,"p_slug": string,"p_type": Database["public"]['Enums']["org_type"] }; Returns: string
                           },
"create_pay_link":
{ Args: { "p_invoice": string }; Returns: string
                           },
"customer_identity_rules":
{ Args: { "p_branch": string }; Returns: Json
                           },
"daily_wait_series":
{ Args: { "p_branch": string,"p_from": string,"p_org": string,"p_to": string }; Returns: Json
                           },
"dashboard_stats":
{ Args: { "p_branch": string,"p_compare_from"?: string,"p_compare_to"?: string,"p_from": string,"p_org": string,"p_to": string }; Returns: Json
                           },
"declare_practitioner_absence":
{ Args: { "p_kind": Database["public"]['Enums']["absence_kind"],"p_practitioner": string,"p_reason"?: string,"p_until"?: string }; Returns: Json
                           },
"decline_appointment_request":
{ Args: { "p_reason"?: string,"p_request": string }; Returns: Json
                           },
"delete_creative":
{ Args: { "p_creative": string }; Returns: undefined
                           },
"delete_game_skin":
{ Args: { "p_campaign": string }; Returns: undefined
                           },
"delete_quiz":
{ Args: { "p_campaign": string }; Returns: undefined
                           },
"disable_push_contact":
{ Args: { "p_contact": string }; Returns: undefined
                           },
"douala_today":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"effective_duration_seconds":
{ Args: { "p_default": number,"p_ewma": number,"p_samples": number }; Returns: number
                           },
"email_fingerprint":
{ Args: { "p_email": string }; Returns: string
                           },
"end_house_campaign":
{ Args: { "p_campaign": string }; Returns: undefined
                           },
"end_practitioner_absence":
{ Args: { "p_absence": string }; Returns: Json
                           },
"enqueue_account_message":
{ Args: { "p_dedupe": string,"p_email": string,"p_kind": string,"p_locale": string,"p_org": string,"p_payload": Json,"p_phone": string }; Returns: number
                           },
"enqueue_almost_your_turn":
{ Args: { "p_service": string }; Returns: undefined
                           },
"enqueue_appointment_notification":
{ Args: { "p_appointment": string,"p_at"?: string,"p_dedupe": string,"p_event": Database["public"]['Enums']["notif_event"] }; Returns: number
                           },
"enqueue_remote_notices":
{ Args: { "p_service"?: string }; Returns: number
                           },
"enqueue_ticket_notification":
{ Args: { "p_dedupe": string,"p_event": Database["public"]['Enums']["notif_event"],"p_payload"?: Json,"p_status"?: Database["public"]['Enums']["job_status"],"p_ticket": string }; Returns: number
                           },
"ensure_ad_event_partitions":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"estimate_wait_seconds":
{ Args: { "p_ahead": number,"p_busy": (number)[],"p_durations": (number)[] }; Returns: number
                           },
"expire_stale_tickets":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"extension_checkout":
{ Args: { "p_org": string,"p_pack": string }; Returns: Json
                           },
"fair_pick":
{ Args: { "p_candidates": Json,"p_early": number,"p_mode": string,"p_now": string,"p_ratio": number,"p_since": number }; Returns: string
                           },
"finish_quiz":
{ Args: { "p_answers": (number)[],"p_play": string,"p_ticket_token": string }; Returns: Json
                           },
"finish_sky_catch":
{ Args: { "p_interstitials": number,"p_levels": number,"p_play": string,"p_score": number,"p_ticket_token": string }; Returns: Json
                           },
"finish_ticket":
{ Args: { "p_client_op_id"?: string,"p_ticket": string }; Returns: Json
                           },
"finish_ticket_internal":
{ Args: { "p_ticket": Omit<Database["public"]['Tables']["tickets"]['Row'], Database["public"]['Tables']["tickets"]['ComputedFields']> }; Returns: {
              "appointment_id": string | null,
"branch_id": string,
"called_at": string | null,
"counter_id": string | null,
"created_at": string,
"created_by": string | null,
"customer_user_id": string | null,
"delay_count": number,
"display_code": string,
"finished_at": string | null,
"id": string,
"is_remote": boolean,
"missed_calls": number,
"number": number,
"on_my_way_at": string | null,
"organization_id": string,
"preferred_counter_id": string | null,
"presence_confirmed_at": string | null,
"priority_level": number,
"priority_reason": Database["public"]['Enums']["priority_reason"] | null,
"public_token": string | null,
"rated_at": string | null,
"rating": number | null,
"rating_comment": string | null,
"recall_count": number,
"recalled_at": string | null,
"remote_travel_seconds": number | null,
"service_day": string,
"service_id": string,
"serving_started_at": string | null,
"sort_key": number,
"source": Database["public"]['Enums']["ticket_source"],
"status": Database["public"]['Enums']["ticket_status"],
"transferred_from_id": string | null,
"updated_at": string
            }
                          SetofOptions: {
        from: "tickets"
        to: "tickets"
        isOneToOne: true
        isSetofReturn: false
      } },
"game_session":
{ Args: { "p_ticket_token": string }; Returns: Json
                           },
"games_available":
{ Args: { "p_ticket_token": string }; Returns: Json
                           },
"get_appointment_request":
{ Args: { "p_token": string }; Returns: Json
                           },
"get_branch_board":
{ Args: { "p_branch": string }; Returns: Json
                           },
"get_invitation":
{ Args: { "p_token": string }; Returns: {
              "email_hint": string,"expires_at": string,"organization_name": string,"role": Database["public"]['Enums']["member_role"],"state": string
            }[]
                           },
"get_ticket":
{ Args: { "p_token": string }; Returns: Json
                           },
"handle_missed_call":
{ Args: { "p_ticket": string }; Returns: string
                           },
"handle_ticket_help":
{ Args: { "p_request": string }; Returns: undefined
                           },
"has_mfa_factor":
{ Args: { "p_user": string }; Returns: boolean
                           },
"has_org_role":
{ Args: { "p_org": string,"p_roles"?: (Database["public"]['Enums']["member_role"])[] }; Returns: boolean
                           },
"insert_ticket":
{ Args: { "p_created_by": string,"p_customer": string,"p_priority_reason": Database["public"]['Enums']["priority_reason"],"p_public_token"?: string,"p_service": string,"p_sort_key"?: number,"p_source": Database["public"]['Enums']["ticket_source"],"p_transferred_from"?: string }; Returns: {
              "appointment_id": string | null,
"branch_id": string,
"called_at": string | null,
"counter_id": string | null,
"created_at": string,
"created_by": string | null,
"customer_user_id": string | null,
"delay_count": number,
"display_code": string,
"finished_at": string | null,
"id": string,
"is_remote": boolean,
"missed_calls": number,
"number": number,
"on_my_way_at": string | null,
"organization_id": string,
"preferred_counter_id": string | null,
"presence_confirmed_at": string | null,
"priority_level": number,
"priority_reason": Database["public"]['Enums']["priority_reason"] | null,
"public_token": string | null,
"rated_at": string | null,
"rating": number | null,
"rating_comment": string | null,
"recall_count": number,
"recalled_at": string | null,
"remote_travel_seconds": number | null,
"service_day": string,
"service_id": string,
"serving_started_at": string | null,
"sort_key": number,
"source": Database["public"]['Enums']["ticket_source"],
"status": Database["public"]['Enums']["ticket_status"],
"transferred_from_id": string | null,
"updated_at": string
            }
                          SetofOptions: {
        from: "*"
        to: "tickets"
        isOneToOne: true
        isSetofReturn: false
      } },
"invoice_document":
{ Args: { "p_invoice": string }; Returns: Json
                           },
"invoice_price_current":
{ Args: { "p_invoice": string }; Returns: boolean
                           },
"is_admin_account":
{ Args: { "p_user": string }; Returns: boolean
                           },
"is_advertiser_member":
{ Args: { "p_advertiser": string,"p_roles"?: (string)[] }; Returns: boolean
                           },
"is_anonymous":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_platform_admin":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"is_privileged_context":
{ Args: Record<PropertyKey, never>; Returns: boolean
                           },
"issue_campaign_invoice":
{ Args: { "p_campaign": string }; Returns: {
              "advertiser_id": string | null,
"billing_period": Database["public"]['Enums']["billing_period"],
"buyer_snapshot": NonNullable<Json>,
"campaign_id": string | null,
"discount_xaf": number,
"due_at": string,
"id": string,
"issued_at": string,
"kind": string,
"lines": NonNullable<Json>,
"number": string,
"organization_id": string | null,
"paid_at": string | null,
"paid_channel": Database["public"]['Enums']["payment_channel"] | null,
"period_end": string,
"period_start": string,
"plan_id": string | null,
"quota_pack_id": string | null,
"seller_snapshot": NonNullable<Json>,
"status": Database["public"]['Enums']["invoice_status"],
"subscription_id": string | null,
"subtotal_xaf": number,
"tax_xaf": number,
"total_xaf": number,
"vat_rate": number,
"void_reason": string | null
            }
                          SetofOptions: {
        from: "*"
        to: "invoices"
        isOneToOne: true
        isSetofReturn: false
      } },
"issue_coupon":
{ Args: { "p_branch": string,"p_campaign": string,"p_game_play": string,"p_max": number,"p_quiz_play": string,"p_reward": string,"p_reward_en": string,"p_ticket": string,"p_validity": number }; Returns: Json
                           },
"issue_invoice":
{ Args: { "p_period"?: Database["public"]['Enums']["billing_period"],"p_plan"?: string,"p_subscription": string }; Returns: {
              "advertiser_id": string | null,
"billing_period": Database["public"]['Enums']["billing_period"],
"buyer_snapshot": NonNullable<Json>,
"campaign_id": string | null,
"discount_xaf": number,
"due_at": string,
"id": string,
"issued_at": string,
"kind": string,
"lines": NonNullable<Json>,
"number": string,
"organization_id": string | null,
"paid_at": string | null,
"paid_channel": Database["public"]['Enums']["payment_channel"] | null,
"period_end": string,
"period_start": string,
"plan_id": string | null,
"quota_pack_id": string | null,
"seller_snapshot": NonNullable<Json>,
"status": Database["public"]['Enums']["invoice_status"],
"subscription_id": string | null,
"subtotal_xaf": number,
"tax_xaf": number,
"total_xaf": number,
"vat_rate": number,
"void_reason": string | null
            }
                          SetofOptions: {
        from: "*"
        to: "invoices"
        isOneToOne: true
        isSetofReturn: false
      } },
"issue_qr_code":
{ Args: { "p_branch": string,"p_service"?: string }; Returns: {
              "active": boolean,
"branch_id": string,
"created_at": string,
"created_by": string | null,
"id": string,
"organization_id": string,
"revoked_at": string | null,
"service_id": string | null,
"short_code": string,
"token": string
            }
                          SetofOptions: {
        from: "*"
        to: "qr_codes"
        isOneToOne: true
        isSetofReturn: false
      } },
"issue_request_code":
{ Args: { "p_request": string }; Returns: undefined
                           },
"jsonb_row_diff":
{ Args: { "p_new": Json,"p_old": Json }; Returns: Json
                           },
"kick_notification_dispatch":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"list_appointment_requests":
{ Args: { "p_branch": string,"p_pending"?: boolean }; Returns: Json
                           },
"list_appointments":
{ Args: { "p_branch": string,"p_from": string,"p_practitioner"?: string,"p_to": string }; Returns: Json
                           },
"list_org_members":
{ Args: { "p_org": string }; Returns: {
              "active": boolean,"branch_id": string,"created_at": string,"email": string,"full_name": string,"membership_id": string,"role": Database["public"]['Enums']["member_role"],"user_id": string
            }[]
                           },
"lock_appointment":
{ Args: { "p_allowed": (Database["public"]['Enums']["appointment_status"])[],"p_appointment": string }; Returns: {
              "booked_by": string | null,
"branch_id": string,
"cancel_reason": string | null,
"checked_in_at": string | null,
"created_at": string,
"customer_age": number | null,
"customer_file_number": string | null,
"customer_label": string | null,
"email": string | null,
"ends_at": string,
"id": string,
"locale": string,
"organization_id": string,
"phone_e164": string | null,
"practitioner_id": string,
"rescheduled_from_id": string | null,
"service_id": string,
"starts_at": string,
"status": Database["public"]['Enums']["appointment_status"],
"ticket_id": string | null,
"updated_at": string
            }
                          SetofOptions: {
        from: "*"
        to: "appointments"
        isOneToOne: true
        isSetofReturn: false
      } },
"lock_campaign_for_edit":
{ Args: { "p_campaign": string }; Returns: {
              "advertiser_id": string | null,
"chosen_branches": (string)[],
"created_at": string,
"created_by": string | null,
"ends_on": string,
"health_visa_document_path": string | null,
"health_visa_number": string | null,
"id": string,
"moderation_note": string | null,
"name": string,
"organization_id": string | null,
"package_code": string,
"paid_at": string | null,
"price_xaf": number,
"reviewed_at": string | null,
"reviewed_by": string | null,
"sector": string,
"starts_on": string,
"status": Database["public"]['Enums']["campaign_status"],
"submitted_at": string | null,
"surfaces": (Database["public"]['Enums']["ad_surface"])[],
"target_cities": (string)[],
"target_org_types": (Database["public"]['Enums']["org_type"])[],
"updated_at": string
            }
                          SetofOptions: {
        from: "*"
        to: "ad_campaigns"
        isOneToOne: true
        isSetofReturn: false
      } },
"lock_counter_for_call":
{ Args: { "p_counter": string,"p_finish_current": boolean }; Returns: {
              "active": boolean,
"branch_id": string,
"created_at": string,
"current_agent_id": string | null,
"default_practitioner_id": string | null,
"fairness_day": string | null,
"fairness_walkins": number | null,
"id": string,
"kind": Database["public"]['Enums']["counter_kind"],
"label": string | null,
"number": number,
"organization_id": string,
"sort_order": number,
"status": Database["public"]['Enums']["counter_status"],
"status_changed_at": string,
"updated_at": string
            }
                          SetofOptions: {
        from: "*"
        to: "counters"
        isOneToOne: true
        isSetofReturn: false
      } },
"lock_pending_request":
{ Args: { "p_request": string }; Returns: {
              "appointment_id": string | null,
"branch_id": string,
"code_attempts": number,
"code_expires_at": string | null,
"code_hash": string | null,
"codes_sent": number,
"created_at": string,
"customer_age": number | null,
"customer_file_number": string | null,
"customer_label": string | null,
"customer_user_id": string | null,
"decline_reason": string | null,
"email": string | null,
"handled_at": string | null,
"handled_by": string | null,
"id": string,
"locale": string,
"organization_id": string,
"phone_e164": string | null,
"practitioner_id": string | null,
"preferred_day": string | null,
"preferred_period": string | null,
"preferred_starts_at": string | null,
"public_token": string,
"requester_key": string | null,
"service_id": string,
"status": Database["public"]['Enums']["appointment_request_status"],
"updated_at": string,
"verified_at": string | null,
"verify_channel": string
            }
                          SetofOptions: {
        from: "*"
        to: "appointment_requests"
        isOneToOne: true
        isSetofReturn: false
      } },
"lock_remote_ticket":
{ Args: { "p_token": string }; Returns: {
              "appointment_id": string | null,
"branch_id": string,
"called_at": string | null,
"counter_id": string | null,
"created_at": string,
"created_by": string | null,
"customer_user_id": string | null,
"delay_count": number,
"display_code": string,
"finished_at": string | null,
"id": string,
"is_remote": boolean,
"missed_calls": number,
"number": number,
"on_my_way_at": string | null,
"organization_id": string,
"preferred_counter_id": string | null,
"presence_confirmed_at": string | null,
"priority_level": number,
"priority_reason": Database["public"]['Enums']["priority_reason"] | null,
"public_token": string | null,
"rated_at": string | null,
"rating": number | null,
"rating_comment": string | null,
"recall_count": number,
"recalled_at": string | null,
"remote_travel_seconds": number | null,
"service_day": string,
"service_id": string,
"serving_started_at": string | null,
"sort_key": number,
"source": Database["public"]['Enums']["ticket_source"],
"status": Database["public"]['Enums']["ticket_status"],
"transferred_from_id": string | null,
"updated_at": string
            }
                          SetofOptions: {
        from: "*"
        to: "tickets"
        isOneToOne: true
        isSetofReturn: false
      } },
"lock_request_by_token":
{ Args: { "p_token": string }; Returns: {
              "appointment_id": string | null,
"branch_id": string,
"code_attempts": number,
"code_expires_at": string | null,
"code_hash": string | null,
"codes_sent": number,
"created_at": string,
"customer_age": number | null,
"customer_file_number": string | null,
"customer_label": string | null,
"customer_user_id": string | null,
"decline_reason": string | null,
"email": string | null,
"handled_at": string | null,
"handled_by": string | null,
"id": string,
"locale": string,
"organization_id": string,
"phone_e164": string | null,
"practitioner_id": string | null,
"preferred_day": string | null,
"preferred_period": string | null,
"preferred_starts_at": string | null,
"public_token": string,
"requester_key": string | null,
"service_id": string,
"status": Database["public"]['Enums']["appointment_request_status"],
"updated_at": string,
"verified_at": string | null,
"verify_channel": string
            }
                          SetofOptions: {
        from: "*"
        to: "appointment_requests"
        isOneToOne: true
        isSetofReturn: false
      } },
"lock_staff_ticket":
{ Args: { "p_allowed": (Database["public"]['Enums']["ticket_status"])[],"p_ticket": string }; Returns: {
              "appointment_id": string | null,
"branch_id": string,
"called_at": string | null,
"counter_id": string | null,
"created_at": string,
"created_by": string | null,
"customer_user_id": string | null,
"delay_count": number,
"display_code": string,
"finished_at": string | null,
"id": string,
"is_remote": boolean,
"missed_calls": number,
"number": number,
"on_my_way_at": string | null,
"organization_id": string,
"preferred_counter_id": string | null,
"presence_confirmed_at": string | null,
"priority_level": number,
"priority_reason": Database["public"]['Enums']["priority_reason"] | null,
"public_token": string | null,
"rated_at": string | null,
"rating": number | null,
"rating_comment": string | null,
"recall_count": number,
"recalled_at": string | null,
"remote_travel_seconds": number | null,
"service_day": string,
"service_id": string,
"serving_started_at": string | null,
"sort_key": number,
"source": Database["public"]['Enums']["ticket_source"],
"status": Database["public"]['Enums']["ticket_status"],
"transferred_from_id": string | null,
"updated_at": string
            }
                          SetofOptions: {
        from: "*"
        to: "tickets"
        isOneToOne: true
        isSetofReturn: false
      } },
"log_ticket_event":
{ Args: { "p_payload"?: Json,"p_ticket": Omit<Database["public"]['Tables']["tickets"]['Row'], Database["public"]['Tables']["tickets"]['ComputedFields']>,"p_type": string }; Returns: undefined
                           },
"mark_appointment_no_show":
{ Args: { "p_appointment": string }; Returns: Json
                           },
"mark_no_show":
{ Args: { "p_client_op_id"?: string,"p_ticket": string }; Returns: Json
                           },
"mask_email":
{ Args: { "p_email": string }; Returns: string
                           },
"mask_phone":
{ Args: { "p_phone": string }; Returns: string
                           },
"mfa_required_for":
{ Args: { "p_org": string }; Returns: boolean
                           },
"mfa_verified_since":
{ Args: { "p_seconds": number }; Returns: boolean
                           },
"move_back_ticket":
{ Args: { "p_places": number,"p_ticket": string }; Returns: Json
                           },
"my_mfa_status":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"my_sessions":
{ Args: Record<PropertyKey, never>; Returns: {
              "created_at": string,"id": string,"is_current": boolean,"last_active_at": string,"user_agent": string
            }[]
                           },
"nearby_branches":
{ Args: { "p_lat"?: number,"p_limit"?: number,"p_lng"?: number,"p_query"?: string,"p_radius_km"?: number }; Returns: Json
                           },
"next_ticket_number":
{ Args: { "p_day": string,"p_service": string }; Returns: number
                           },
"normalize_customer_identity":
{ Args: { "p_age": number,"p_branch": string,"p_file_number": string,"p_name": string }; Returns: Record<string, unknown>
                           },
"notification_dispatch_tick":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"online_requests_open":
{ Args: { "p_org": string }; Returns: boolean
                           },
"online_tickets_open":
{ Args: { "p_org": string,"p_remote"?: boolean }; Returns: boolean
                           },
"open_counter":
{ Args: { "p_counter": string }; Returns: Json
                           },
"org_closing_time":
{ Args: { "p_org": string }; Returns: string
                           },
"org_entitlements":
{ Args: { "p_org": string }; Returns: Json
                           },
"org_has_open_branch":
{ Args: { "p_org": string }; Returns: boolean
                           },
"org_is_public":
{ Args: { "p_reason": string,"p_status": Database["public"]['Enums']["org_status"] }; Returns: boolean
                           },
"org_user_count":
{ Args: { "p_org": string }; Returns: number
                           },
"pair_display":
{ Args: { "p_branch": string,"p_code": string,"p_name": string,"p_service_ids"?: (string)[],"p_show_ads"?: boolean }; Returns: string
                           },
"pause_counter":
{ Args: { "p_counter": string }; Returns: Json
                           },
"pay_invoice_view":
{ Args: { "p_token": string }; Returns: Json
                           },
"payments_to_recheck":
{ Args: { "p_limit"?: number }; Returns: {
              "amount_xaf": number,
"channel": Database["public"]['Enums']["payment_channel"],
"confirmed_at": string | null,
"created_at": string,
"external_id": string,
"failure_reason": string | null,
"id": string,
"invoice_id": string,
"last_checked_at": string | null,
"msisdn_masked": string,
"provider": Database["public"]['Enums']["payment_provider"],
"provider_ref": string | null,
"raw": Json | null,
"status": Database["public"]['Enums']["payment_status"],
"updated_at": string
            }[]
                          SetofOptions: {
        from: "*"
        to: "payments"
        isOneToOne: false
        isSetofReturn: true
      } },
"penalize_remote_ticket":
{ Args: { "p_row": Omit<Database["public"]['Tables']["tickets"]['Row'], Database["public"]['Tables']["tickets"]['ComputedFields']> }; Returns: undefined
                           },
"phone_fingerprint":
{ Args: { "p_phone": string }; Returns: string
                           },
"pick_next_ticket":
{ Args: { "p_counter": string }; Returns: {
              "appointment_id": string | null,
"branch_id": string,
"called_at": string | null,
"counter_id": string | null,
"created_at": string,
"created_by": string | null,
"customer_user_id": string | null,
"delay_count": number,
"display_code": string,
"finished_at": string | null,
"id": string,
"is_remote": boolean,
"missed_calls": number,
"number": number,
"on_my_way_at": string | null,
"organization_id": string,
"preferred_counter_id": string | null,
"presence_confirmed_at": string | null,
"priority_level": number,
"priority_reason": Database["public"]['Enums']["priority_reason"] | null,
"public_token": string | null,
"rated_at": string | null,
"rating": number | null,
"rating_comment": string | null,
"recall_count": number,
"recalled_at": string | null,
"remote_travel_seconds": number | null,
"service_day": string,
"service_id": string,
"serving_started_at": string | null,
"sort_key": number,
"source": Database["public"]['Enums']["ticket_source"],
"status": Database["public"]['Enums']["ticket_status"],
"transferred_from_id": string | null,
"updated_at": string
            }
                          SetofOptions: {
        from: "*"
        to: "tickets"
        isOneToOne: true
        isSetofReturn: false
      } },
"practitioner_absence_now":
{ Args: { "p_practitioner": string }; Returns: {
              "branch_id": string,
"created_at": string,
"declared_by": string | null,
"ended_at": string | null,
"id": string,
"kind": Database["public"]['Enums']["absence_kind"],
"organization_id": string,
"practitioner_id": string,
"reason": string | null,
"starts_at": string,
"until": string | null
            }
                          SetofOptions: {
        from: "*"
        to: "practitioner_absences"
        isOneToOne: true
        isSetofReturn: false
      } },
"practitioner_counter":
{ Args: { "p_practitioner": string }; Returns: string
                           },
"practitioner_free_slots":
{ Args: { "p_days"?: number,"p_from": string,"p_practitioner": string }; Returns: {
              "ends_at": string,"service_id": string,"starts_at": string
            }[]
                           },
"practitioner_label":
{ Args: { "p_practitioner": string }; Returns: string
                           },
"practitioner_late_until":
{ Args: { "p_practitioner": string }; Returns: string
                           },
"presence_code":
{ Args: { "p_branch": string,"p_minute": number }; Returns: string
                           },
"presence_minute":
{ Args: { "p_at"?: string }; Returns: number
                           },
"purge_billing_personal_data":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"purge_inactive_anonymous_users":
{ Args: { "p_inactive_for"?: string }; Returns: number
                           },
"purge_personal_data":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"purge_rate_limits":
{ Args: Record<PropertyKey, never>; Returns: undefined
                           },
"quiz_bank_check":
{ Args: { "p_answer": number,"p_question": string,"p_ticket_token": string }; Returns: Json
                           },
"quiz_bank_draw":
{ Args: { "p_count"?: number,"p_exclude"?: (string)[],"p_ticket_token": string }; Returns: Json
                           },
"quota_item":
{ Args: { "p_base": number,"p_extra": number,"p_reached_on": string,"p_today": string,"p_used": number }; Returns: Json
                           },
"quota_progress":
{ Args: { "p_kind": string,"p_org": string }; Returns: undefined
                           },
"quota_status":
{ Args: { "p_org": string }; Returns: Json
                           },
"raise_security_alert":
{ Args: { "p_dedupe": string,"p_detail": Json,"p_kind": string,"p_notify_org_admins"?: boolean,"p_notify_user"?: boolean,"p_org": string,"p_user": string }; Returns: number
                           },
"random_string":
{ Args: { "p_alphabet": string,"p_length": number }; Returns: string
                           },
"rate_ticket":
{ Args: { "p_comment"?: string,"p_rating": number,"p_token": string }; Returns: Json
                           },
"recall_ticket":
{ Args: { "p_client_op_id"?: string,"p_ticket": string }; Returns: Json
                           },
"reception_create_ticket":
{ Args: { "p_client_op_id"?: string,"p_consent"?: boolean,"p_customer_age"?: number,"p_customer_file_number"?: string,"p_customer_name"?: string,"p_locale"?: string,"p_phone_e164"?: string,"p_practitioner"?: string,"p_priority_reason"?: Database["public"]['Enums']["priority_reason"],"p_service": string }; Returns: Json
                           },
"reception_create_ticket_core":
{ Args: { "p_client_op_id"?: string,"p_consent"?: boolean,"p_locale"?: string,"p_phone_e164"?: string,"p_practitioner"?: string,"p_priority_reason"?: Database["public"]['Enums']["priority_reason"],"p_service": string }; Returns: Json
                           },
"record_ad_events":
{ Args: { "p_branch": string,"p_display": string,"p_events": Json }; Returns: number
                           },
"record_display_ad_events":
{ Args: { "p_device_token": string,"p_events": Json }; Returns: number
                           },
"record_login_failure":
{ Args: { "p_email": string }; Returns: number
                           },
"record_service_duration":
{ Args: { "p_counter": string,"p_org": string,"p_seconds": number,"p_service": string }; Returns: undefined
                           },
"record_staff_login":
{ Args: { "p_device_id": string,"p_label"?: string }; Returns: boolean
                           },
"record_ticket_ad_events":
{ Args: { "p_events": Json,"p_ticket_token": string }; Returns: number
                           },
"record_webhook_event":
{ Args: { "p_event_id": string,"p_payload": Json,"p_provider": string }; Returns: boolean
                           },
"redeem_coupon":
{ Args: { "p_code": string,"p_confirm"?: boolean }; Returns: Json
                           },
"regenerate_qr_code":
{ Args: { "p_branch": string,"p_service"?: string }; Returns: {
              "active": boolean,
"branch_id": string,
"created_at": string,
"created_by": string | null,
"id": string,
"organization_id": string,
"revoked_at": string | null,
"service_id": string | null,
"short_code": string,
"token": string
            }
                          SetofOptions: {
        from: "*"
        to: "qr_codes"
        isOneToOne: true
        isSetofReturn: false
      } },
"register_push_contact":
{ Args: { "p_locale"?: string,"p_subscription": Json,"p_token": string }; Returns: Json
                           },
"register_request_push_contact":
{ Args: { "p_locale"?: string,"p_subscription": Json,"p_token": string }; Returns: Json
                           },
"reissue_invitation":
{ Args: { "p_invitation": string }; Returns: Json
                           },
"remote_travel_seconds":
{ Args: { "p_distance_m": number,"p_kmh": number }; Returns: number
                           },
"remove_advertiser_cashier":
{ Args: { "p_advertiser": string,"p_user": string }; Returns: undefined
                           },
"request_notification_view":
{ Args: { "p_request": string }; Returns: Json
                           },
"request_options":
{ Args: { "p_branch": string }; Returns: Json
                           },
"request_phone_code":
{ Args: { "p_locale"?: string,"p_phone": string,"p_user": string }; Returns: string
                           },
"request_signup_code":
{ Args: { "p_locale"?: string,"p_phone": string,"p_user": string }; Returns: Json
                           },
"request_slot_key":
{ Args: { "p_day": string,"p_period": string,"p_starts_at": string }; Returns: string
                           },
"request_staff_json":
{ Args: { "p_request": string }; Returns: Json
                           },
"request_ticket_help":
{ Args: { "p_token": string }; Returns: Json
                           },
"request_view":
{ Args: { "p_request": string }; Returns: Json
                           },
"reroute_counter":
{ Args: { "p_practitioner": string }; Returns: string
                           },
"reschedule_appointment":
{ Args: { "p_appointment": string,"p_practitioner"?: string,"p_starts_at": string }; Returns: Json
                           },
"resend_request_code":
{ Args: { "p_token": string }; Returns: Json
                           },
"resolve_entry":
{ Args: { "p_code": string }; Returns: Json
                           },
"review_campaign":
{ Args: { "p_approve": boolean,"p_campaign": string,"p_note": string }; Returns: Database["public"]['Enums']["campaign_status"]
                           },
"revoke_display":
{ Args: { "p_display": string }; Returns: undefined
                           },
"revoke_my_session":
{ Args: { "p_session": string }; Returns: boolean
                           },
"rollup_ad_stats":
{ Args: { "p_days"?: number }; Returns: number
                           },
"rollup_daily_stats":
{ Args: { "p_day"?: string }; Returns: number
                           },
"rollup_daily_stats_range":
{ Args: { "p_from": string,"p_to": string }; Returns: number
                           },
"save_campaign":
{ Args: { "p_advertiser": string,"p_campaign": string,"p_fields": Json,"p_organization": string }; Returns: string
                           },
"save_creative":
{ Args: { "p_campaign": string,"p_creative": string,"p_fields": Json }; Returns: string
                           },
"save_game_skin":
{ Args: { "p_campaign": string,"p_fields": Json }; Returns: string
                           },
"save_quiz":
{ Args: { "p_campaign": string,"p_fields": Json }; Returns: string
                           },
"save_ticket_identity":
{ Args: { "p_age": number,"p_file_number": string,"p_name": string,"p_ticket": string }; Returns: undefined
                           },
"schedule_appointment_notifications":
{ Args: { "p_appointment": string,"p_first": Database["public"]['Enums']["notif_event"] }; Returns: undefined
                           },
"schedule_sms_fallback":
{ Args: { "p_delay_seconds"?: number,"p_guard"?: boolean,"p_job": string }; Returns: string
                           },
"security_alert_inbox":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"self_service_signup":
{ Args: { "p_default_locale": string,"p_name": string,"p_slug": string,"p_type": Database["public"]['Enums']["org_type"],"p_verification": string }; Returns: Json
                           },
"service_counter_loads":
{ Args: { "p_service": string }; Returns: {
              "busy_remaining_seconds": number,"counter_id": string,"duration_seconds": number
            }[]
                           },
"session_aal":
{ Args: Record<PropertyKey, never>; Returns: string
                           },
"set_ad_preferences":
{ Args: { "p_blocked": (string)[],"p_house": boolean,"p_org": string,"p_quiz": boolean,"p_sky_catch": boolean }; Returns: undefined
                           },
"set_branch_location":
{ Args: { "p_branch": string,"p_lat": number,"p_lng": number }; Returns: undefined
                           },
"set_branch_photo":
{ Args: { "p_branch": string,"p_present": boolean }; Returns: string
                           },
"set_campaign_branches":
{ Args: { "p_branches": (string)[],"p_campaign": string }; Returns: number
                           },
"set_counter_status":
{ Args: { "p_counter": string,"p_status": Database["public"]['Enums']["counter_status"] }; Returns: Json
                           },
"set_onboarding_step":
{ Args: { "p_org": string,"p_step": number }; Returns: undefined
                           },
"set_remote_travel":
{ Args: { "p_minutes": number,"p_token": string }; Returns: Json
                           },
"set_ticket_identity":
{ Args: { "p_age"?: number,"p_file_number"?: string,"p_name": string,"p_ticket": string }; Returns: Json
                           },
"set_ticket_priority":
{ Args: { "p_reason": Database["public"]['Enums']["priority_reason"],"p_ticket": string }; Returns: Json
                           },
"settle_invoice":
{ Args: { "p_channel": Database["public"]['Enums']["payment_channel"],"p_invoice": string,"p_payment"?: string,"p_provider": string }; Returns: Json
                           },
"sha256_hex":
{ Args: { "p_text": string }; Returns: string
                           },
"shares_org_with":
{ Args: { "p_user": string }; Returns: boolean
                           },
"shift_ticket_back":
{ Args: { "p_places": number,"p_row": Omit<Database["public"]['Tables']["tickets"]['Row'], Database["public"]['Tables']["tickets"]['ComputedFields']> }; Returns: {
              "appointment_id": string | null,
"branch_id": string,
"called_at": string | null,
"counter_id": string | null,
"created_at": string,
"created_by": string | null,
"customer_user_id": string | null,
"delay_count": number,
"display_code": string,
"finished_at": string | null,
"id": string,
"is_remote": boolean,
"missed_calls": number,
"number": number,
"on_my_way_at": string | null,
"organization_id": string,
"preferred_counter_id": string | null,
"presence_confirmed_at": string | null,
"priority_level": number,
"priority_reason": Database["public"]['Enums']["priority_reason"] | null,
"public_token": string | null,
"rated_at": string | null,
"rating": number | null,
"rating_comment": string | null,
"recall_count": number,
"recalled_at": string | null,
"remote_travel_seconds": number | null,
"service_day": string,
"service_id": string,
"serving_started_at": string | null,
"sort_key": number,
"source": Database["public"]['Enums']["ticket_source"],
"status": Database["public"]['Enums']["ticket_status"],
"transferred_from_id": string | null,
"updated_at": string
            }
                          SetofOptions: {
        from: "*"
        to: "tickets"
        isOneToOne: true
        isSetofReturn: false
      } },
"signal_on_my_way":
{ Args: { "p_token": string }; Returns: Json
                           },
"staff_confirm_presence":
{ Args: { "p_ticket": string }; Returns: Json
                           },
"staff_entitlements":
{ Args: { "p_org": string }; Returns: Json
                           },
"staff_quota_status":
{ Args: { "p_org": string }; Returns: Json
                           },
"staff_ticket_command":
{ Args: { "p_client_op_id"?: string,"p_command": string,"p_ticket": string }; Returns: Json
                           },
"staff_ticket_json":
{ Args: { "p_ticket": Omit<Database["public"]['Tables']["tickets"]['Row'], Database["public"]['Tables']["tickets"]['ComputedFields']> }; Returns: Json
                           },
"start_payment":
{ Args: { "p_channel": Database["public"]['Enums']["payment_channel"],"p_msisdn": string,"p_provider": Database["public"]['Enums']["payment_provider"],"p_token": string }; Returns: Json
                           },
"start_quiz":
{ Args: { "p_quiz": string,"p_ticket_token": string }; Returns: Json
                           },
"start_sky_catch":
{ Args: { "p_skin": string,"p_ticket_token": string }; Returns: string
                           },
"stats_branch_rows":
{ Args: { "p_branch": string,"p_from": string,"p_org": string,"p_to": string }; Returns: {
              "appointment": number,
"branch_id": string,
"cancelled": number,
"day": string,
"hourly": (number)[],
"issued": number,
"max_wait_seconds": number,
"no_show": number,
"organization_id": string,
"rating_count": number,
"rating_sum": number,
"remote": number,
"served": number,
"service_count": number,
"service_id": string,
"service_seconds_sum": number,
"transferred": number,
"updated_at": string,
"wait_count": number,
"wait_seconds_sum": number
            }[]
                          SetofOptions: {
        from: "*"
        to: "daily_branch_stats"
        isOneToOne: false
        isSetofReturn: true
      } },
"stats_counter_rows":
{ Args: { "p_branch": string,"p_from": string,"p_org": string,"p_to": string }; Returns: {
              "branch_id": string,
"called": number,
"counter_id": string,
"day": string,
"no_show": number,
"open_seconds": number,
"organization_id": string,
"pause_seconds": number,
"practitioner_id": string | null,
"rating_count": number,
"rating_sum": number,
"served": number,
"service_count": number,
"service_seconds_sum": number,
"updated_at": string
            }[]
                          SetofOptions: {
        from: "*"
        to: "daily_counter_stats"
        isOneToOne: false
        isSetofReturn: true
      } },
"stats_export":
{ Args: { "p_branch": string,"p_from": string,"p_kind": string,"p_org": string,"p_to": string }; Returns: Json
                           },
"stats_history_start":
{ Args: { "p_org": string }; Returns: string
                           },
"stats_totals":
{ Args: { "p_branch": string,"p_from": string,"p_org": string,"p_to": string }; Returns: Json
                           },
"submit_campaign":
{ Args: { "p_campaign": string }; Returns: Database["public"]['Enums']["campaign_status"]
                           },
"subscription_price":
{ Args: { "p_base": number,"p_branches": number,"p_discount_kind"?: string,"p_discount_value"?: number,"p_extra": number,"p_free_months": number,"p_included": number,"p_period": Database["public"]['Enums']["billing_period"] }; Returns: Json
                           },
"subscription_target_status":
{ Args: { "p_now": string,"p_s": Omit<Database["public"]['Tables']["subscriptions"]['Row'], Database["public"]['Tables']["subscriptions"]['ComputedFields']>,"p_settings": Omit<Database["public"]['Tables']["platform_settings"]['Row'], Database["public"]['Tables']["platform_settings"]['ComputedFields']> }; Returns: Database["public"]['Enums']["subscription_status"]
                           },
"sweep_appointment_requests":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"sweep_appointments":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"sweep_missed_calls":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"sweep_remote_tickets":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"take_remote_ticket":
{ Args: { "p_customer": string,"p_customer_age"?: number,"p_customer_file_number"?: string,"p_customer_name"?: string,"p_lat": number,"p_lng": number,"p_priority_reason": Database["public"]['Enums']["priority_reason"],"p_service": string }; Returns: Json
                           },
"take_remote_ticket_core":
{ Args: { "p_customer": string,"p_lat": number,"p_lng": number,"p_priority_reason": Database["public"]['Enums']["priority_reason"],"p_service": string }; Returns: Json
                           },
"take_ticket":
{ Args: { "p_customer": string,"p_customer_age"?: number,"p_customer_file_number"?: string,"p_customer_name"?: string,"p_entry_code": string,"p_priority_reason": Database["public"]['Enums']["priority_reason"],"p_service": string,"p_source": Database["public"]['Enums']["ticket_source"] }; Returns: Json
                           },
"take_ticket_core":
{ Args: { "p_customer": string,"p_entry_code": string,"p_priority_reason": Database["public"]['Enums']["priority_reason"],"p_service": string,"p_source": Database["public"]['Enums']["ticket_source"] }; Returns: Json
                           },
"target_campaign_branches":
{ Args: { "p_campaign": string }; Returns: number
                           },
"throttle_appointment_request":
{ Args: { "p_customer": string,"p_ip_hash": string }; Returns: boolean
                           },
"throttle_ticket_request":
{ Args: { "p_customer": string,"p_ip_hash": string }; Returns: boolean
                           },
"ticket_by_token":
{ Args: { "p_token": string }; Returns: {
              "appointment_id": string | null,
"branch_id": string,
"called_at": string | null,
"counter_id": string | null,
"created_at": string,
"created_by": string | null,
"customer_user_id": string | null,
"delay_count": number,
"display_code": string,
"finished_at": string | null,
"id": string,
"is_remote": boolean,
"missed_calls": number,
"number": number,
"on_my_way_at": string | null,
"organization_id": string,
"preferred_counter_id": string | null,
"presence_confirmed_at": string | null,
"priority_level": number,
"priority_reason": Database["public"]['Enums']["priority_reason"] | null,
"public_token": string | null,
"rated_at": string | null,
"rating": number | null,
"rating_comment": string | null,
"recall_count": number,
"recalled_at": string | null,
"remote_travel_seconds": number | null,
"service_day": string,
"service_id": string,
"serving_started_at": string | null,
"sort_key": number,
"source": Database["public"]['Enums']["ticket_source"],
"status": Database["public"]['Enums']["ticket_status"],
"transferred_from_id": string | null,
"updated_at": string
            }
                          SetofOptions: {
        from: "*"
        to: "tickets"
        isOneToOne: true
        isSetofReturn: false
      } },
"ticket_display_code":
{ Args: { "p_number": number,"p_prefix": string }; Returns: string
                           },
"ticket_help":
{ Args: { "p_token": string }; Returns: Json
                           },
"ticket_position":
{ Args: { "p_ticket": string }; Returns: number
                           },
"ticket_practitioner_late_until":
{ Args: { "p_ticket": string }; Returns: string
                           },
"ticket_view":
{ Args: { "p_ticket": string }; Returns: Json
                           },
"ticket_wait_seconds":
{ Args: { "p_ticket": string }; Returns: number
                           },
"transfer_ticket":
{ Args: { "p_client_op_id"?: string,"p_target_service": string,"p_ticket": string }; Returns: Json
                           },
"trial_plan":
{ Args: Record<PropertyKey, never>; Returns: Json
                           },
"tv_ad_rotation":
{ Args: { "p_device_token": string }; Returns: Json
                           },
"tv_create_pairing":
{ Args: { "p_ip_hash": string }; Returns: Json
                           },
"tv_poll_pairing":
{ Args: { "p_display": string,"p_poll_secret": string }; Returns: Json
                           },
"tv_presence_code":
{ Args: { "p_device_token": string }; Returns: Json
                           },
"tv_session":
{ Args: { "p_app_version"?: string,"p_device_token": string }; Returns: Json
                           },
"update_display":
{ Args: { "p_display": string,"p_name": string,"p_service_ids": (string)[],"p_show_ads": boolean }; Returns: undefined
                           },
"verify_appointment_request":
{ Args: { "p_code": string,"p_token": string }; Returns: Json
                           },
"verify_phone_code":
{ Args: { "p_code": string,"p_verification": string }; Returns: Json
                           },
"walkins_since_appointment":
{ Args: { "p_counter": string,"p_day": string }; Returns: number
                           },
"whatsapp_message_status":
{ Args: { "p_error"?: string,"p_message_id": string,"p_status": string }; Returns: string
                           },
"whatsapp_opt_in":
{ Args: { "p_code": string,"p_locale"?: string,"p_suffix": string,"p_wa_id": string }; Returns: Json
                           },
"whatsapp_quota_exceeded":
{ Args: { "p_org": string }; Returns: boolean
                           },
"whatsapp_set_opt_out":
{ Args: { "p_opted_out": boolean,"p_wa_id": string }; Returns: undefined
                           },
"whatsapp_touch":
{ Args: { "p_wa_id": string }; Returns: undefined
                           }
          }
          Enums: {
            "absence_kind": "absent"|"late","ad_creative_kind": "image"|"video","ad_event_type": "impression"|"click"|"skip"|"visit","ad_surface": "tv"|"app"|"game","appointment_request_status": "unverified"|"pending"|"accepted"|"modified"|"declined"|"expired"|"cancelled","appointment_status": "confirmed"|"checked_in"|"completed"|"rescheduled"|"cancelled"|"no_show","billing_period": "monthly"|"annual","campaign_status": "draft"|"pending_review"|"rejected"|"awaiting_payment"|"active"|"paused"|"ended","counter_kind": "cabinet"|"guichet"|"caisse"|"laboratoire"|"accueil","counter_status": "closed"|"open"|"paused","display_status": "pending"|"active"|"revoked","invoice_status": "open"|"paid"|"void","job_status": "pending"|"sending"|"sent"|"delivered"|"read"|"failed"|"skipped"|"cancelled","member_role": "org_admin"|"branch_manager"|"receptionist"|"agent","notif_channel": "whatsapp"|"push"|"sms"|"email","notif_event": "ticket_confirmed"|"almost_your_turn"|"your_turn"|"ticket_moved_back"|"practitioner_rerouted"|"practitioner_late"|"appointment_confirmed"|"appointment_reminder_day_before"|"appointment_reminder_2h"|"appointment_rescheduled"|"appointment_cancelled"|"time_to_leave"|"presence_reminder"|"remote_cancelled"|"request_code"|"request_accepted"|"request_modified"|"request_declined"|"missed_call"|"missed_call_cancelled","org_status": "pending"|"active"|"suspended","org_type": "clinic"|"hospital"|"telecom"|"bank"|"utility"|"administration"|"other","payment_channel": "mtn_momo"|"orange_money","payment_provider": "fake"|"notchpay"|"fapshi"|"mesomb"|"cinetpay"|"flutterwave"|"campay","payment_status": "pending"|"succeeded"|"failed"|"expired","priority_reason": "appointment"|"pregnancy"|"elderly"|"disability"|"other","subscription_status": "trialing"|"active"|"past_due"|"read_only"|"suspended","ticket_source": "qr"|"short_code"|"remote"|"reception","ticket_status": "waiting"|"called"|"serving"|"served"|"no_show"|"cancelled"|"transferred"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "absence_kind": ["absent", "late"],"ad_creative_kind": ["image", "video"],"ad_event_type": ["impression", "click", "skip", "visit"],"ad_surface": ["tv", "app", "game"],"appointment_request_status": ["unverified", "pending", "accepted", "modified", "declined", "expired", "cancelled"],"appointment_status": ["confirmed", "checked_in", "completed", "rescheduled", "cancelled", "no_show"],"billing_period": ["monthly", "annual"],"campaign_status": ["draft", "pending_review", "rejected", "awaiting_payment", "active", "paused", "ended"],"counter_kind": ["cabinet", "guichet", "caisse", "laboratoire", "accueil"],"counter_status": ["closed", "open", "paused"],"display_status": ["pending", "active", "revoked"],"invoice_status": ["open", "paid", "void"],"job_status": ["pending", "sending", "sent", "delivered", "read", "failed", "skipped", "cancelled"],"member_role": ["org_admin", "branch_manager", "receptionist", "agent"],"notif_channel": ["whatsapp", "push", "sms", "email"],"notif_event": ["ticket_confirmed", "almost_your_turn", "your_turn", "ticket_moved_back", "practitioner_rerouted", "practitioner_late", "appointment_confirmed", "appointment_reminder_day_before", "appointment_reminder_2h", "appointment_rescheduled", "appointment_cancelled", "time_to_leave", "presence_reminder", "remote_cancelled", "request_code", "request_accepted", "request_modified", "request_declined", "missed_call", "missed_call_cancelled"],"org_status": ["pending", "active", "suspended"],"org_type": ["clinic", "hospital", "telecom", "bank", "utility", "administration", "other"],"payment_channel": ["mtn_momo", "orange_money"],"payment_provider": ["fake", "notchpay", "fapshi", "mesomb", "cinetpay", "flutterwave", "campay"],"payment_status": ["pending", "succeeded", "failed", "expired"],"priority_reason": ["appointment", "pregnancy", "elderly", "disability", "other"],"subscription_status": ["trialing", "active", "past_due", "read_only", "suspended"],"ticket_source": ["qr", "short_code", "remote", "reception"],"ticket_status": ["waiting", "called", "serving", "served", "no_show", "cancelled", "transferred"]
          }
        }
} as const
