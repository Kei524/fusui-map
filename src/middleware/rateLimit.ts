/**
 * 使用制限チェックミドルウェア
 */

import { createMiddleware } from 'hono/factory'
import type { Env } from '../types'
import { getUserIdFromRequest, getUser } from '../utils/auth'
import { checkUsageLimit, recordUsage } from '../utils/usage'

/**
 * 使用制限をチェックするミドルウェア
 */
export const rateLimitMiddleware = (feature: 'diagnose' | 'map' | 'floorplan') =>
  createMiddleware<{ Bindings: Env }>(async (c, next) => {
    // ユーザーIDを取得
    const userId = await getUserIdFromRequest(c.req.raw, c.env)
    
    // 未ログインの場合はゲストとして制限をかける
    if (!userId) {
      // ゲストユーザーの制限（IPベース）
      const clientIP = c.req.header('CF-Connecting-IP') || 'unknown'
      const guestKey = `guest:${feature}:${clientIP}:${new Date().toISOString().split('T')[0]}`
      
      const guestCount = await c.env.KV.get(guestKey)
      const currentCount = parseInt(guestCount || '0')
      
      // ゲストは1日1回まで
      if (currentCount >= 1) {
        return c.json({
          error: '無料プランの制限に達しました',
          message: 'アカウント登録すると1日3回まで利用できます',
          upgrade_required: true,
          limit: 1,
          used: currentCount,
          remaining: 0,
        }, 429)
      }
      
      // カウントを増やす
      await c.env.KV.put(guestKey, String(currentCount + 1), { expirationTtl: 86400 })
      
      await next()
      return
    }
    
    // ユーザー情報を取得
    const user = await getUser(userId, c.env)
    if (!user) {
      return c.json({ error: 'ユーザーが見つかりません' }, 404)
    }
    
    // 使用制限をチェック
    const { allowed, remaining, limit } = await checkUsageLimit(user, feature, c.env)
    
    if (!allowed) {
      return c.json({
        error: '使用制限に達しました',
        message: user.plan === 'free'
          ? 'プレミアムプランにアップグレードすると無制限で利用できます'
          : '本日の使用制限に達しました',
        upgrade_required: user.plan === 'free',
        limit,
        used: limit - remaining,
        remaining: 0,
      }, 429)
    }
    
    // 使用回数を記録
    await recordUsage(userId, feature, c.env)
    
    // レスポンスヘッダーに残り回数を追加
    c.header('X-RateLimit-Limit', String(limit))
    c.header('X-RateLimit-Remaining', String(remaining - 1))
    
    await next()
  })

/**
 * 認証をチェックするミドルウェア
 */
export const requireAuth = createMiddleware<{ Bindings: Env }>(async (c, next) => {
  const userId = await getUserIdFromRequest(c.req.raw, c.env)
  
  if (!userId) {
    return c.json({ error: 'ログインが必要です' }, 401)
  }
  
  const user = await getUser(userId, c.env)
  if (!user) {
    return c.json({ error: 'ユーザーが見つかりません' }, 404)
  }
  
  // ユーザー情報をコンテキストに追加
  c.set('user', user)
  
  await next()
})

/**
 * プレミアムプランをチェックするミドルウェア
 */
export const requirePremium = createMiddleware<{ Bindings: Env }>(async (c, next) => {
  const userId = await getUserIdFromRequest(c.req.raw, c.env)
  
  if (!userId) {
    return c.json({ error: 'ログインが必要です' }, 401)
  }
  
  const user = await getUser(userId, c.env)
  if (!user) {
    return c.json({ error: 'ユーザーが見つかりません' }, 404)
  }
  
  if (user.plan !== 'premium') {
    return c.json({
      error: 'プレミアムプラン限定機能です',
      message: 'この機能を使用するにはプレミアムプランへのアップグレードが必要です',
      upgrade_required: true,
    }, 403)
  }
  
  c.set('user', user)
  
  await next()
})
