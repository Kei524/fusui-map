/**
 * 認証・認可ユーティリティ
 */

import type { User, Env } from '../types'

/**
 * パスワードをハッシュ化（簡易版 - 本番環境ではbcryptを使用）
 */
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(password)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

/**
 * パスワードを検証
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const passwordHash = await hashPassword(password)
  return passwordHash === hash
}

/**
 * JWTトークンを生成（簡易版）
 */
export async function generateToken(userId: number, env: Env): Promise<string> {
  const secret = env.JWT_SECRET || 'default-secret-change-in-production'
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const payload = btoa(JSON.stringify({
    userId,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7日間有効
  }))
  
  const signature = await sign(`${header}.${payload}`, secret)
  return `${header}.${payload}.${signature}`
}

/**
 * JWTトークンを検証
 */
export async function verifyToken(token: string, env: Env): Promise<number | null> {
  try {
    const secret = env.JWT_SECRET || 'default-secret-change-in-production'
    const [header, payload, signature] = token.split('.')
    
    // 署名を検証
    const expectedSignature = await sign(`${header}.${payload}`, secret)
    if (signature !== expectedSignature) {
      return null
    }
    
    // ペイロードをデコード
    const data = JSON.parse(atob(payload))
    
    // 有効期限を確認
    if (data.exp < Date.now()) {
      return null
    }
    
    return data.userId
  } catch {
    return null
  }
}

/**
 * HMAC-SHA256署名を生成
 */
async function sign(message: string, secret: string): Promise<string> {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  
  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode(message)
  )
  
  return btoa(String.fromCharCode(...new Uint8Array(signature)))
}

/**
 * リクエストからユーザーIDを取得
 */
export async function getUserIdFromRequest(
  request: Request,
  env: Env
): Promise<number | null> {
  // Cookieからトークンを取得
  const cookies = request.headers.get('Cookie')
  if (!cookies) return null
  
  const tokenMatch = cookies.match(/auth_token=([^;]+)/)
  if (!tokenMatch) return null
  
  return await verifyToken(tokenMatch[1], env)
}

/**
 * ユーザー情報を取得
 */
export async function getUser(userId: number, env: Env): Promise<User | null> {
  const result = await env.DB.prepare(
    'SELECT * FROM users WHERE id = ?'
  ).bind(userId).first()
  
  return result as User | null
}

/**
 * メールアドレスでユーザーを検索
 */
export async function getUserByEmail(email: string, env: Env): Promise<User | null> {
  const result = await env.DB.prepare(
    'SELECT * FROM users WHERE email = ?'
  ).bind(email).first()
  
  return result as User | null
}
