import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'
import {
  calculateKuaNumber,
  getDirectionFortunes,
  getLuckyColors,
  getLuckyItems,
  getDirectionAdvice,
  getBestDirections,
  KUA_NAMES,
  KUA_ELEMENTS,
  KUA_GROUPS,
  DIRECTION_NAMES,
  FORTUNE_MEANINGS,
  type KuaNumber,
  type Direction,
  type Fortune,
} from './utils/fengshui'

import {
  calculateBearing,
  bearingToDirection,
  calculateDistance,
  formatDistance,
  evaluatePlaceImpact,
  mapGooglePlaceType,
  type PlaceType,
} from './utils/location'

import { mainPage } from './pages'
import { analyzeFloorPlan, determineBaguaArea, getBaguaAdvice, BAGUA_INFO } from './utils/floorplan'
import { generateSessionId, checkDailyLimit, recordUsage, getUsageStatus } from './utils/rateLimit'

type Bindings = {
  GOOGLE_MAPS_API_KEY?: string
  GEMINI_API_KEY?: string
}

const app = new Hono<{ Bindings: Bindings }>()

// Enable CORS for API routes
app.use('/api/*', cors())

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }))

// API: Google Maps設定を取得
app.get('/api/map-config', async (c) => {
  const apiKey = c.env?.GOOGLE_MAPS_API_KEY || 'YOUR_API_KEY_HERE'
  return c.json({ apiKey })
})

// API: 住所からジオコーディング
app.get('/api/geocode', async (c) => {
  const address = c.req.query('address')
  const apiKey = c.env?.GOOGLE_MAPS_API_KEY

  if (!address) {
    return c.json({ error: '住所が指定されていません' }, 400)
  }

  if (!apiKey || apiKey === 'YOUR_API_KEY_HERE') {
    return c.json({ error: 'Google Maps APIキーが設定されていません' }, 500)
  }

  try {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`
    const response = await fetch(url)
    const data: any = await response.json()

    if (data.status !== 'OK' || !data.results || data.results.length === 0) {
      return c.json({ error: '住所が見つかりませんでした' }, 404)
    }

    const result = data.results[0]
    return c.json({
      lat: result.geometry.location.lat,
      lng: result.geometry.location.lng,
      formatted_address: result.formatted_address,
    })
  } catch (error) {
    console.error('Geocoding error:', error)
    return c.json({ error: 'ジオコーディングに失敗しました' }, 500)
  }
})

// API: 座標から逆ジオコーディング
app.get('/api/reverse-geocode', async (c) => {
  const lat = c.req.query('lat')
  const lng = c.req.query('lng')
  const apiKey = c.env?.GOOGLE_MAPS_API_KEY

  if (!lat || !lng) {
    return c.json({ error: '座標が指定されていません' }, 400)
  }

  if (!apiKey || apiKey === 'YOUR_API_KEY_HERE') {
    return c.json({ error: 'Google Maps APIキーが設定されていません' }, 500)
  }

  try {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`
    const response = await fetch(url)
    const data: any = await response.json()

    if (data.status !== 'OK' || !data.results || data.results.length === 0) {
      return c.json({ formatted_address: `緯度: ${lat}, 経度: ${lng}` })
    }

    const result = data.results[0]
    return c.json({
      formatted_address: result.formatted_address,
    })
  } catch (error) {
    console.error('Reverse geocoding error:', error)
    return c.json({ formatted_address: `緯度: ${lat}, 経度: ${lng}` })
  }
})

// API: 周辺施設を取得
app.get('/api/nearby-places', async (c) => {
  // 利用制限チェック
  const sessionId = await generateSessionId(c.req.raw);
  const limitCheck = await checkDailyLimit(sessionId, 'map');
  
  if (!limitCheck.allowed) {
    return c.json({ 
      error: '本日の地図診断回数を超えました',
      resetAt: limitCheck.resetAt,
      limitExceeded: true
    }, 429);
  }

  const lat = parseFloat(c.req.query('lat') || '0')
  const lng = parseFloat(c.req.query('lng') || '0')
  const radius = parseInt(c.req.query('radius') || '2000') // 2kmに拡大
  const apiKey = c.env?.GOOGLE_MAPS_API_KEY

  if (!lat || !lng) {
    return c.json({ error: '座標が指定されていません' }, 400)
  }

  if (!apiKey || apiKey === 'YOUR_API_KEY_HERE') {
    return c.json({ places: [] })
  }
  
  // 使用回数を記録
  await recordUsage(sessionId, 'map');

  try {
    // カテゴリ別に検索して、バランスよく結果を取得
    const searchCategories = [
      { types: ['park'], label: '吉' },  // 公園（吉）
      { types: ['school', 'university'], label: '吉' },  // 学校（吉）
      { types: ['library'], label: '吉' },  // 図書館（吉）
      { types: ['place_of_worship', 'church'], label: '中立' },  // 寺社（中立）
      { types: ['transit_station', 'train_station', 'subway_station'], label: '中立' },  // 駅（中立）
      { types: ['cemetery'], label: '凶' },  // 墓地（凶）
      { types: ['hospital'], label: '凶' },  // 病院（凶）
    ]

    const allPlaces: any[] = []
    
    // 各カテゴリで検索（並列実行）
    const searchPromises = searchCategories.map(async (category) => {
      const url = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${lat},${lng}&radius=${radius}&types=${category.types.join('|')}&key=${apiKey}`
      
      try {
        const response = await fetch(url)
        const data: any = await response.json()
        
        if (data.status === 'OK' && data.results) {
          return data.results.slice(0, 3) // 各カテゴリから最大3件
        }
      } catch (error) {
        console.error(`Search error for ${category.types}:`, error)
      }
      return []
    })

    const searchResults = await Promise.all(searchPromises)
    
    // 結果を統合
    searchResults.forEach((results) => {
      results.forEach((place: any) => {
        // 重複を避ける
        if (!allPlaces.some(p => p.place_id === place.place_id)) {
          allPlaces.push(place)
        }
      })
    })

    // 結果を処理
    const processedPlaces = allPlaces
      .map((place: any) => {
        const placeLat = place.geometry.location.lat
        const placeLng = place.geometry.location.lng
        const distance = calculateDistance(lat, lng, placeLat, placeLng)
        const bearing = calculateBearing(lat, lng, placeLat, placeLng)
        const direction = bearingToDirection(bearing)
        
        const placeType = mapGooglePlaceType(place.types)
        if (!placeType) return null

        const evaluation = evaluatePlaceImpact(placeType)

        return {
          type: placeType,
          name: place.name,
          distance: formatDistance(distance),
          distanceMeters: distance, // ソート用
          lat: placeLat,
          lng: placeLng,
          direction: DIRECTION_NAMES[direction],
          bearing,
          impact: evaluation.impact,
          description: evaluation.description,
        }
      })
      .filter((p: any) => p !== null)
      .sort((a: any, b: any) => a.distanceMeters - b.distanceMeters) // 距離順にソート
    
    // 各カテゴリから均等に取得（吉5件、中立5件、凶5件）
    const balancedPlaces: any[] = []
    const byImpact = {
      '吉': processedPlaces.filter((p: any) => p.impact === '吉').slice(0, 5),
      '中立': processedPlaces.filter((p: any) => p.impact === '中立').slice(0, 5),
      '凶': processedPlaces.filter((p: any) => p.impact === '凶').slice(0, 5),
    }
    
    // 吉、中立、凶の順に追加
    balancedPlaces.push(...byImpact['吉'])
    balancedPlaces.push(...byImpact['中立'])
    balancedPlaces.push(...byImpact['凶'])
    
    // distanceMetersを削除
    const places = balancedPlaces.map(({ distanceMeters, ...rest }) => rest)

    return c.json({ places })
  } catch (error) {
    console.error('Nearby places error:', error)
    return c.json({ places: [] })
  }
})

// API: 間取り図解析
app.post('/api/analyze-floorplan', async (c) => {
  try {
    // 利用制限チェック
    const sessionId = await generateSessionId(c.req.raw);
    const limitCheck = await checkDailyLimit(sessionId, 'floorplan');
    
    if (!limitCheck.allowed) {
      return c.json({ 
        error: '本日の間取り診断回数を超えました',
        resetAt: limitCheck.resetAt,
        limitExceeded: true
      }, 429);
    }

    const body = await c.req.json()
    const { image, kuaNumber } = body
    const apiKey = c.env?.GEMINI_API_KEY

    if (!image) {
      return c.json({ error: '画像データが必要です' }, 400)
    }

    if (!apiKey || apiKey === 'YOUR_API_KEY_HERE') {
      return c.json({ error: 'Gemini APIキーが設定されていません' }, 500)
    }
    
    // 使用回数を記録
    await recordUsage(sessionId, 'floorplan');

    // Base64データからヘッダーを除去
    const base64Data = image.replace(/^data:image\/\w+;base64,/, '')

    // Gemini APIで間取り図を解析
    const analysis = await analyzeFloorPlan(base64Data, apiKey)

    // 各部屋にバグアエリアを割り当て
    analysis.rooms = analysis.rooms.map((room) => {
      const centerX = room.position.x + room.position.width / 2
      const centerY = room.position.y + room.position.height / 2
      const baguaArea = determineBaguaArea(centerX, centerY, analysis.entrance?.direction)

      return {
        ...room,
        baguaArea,
      }
    })

    // 本命卦に基づいたアドバイスを追加
    if (kuaNumber) {
      const kuaAdvice = `あなたの本命卦は${kuaNumber}卦です。`
      analysis.suggestions.unshift(kuaAdvice)
    }

    // 各部屋のバグアアドバイスを追加
    analysis.rooms.forEach((room) => {
      if (room.baguaArea) {
        const advice = getBaguaAdvice(room.baguaArea, room.type)
        analysis.suggestions.push(`${room.name}: ${advice}`)
      }
    })

    // バグアマップ情報を追加
    const baguaMap = Object.entries(BAGUA_INFO).map(([area, info]) => ({
      area,
      ...info,
    }))

    return c.json({
      ...analysis,
      baguaMap,
    })
  } catch (error: any) {
    console.error('Floor plan analysis error:', error)
    return c.json(
      { error: '間取り図の解析に失敗しました: ' + error.message },
      500
    )
  }
})

// API: 風水診断
app.post('/api/diagnose', async (c) => {
  try {
    const body = await c.req.json()
    const { year, month, day, gender } = body

    // バリデーション
    if (!year || !month || !day || !gender) {
      return c.json({ error: '必須項目が不足しています' }, 400)
    }

    if (gender !== 'male' && gender !== 'female') {
      return c.json({ error: '性別が正しくありません' }, 400)
    }

    // 本命卦を計算
    const kua = calculateKuaNumber(
      parseInt(year),
      parseInt(month),
      parseInt(day),
      gender
    )

    // 方位別の吉凶を取得
    const directionFortunes = getDirectionFortunes(kua)

    // 五行属性
    const element = KUA_ELEMENTS[kua]

    // ラッキーカラー・アイテム
    const luckyColors = getLuckyColors(element)
    const luckyItems = getLuckyItems(element)

    // 用途別最適方位
    const bestDirections = getBestDirections(kua)

    // 各方位の詳細情報
    const directions: Record<
      Direction,
      {
        directionName: string
        fortune: Fortune
        description: string
        advice: string
        category: string
      }
    > = {} as any

    for (const [dir, fortune] of Object.entries(directionFortunes)) {
      const direction = dir as Direction
      const fortuneInfo = FORTUNE_MEANINGS[fortune]

      directions[direction] = {
        directionName: DIRECTION_NAMES[direction],
        fortune: fortune,
        description: fortuneInfo.description,
        advice: getDirectionAdvice(fortune, direction),
        category: fortuneInfo.category,
      }
    }

    // レスポンス
    const result = {
      kua,
      kuaName: KUA_NAMES[kua],
      element,
      group: KUA_GROUPS[kua],
      luckyColors,
      luckyItems,
      directions,
      bestDirections: {
        wealth: DIRECTION_NAMES[bestDirections.wealth],
        health: DIRECTION_NAMES[bestDirections.health],
        relationship: DIRECTION_NAMES[bestDirections.relationship],
        overall: DIRECTION_NAMES[bestDirections.overall],
      },
    }

    return c.json(result)
  } catch (error) {
    console.error('診断エラー:', error)
    return c.json({ error: '診断中にエラーが発生しました' }, 500)
  }
})

// API: 利用状況を取得
app.get('/api/usage-status', async (c) => {
  try {
    const sessionId = await generateSessionId(c.req.raw);
    const status = await getUsageStatus(sessionId);
    
    return c.json({
      map: {
        used: status.map.used,
        remaining: status.map.used ? 0 : 1,
        limit: 1,
        resetAt: status.map.resetAt
      },
      floorplan: {
        used: status.floorplan.used,
        remaining: status.floorplan.used ? 0 : 1,
        limit: 1,
        resetAt: status.floorplan.resetAt
      }
    });
  } catch (error) {
    console.error('Usage status error:', error);
    return c.json({ error: '利用状況の取得に失敗しました' }, 500);
  }
})

// メインページ
app.get('/', (c) => {
  return c.html(mainPage)
})

export default app
