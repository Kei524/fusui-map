/**
 * ユーザー関連の型定義
 */

export interface User {
  id: number
  email: string
  password_hash: string
  name?: string
  plan: 'free' | 'premium'
  created_at: string
  updated_at: string
}

export interface Subscription {
  id: number
  user_id: number
  stripe_subscription_id?: string
  stripe_customer_id?: string
  plan: 'free' | 'premium'
  status: 'active' | 'canceled' | 'expired' | 'trialing'
  current_period_start?: string
  current_period_end?: string
  cancel_at_period_end: boolean
  created_at: string
  updated_at: string
}

export interface UsageLimit {
  id: number
  user_id: number
  feature: 'diagnose' | 'map' | 'floorplan'
  count: number
  reset_date: string
  created_at: string
  updated_at: string
}

export interface DiagnosisHistory {
  id: number
  user_id: number
  type: 'basic' | 'map' | 'floorplan'
  input_data: string
  result_data: string
  created_at: string
}

/**
 * プラン制限の定義
 */
export const PLAN_LIMITS = {
  free: {
    diagnose: 3,    // 1日3回まで
    map: 3,         // 1日3回まで
    floorplan: 1,   // 1日1回まで
  },
  premium: {
    diagnose: Infinity,
    map: Infinity,
    floorplan: Infinity,
  },
} as const

/**
 * プラン機能の定義
 */
export const PLAN_FEATURES = {
  free: {
    unlimited_diagnoses: false,
    pdf_report_export: false,
    advanced_bagua_analysis: false,
    yearly_fortune_advice: false,
    multiple_property_comparison: false,
    expert_consultation: false,
    priority_support: false,
    ad_free: false,
  },
  premium: {
    unlimited_diagnoses: true,
    pdf_report_export: true,
    advanced_bagua_analysis: true,
    yearly_fortune_advice: true,
    multiple_property_comparison: true,
    expert_consultation: true,
    priority_support: true,
    ad_free: true,
  },
} as const

/**
 * Cloudflare環境変数の型定義
 */
export interface Env {
  DB: D1Database
  KV: KVNamespace
  GOOGLE_MAPS_API_KEY: string
  GEMINI_API_KEY: string
  STRIPE_SECRET_KEY?: string
  STRIPE_WEBHOOK_SECRET?: string
  JWT_SECRET?: string
}
