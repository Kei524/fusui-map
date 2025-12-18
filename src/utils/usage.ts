/**
 * 使用制限管理ユーティリティ
 */

import type { Env, User } from '../types'
import { PLAN_LIMITS } from '../types'

/**
 * 使用制限をチェック
 */
export async function checkUsageLimit(
  user: User,
  feature: 'diagnose' | 'map' | 'floorplan',
  env: Env
): Promise<{ allowed: boolean; remaining: number; limit: number }> {
  // プレミアムプランは無制限
  if (user.plan === 'premium') {
    return { allowed: true, remaining: Infinity, limit: Infinity }
  }
  
  const today = new Date().toISOString().split('T')[0]
  const limit = PLAN_LIMITS[user.plan][feature]
  
  // 今日の使用回数を取得
  const result = await env.DB.prepare(`
    SELECT count FROM usage_limits
    WHERE user_id = ? AND feature = ? AND reset_date = ?
  `).bind(user.id, feature, today).first() as { count: number } | null
  
  const currentCount = result?.count || 0
  const remaining = limit - currentCount
  
  return {
    allowed: currentCount < limit,
    remaining: Math.max(0, remaining),
    limit,
  }
}

/**
 * 使用回数を記録
 */
export async function recordUsage(
  userId: number,
  feature: 'diagnose' | 'map' | 'floorplan',
  env: Env
): Promise<void> {
  const today = new Date().toISOString().split('T')[0]
  
  // INSERTまたはUPDATE
  await env.DB.prepare(`
    INSERT INTO usage_limits (user_id, feature, count, reset_date)
    VALUES (?, ?, 1, ?)
    ON CONFLICT(user_id, feature, reset_date)
    DO UPDATE SET count = count + 1, updated_at = CURRENT_TIMESTAMP
  `).bind(userId, feature, today).run()
}

/**
 * 全ての使用制限情報を取得
 */
export async function getUsageLimits(
  user: User,
  env: Env
): Promise<Record<string, { used: number; limit: number; remaining: number }>> {
  const today = new Date().toISOString().split('T')[0]
  
  // プレミアムプランの場合
  if (user.plan === 'premium') {
    return {
      diagnose: { used: 0, limit: Infinity, remaining: Infinity },
      map: { used: 0, limit: Infinity, remaining: Infinity },
      floorplan: { used: 0, limit: Infinity, remaining: Infinity },
    }
  }
  
  // 今日の使用回数を取得
  const results = await env.DB.prepare(`
    SELECT feature, count FROM usage_limits
    WHERE user_id = ? AND reset_date = ?
  `).bind(user.id, today).all()
  
  const usageMap: Record<string, number> = {}
  results.results.forEach((row: any) => {
    usageMap[row.feature] = row.count
  })
  
  const limits = PLAN_LIMITS[user.plan]
  
  return {
    diagnose: {
      used: usageMap.diagnose || 0,
      limit: limits.diagnose,
      remaining: limits.diagnose - (usageMap.diagnose || 0),
    },
    map: {
      used: usageMap.map || 0,
      limit: limits.map,
      remaining: limits.map - (usageMap.map || 0),
    },
    floorplan: {
      used: usageMap.floorplan || 0,
      limit: limits.floorplan,
      remaining: limits.floorplan - (usageMap.floorplan || 0),
    },
  }
}

/**
 * 診断履歴を保存
 */
export async function saveDiagnosisHistory(
  userId: number,
  type: 'basic' | 'map' | 'floorplan',
  inputData: any,
  resultData: any,
  env: Env
): Promise<void> {
  await env.DB.prepare(`
    INSERT INTO diagnosis_history (user_id, type, input_data, result_data)
    VALUES (?, ?, ?, ?)
  `).bind(
    userId,
    type,
    JSON.stringify(inputData),
    JSON.stringify(resultData)
  ).run()
}

/**
 * 診断履歴を取得
 */
export async function getDiagnosisHistory(
  userId: number,
  limit: number = 10,
  env: Env
): Promise<any[]> {
  const results = await env.DB.prepare(`
    SELECT * FROM diagnosis_history
    WHERE user_id = ?
    ORDER BY created_at DESC
    LIMIT ?
  `).bind(userId, limit).all()
  
  return results.results.map((row: any) => ({
    ...row,
    input_data: JSON.parse(row.input_data),
    result_data: JSON.parse(row.result_data),
  }))
}
