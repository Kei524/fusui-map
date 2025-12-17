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

const app = new Hono()

// Enable CORS for API routes
app.use('/api/*', cors())

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }))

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

// メインページ
app.get('/', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="ja">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Fusui Map - AI風水診断</title>
        <meta name="description" content="生年月日から本命卦を計算し、あなたの吉凶方位を診断します。八宅派風水に基づく無料の風水診断サービス。">
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <link href="/static/styles.css" rel="stylesheet">
    </head>
    <body class="bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 min-h-screen">
        <!-- ヘッダー -->
        <header class="bg-white shadow-md sticky top-0 z-50">
            <div class="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
                <div class="flex items-center justify-between">
                    <div class="flex items-center">
                        <i class="fas fa-yin-yang text-3xl text-purple-600 mr-3"></i>
                        <h1 class="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                            Fusui Map
                        </h1>
                    </div>
                    <div class="text-sm text-gray-600">
                        <i class="fas fa-compass mr-1"></i>
                        AI風水診断
                    </div>
                </div>
            </div>
        </header>

        <!-- メインコンテンツ -->
        <main class="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
            <!-- イントロダクション -->
            <div class="text-center mb-12 fade-in">
                <h2 class="text-4xl font-bold text-gray-800 mb-4">
                    あなたの風水を無料診断
                </h2>
                <p class="text-lg text-gray-600 max-w-2xl mx-auto">
                    生年月日と性別を入力するだけで、八宅派風水に基づく本命卦を計算。<br>
                    吉凶方位、ラッキーカラー、最適な部屋配置をお知らせします。
                </p>
            </div>

            <!-- 診断フォーム -->
            <div class="max-w-2xl mx-auto mb-12 fade-in">
                <div class="bg-white rounded-xl shadow-xl p-6 sm:p-8 hover-lift">
                    <h3 class="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                        <i class="fas fa-user-circle mr-3 text-purple-600"></i>
                        基本情報を入力
                    </h3>
                    
                    <form id="diagnosis-form" class="space-y-6">
                        <!-- 生年月日 -->
                        <div>
                            <label class="block text-sm font-bold text-gray-700 mb-2">
                                <i class="fas fa-calendar-alt mr-2 text-blue-600"></i>
                                生年月日
                            </label>
                            <div class="grid grid-cols-3 gap-3">
                                <div>
                                    <input
                                        type="number"
                                        id="year"
                                        placeholder="年"
                                        min="1900"
                                        max="2100"
                                        required
                                        class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    />
                                    <span class="text-xs text-gray-500 mt-1 block">年</span>
                                </div>
                                <div>
                                    <input
                                        type="number"
                                        id="month"
                                        placeholder="月"
                                        min="1"
                                        max="12"
                                        required
                                        class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    />
                                    <span class="text-xs text-gray-500 mt-1 block">月</span>
                                </div>
                                <div>
                                    <input
                                        type="number"
                                        id="day"
                                        placeholder="日"
                                        min="1"
                                        max="31"
                                        required
                                        class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    />
                                    <span class="text-xs text-gray-500 mt-1 block">日</span>
                                </div>
                            </div>
                        </div>

                        <!-- 性別 -->
                        <div>
                            <label class="block text-sm font-bold text-gray-700 mb-2">
                                <i class="fas fa-venus-mars mr-2 text-pink-600"></i>
                                性別
                            </label>
                            <select
                                id="gender"
                                required
                                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            >
                                <option value="">選択してください</option>
                                <option value="male">男性</option>
                                <option value="female">女性</option>
                            </select>
                        </div>

                        <!-- 送信ボタン -->
                        <button
                            type="submit"
                            class="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-4 px-6 rounded-lg hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-4 focus:ring-purple-300 transition-all duration-300 flex items-center justify-center"
                        >
                            <i class="fas fa-compass mr-2"></i>
                            今すぐ診断する
                        </button>
                    </form>
                </div>
            </div>

            <!-- ローディング -->
            <div id="loading" class="hidden text-center my-12">
                <div class="spinner mx-auto mb-4"></div>
                <p class="text-lg text-gray-600">診断中...</p>
            </div>

            <!-- 診断結果 -->
            <div id="result-container" class="hidden fade-in">
                <div id="result-content"></div>
            </div>

            <!-- フッター情報 -->
            <div class="mt-16 text-center text-sm text-gray-600">
                <p class="mb-2">
                    <i class="fas fa-info-circle mr-1"></i>
                    このサービスは八宅派風水の理論に基づいています
                </p>
                <p>
                    診断結果は参考情報としてお楽しみください
                </p>
            </div>
        </main>

        <!-- フッター -->
        <footer class="bg-white mt-16 py-8 border-t border-gray-200">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <p class="text-gray-600">
                    &copy; 2025 Fusui Map. All rights reserved.
                </p>
            </div>
        </footer>

        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="/static/app.js"></script>
    </body>
    </html>
  `)
})

export default app
