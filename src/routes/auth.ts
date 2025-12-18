/**
 * 認証関連のAPIルート
 */

import { Hono } from 'hono'
import { setCookie } from 'hono/cookie'
import type { Env } from '../types'
import {
  hashPassword,
  verifyPassword,
  generateToken,
  getUserByEmail,
  getUserIdFromRequest,
  getUser,
} from '../utils/auth'

const auth = new Hono<{ Bindings: Env }>()

/**
 * ユーザー登録
 */
auth.post('/register', async (c) => {
  try {
    const { email, password, name } = await c.req.json()
    
    // バリデーション
    if (!email || !password) {
      return c.json({ error: 'メールアドレスとパスワードは必須です' }, 400)
    }
    
    if (password.length < 8) {
      return c.json({ error: 'パスワードは8文字以上必要です' }, 400)
    }
    
    // 既存ユーザーのチェック
    const existingUser = await getUserByEmail(email, c.env)
    if (existingUser) {
      return c.json({ error: 'このメールアドレスは既に登録されています' }, 400)
    }
    
    // パスワードをハッシュ化
    const passwordHash = await hashPassword(password)
    
    // ユーザーを作成
    const result = await c.env.DB.prepare(`
      INSERT INTO users (email, password_hash, name, plan)
      VALUES (?, ?, ?, 'free')
    `).bind(email, passwordHash, name || null).run()
    
    const userId = result.meta.last_row_id
    
    // サブスクリプションレコードを作成
    await c.env.DB.prepare(`
      INSERT INTO subscriptions (user_id, plan, status)
      VALUES (?, 'free', 'active')
    `).bind(userId).run()
    
    // トークンを生成
    const token = await generateToken(userId as number, c.env)
    
    // Cookieにトークンを設定
    setCookie(c, 'auth_token', token, {
      httpOnly: true,
      secure: true,
      sameSite: 'Lax',
      maxAge: 7 * 24 * 60 * 60, // 7日間
      path: '/',
    })
    
    return c.json({
      success: true,
      message: '登録が完了しました',
      user: {
        id: userId,
        email,
        name: name || null,
        plan: 'free',
      },
    })
  } catch (error) {
    console.error('Registration error:', error)
    return c.json({ error: '登録に失敗しました' }, 500)
  }
})

/**
 * ログイン
 */
auth.post('/login', async (c) => {
  try {
    const { email, password } = await c.req.json()
    
    // バリデーション
    if (!email || !password) {
      return c.json({ error: 'メールアドレスとパスワードは必須です' }, 400)
    }
    
    // ユーザーを検索
    const user = await getUserByEmail(email, c.env)
    if (!user) {
      return c.json({ error: 'メールアドレスまたはパスワードが間違っています' }, 401)
    }
    
    // パスワードを検証
    const isValid = await verifyPassword(password, user.password_hash)
    if (!isValid) {
      return c.json({ error: 'メールアドレスまたはパスワードが間違っています' }, 401)
    }
    
    // トークンを生成
    const token = await generateToken(user.id, c.env)
    
    // Cookieにトークンを設定
    setCookie(c, 'auth_token', token, {
      httpOnly: true,
      secure: true,
      sameSite: 'Lax',
      maxAge: 7 * 24 * 60 * 60, // 7日間
      path: '/',
    })
    
    return c.json({
      success: true,
      message: 'ログインしました',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        plan: user.plan,
      },
    })
  } catch (error) {
    console.error('Login error:', error)
    return c.json({ error: 'ログインに失敗しました' }, 500)
  }
})

/**
 * ログアウト
 */
auth.post('/logout', async (c) => {
  setCookie(c, 'auth_token', '', {
    httpOnly: true,
    secure: true,
    sameSite: 'Lax',
    maxAge: 0,
    path: '/',
  })
  
  return c.json({ success: true, message: 'ログアウトしました' })
})

/**
 * 現在のユーザー情報を取得
 */
auth.get('/me', async (c) => {
  const userId = await getUserIdFromRequest(c.req.raw, c.env)
  
  if (!userId) {
    return c.json({ error: '認証が必要です' }, 401)
  }
  
  const user = await getUser(userId, c.env)
  
  if (!user) {
    return c.json({ error: 'ユーザーが見つかりません' }, 404)
  }
  
  return c.json({
    id: user.id,
    email: user.email,
    name: user.name,
    plan: user.plan,
    created_at: user.created_at,
  })
})

export default auth
