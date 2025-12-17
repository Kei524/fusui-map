/**
 * 位置情報と方位計算ユーティリティ
 */

import type { Direction } from './fengshui'

/**
 * 2点間の方位角を計算（北を0度として時計回り）
 * @param lat1 開始地点の緯度
 * @param lon1 開始地点の経度
 * @param lat2 終了地点の緯度
 * @param lon2 終了地点の経度
 * @returns 方位角（度数、0-360）
 */
export function calculateBearing(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const dLon = toRadians(lon2 - lon1)
  const y = Math.sin(dLon) * Math.cos(toRadians(lat2))
  const x =
    Math.cos(toRadians(lat1)) * Math.sin(toRadians(lat2)) -
    Math.sin(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.cos(dLon)
  let bearing = toDegrees(Math.atan2(y, x))
  return (bearing + 360) % 360
}

/**
 * 度数をラジアンに変換
 */
function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180)
}

/**
 * ラジアンを度数に変換
 */
function toDegrees(radians: number): number {
  return radians * (180 / Math.PI)
}

/**
 * 方位角から8方位を取得
 * @param bearing 方位角（0-360度）
 * @returns Direction
 */
export function bearingToDirection(bearing: number): Direction {
  // 各方位の範囲（中心から±22.5度）
  const normalized = (bearing + 360) % 360

  if (normalized >= 337.5 || normalized < 22.5) return 'N'
  if (normalized >= 22.5 && normalized < 67.5) return 'NE'
  if (normalized >= 67.5 && normalized < 112.5) return 'E'
  if (normalized >= 112.5 && normalized < 157.5) return 'SE'
  if (normalized >= 157.5 && normalized < 202.5) return 'S'
  if (normalized >= 202.5 && normalized < 247.5) return 'SW'
  if (normalized >= 247.5 && normalized < 292.5) return 'W'
  return 'NW'
}

/**
 * Directionから方位角（中心値）を取得
 */
export function directionToBearing(direction: Direction): number {
  const bearings: Record<Direction, number> = {
    N: 0,
    NE: 45,
    E: 90,
    SE: 135,
    S: 180,
    SW: 225,
    W: 270,
    NW: 315,
  }
  return bearings[direction]
}

/**
 * 周辺施設の種類定義
 */
export type PlaceType =
  | 'water' // 水（川、湖、海）
  | 'mountain' // 山
  | 'park' // 公園
  | 'temple' // 寺社
  | 'cemetery' // 墓地
  | 'hospital' // 病院
  | 'school' // 学校
  | 'station' // 駅
  | 'library' // 図書館

/**
 * 周辺施設情報
 */
export interface NearbyPlace {
  type: PlaceType
  name: string
  distance: number // メートル
  direction: Direction
  bearing: number
  impact: '吉' | '凶' | '中立'
  description: string
}

/**
 * Google Places APIのタイプをPlaceTypeにマッピング
 */
export function mapGooglePlaceType(types: string[]): PlaceType | null {
  if (types.includes('cemetery')) return 'cemetery'
  if (types.includes('hospital')) return 'hospital'
  if (types.includes('place_of_worship') || types.includes('church'))
    return 'temple'
  if (types.includes('school') || types.includes('university')) return 'school'
  if (types.includes('park')) return 'park'
  if (types.includes('library')) return 'library'
  if (
    types.includes('train_station') ||
    types.includes('subway_station') ||
    types.includes('transit_station')
  )
    return 'station'
  // water と mountain は Places API では直接取得できないため、別の方法が必要
  return null
}

/**
 * 周辺施設の風水的影響を評価
 */
export function evaluatePlaceImpact(
  type: PlaceType
): { impact: '吉' | '凶' | '中立'; description: string } {
  const evaluations: Record<
    PlaceType,
    { impact: '吉' | '凶' | '中立'; description: string }
  > = {
    water: {
      impact: '吉',
      description: '水は財運を象徴します。川や湖が近くにあると金運が良いとされています。',
    },
    mountain: {
      impact: '吉',
      description: '山は背後の支援を象徴します。安定感と守護のエネルギーをもたらします。',
    },
    park: {
      impact: '吉',
      description: '公園は開けた空間で気の流れが良く、健康運に良い影響があります。',
    },
    temple: {
      impact: '中立',
      description:
        '寺社は神聖な場所で、一般的には中立的ですが、近すぎると陰の気が強まる場合があります。',
    },
    cemetery: {
      impact: '凶',
      description: '墓地は陰の気が強く、住居に近いと健康運や活力に影響する可能性があります。',
    },
    hospital: {
      impact: '凶',
      description: '病院は病気の気が集まる場所で、住居には不向きとされています。',
    },
    school: {
      impact: '吉',
      description: '学校は活気があり、子供の成長や学業運に良い影響を与えます。',
    },
    library: {
      impact: '吉',
      description: '図書館は知識と学びの場で、文昌運（学業・知恵）を高める吉方位の施設です。',
    },
    station: {
      impact: '中立',
      description: '駅は利便性が高いですが、気の流れが激しいため、距離によって影響が変わります。',
    },
  }
  return evaluations[type]
}

/**
 * 2点間の距離を計算（ハヴァーサイン公式）
 * @returns 距離（メートル）
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3 // 地球の半径（メートル）
  const φ1 = toRadians(lat1)
  const φ2 = toRadians(lat2)
  const Δφ = toRadians(lat2 - lat1)
  const Δλ = toRadians(lon2 - lon1)

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return R * c
}

/**
 * 距離を人間が読みやすい形式に変換
 */
export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)}m`
  }
  return `${(meters / 1000).toFixed(1)}km`
}
