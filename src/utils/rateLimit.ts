/**
 * シンプルな利用制限（セッションベース、認証不要）
 * 
 * 無料プラン：
 * - 本命卦診断：無制限（サーバーコストなし）
 * - 地図診断：1日1回
 * - 間取り診断：1日1回
 */

export interface UsageRecord {
  lastMapDiagnosis?: string;      // "2025-12-18"
  lastFloorplanDiagnosis?: string; // "2025-12-18"
  createdAt: number;               // timestamp
}

// メモリ内ストア（開発環境用）
// 本番環境ではCloudflare KVに置き換え
const usageStore = new Map<string, UsageRecord>();

/**
 * セッションIDを生成（IPアドレス + User-Agent のハッシュ）
 */
export async function generateSessionId(request: Request): Promise<string> {
  // IPアドレスを取得（Cloudflare経由の場合はCF-Connecting-IPヘッダー）
  const ip = request.headers.get('CF-Connecting-IP') || 
             request.headers.get('X-Forwarded-For')?.split(',')[0] ||
             'unknown';
  
  const userAgent = request.headers.get('User-Agent') || 'unknown';
  
  // ハッシュを生成
  const data = `${ip}:${userAgent}`;
  const encoder = new TextEncoder();
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoder.encode(data));
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').substring(0, 32);
}

/**
 * 1日1回制限をチェック
 */
export async function checkDailyLimit(
  sessionId: string,
  feature: 'map' | 'floorplan'
): Promise<{ allowed: boolean; resetAt: string }> {
  const today = new Date().toISOString().split('T')[0]; // "2025-12-18"
  const usage = usageStore.get(sessionId);
  
  if (!usage) {
    return { allowed: true, resetAt: getNextResetTime() };
  }
  
  if (feature === 'map') {
    const allowed = usage.lastMapDiagnosis !== today;
    return { allowed, resetAt: getNextResetTime() };
  } else {
    const allowed = usage.lastFloorplanDiagnosis !== today;
    return { allowed, resetAt: getNextResetTime() };
  }
}

/**
 * 使用回数を記録
 */
export async function recordUsage(
  sessionId: string,
  feature: 'map' | 'floorplan'
): Promise<void> {
  const today = new Date().toISOString().split('T')[0];
  
  const usage = usageStore.get(sessionId) || {
    createdAt: Date.now()
  };
  
  if (feature === 'map') {
    usage.lastMapDiagnosis = today;
  } else {
    usage.lastFloorplanDiagnosis = today;
  }
  
  usageStore.set(sessionId, usage);
  
  // 古いレコードを削除（7日以上前）
  cleanupOldRecords();
}

/**
 * 使用状況を取得
 */
export async function getUsageStatus(
  sessionId: string
): Promise<{
  map: { used: boolean; resetAt: string };
  floorplan: { used: boolean; resetAt: string };
}> {
  const today = new Date().toISOString().split('T')[0];
  const usage = usageStore.get(sessionId);
  const resetAt = getNextResetTime();
  
  if (!usage) {
    return {
      map: { used: false, resetAt },
      floorplan: { used: false, resetAt }
    };
  }
  
  return {
    map: { 
      used: usage.lastMapDiagnosis === today, 
      resetAt 
    },
    floorplan: { 
      used: usage.lastFloorplanDiagnosis === today, 
      resetAt 
    }
  };
}

/**
 * 次のリセット時刻を取得（翌日0時JST）
 */
function getNextResetTime(): string {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  
  // JST時刻で表示
  const jst = new Date(tomorrow.getTime() + 9 * 60 * 60 * 1000);
  return jst.toISOString().replace('T', ' ').substring(0, 16) + ' JST';
}

/**
 * 古いレコードを削除（メモリ節約）
 */
function cleanupOldRecords(): void {
  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  
  for (const [sessionId, usage] of usageStore.entries()) {
    if (usage.createdAt < sevenDaysAgo) {
      usageStore.delete(sessionId);
    }
  }
}
