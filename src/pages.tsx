/**
 * HTML page templates
 */

export const mainPage = `
<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Fusui Map - AI風水診断</title>
    <meta name="description" content="生年月日から本命卦を計算し、あなたの吉凶方位を診断します。AIで間取り図も解析できます。">
    
    <!-- OGP Meta Tags -->
    <meta property="og:title" content="Fusui Map - AI風水診断">
    <meta property="og:description" content="生年月日から本命卦を計算し、吉凶方位を診断。AIで間取り図の風水分析も無料で！">
    <meta property="og:type" content="website">
    <meta property="og:url" content="https://fusui-map.pages.dev">
    <meta property="og:image" content="https://fusui-map.pages.dev/static/ogp-image.png">
    <meta property="og:site_name" content="Fusui Map">
    <meta property="og:locale" content="ja_JP">
    
    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="Fusui Map - AI風水診断">
    <meta name="twitter:description" content="生年月日から本命卦を計算し、吉凶方位を診断。AIで間取り図の風水分析も無料で！">
    <meta name="twitter:image" content="https://fusui-map.pages.dev/static/ogp-image.png">
    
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
                <div class="flex items-center gap-4">
                    <!-- 利用状況バッジ -->
                    <div id="usage-badge" class="hidden md:flex items-center gap-2 text-xs">
                        <div class="usage-item">
                            <i class="fas fa-map-marked-alt text-blue-600"></i>
                            <span id="map-usage" class="font-semibold">-/-</span>
                        </div>
                        <div class="usage-item">
                            <i class="fas fa-home text-purple-600"></i>
                            <span id="floorplan-usage" class="font-semibold">-/-</span>
                        </div>
                    </div>
                    <div class="text-sm text-gray-600">
                        <i class="fas fa-compass mr-1"></i>
                        AI風水診断
                    </div>
                </div>
            </div>
        </div>
    </header>

    <!-- メインコンテンツ -->
    <main class="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <!-- 広告スペース: トップバナー（レスポンシブ） -->
        <div class="ad-container mb-8 flex justify-center" id="ad-top-banner">
            <!-- AdSense審査後にコードを挿入 -->
            <div class="ad-placeholder" style="background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%); padding: 20px; text-align: center; border: 2px dashed #d1d5db; border-radius: 8px; width: 100%; max-width: 728px; min-height: 90px; display: flex; align-items: center; justify-content: center;">
                <div>
                    <i class="fas fa-ad text-gray-400 text-3xl mb-2"></i>
                    <p style="color: #9ca3af; font-size: 14px; margin: 0;">広告スペース（レスポンシブ）</p>
                </div>
            </div>
        </div>

        <!-- イントロダクション -->
        <div class="text-center mb-12 fade-in">
            <h2 class="text-4xl font-bold text-gray-800 mb-4">
                あなたの風水を無料診断
            </h2>
            <p class="text-lg text-gray-600 max-w-2xl mx-auto">
                生年月日と性別を入力するだけで、八宅派風水に基づく本命卦を計算。<br>
                吉凶方位、ラッキーカラー、最適な部屋配置をお知らせします。<br>
                <span class="font-bold text-purple-600">Phase 2: 地図で方位を確認できます！</span>
            </p>
        </div>

        <!-- タブナビゲーション -->
        <div class="mb-8">
            <div class="border-b border-gray-200">
                <nav class="flex -mb-px space-x-4 justify-center flex-wrap" aria-label="Tabs">
                    <button
                        onclick="switchTab('diagnosis')"
                        class="tab-button border-purple-600 text-purple-600 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm"
                    >
                        <i class="fas fa-user-circle mr-2"></i>
                        基本診断
                    </button>
                    <button
                        onclick="switchTab('map')"
                        class="tab-button border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm"
                    >
                        <i class="fas fa-map-marked-alt mr-2"></i>
                        地図で確認
                    </button>
                    <button
                        onclick="switchTab('floorplan')"
                        class="tab-button border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm"
                    >
                        <i class="fas fa-home mr-2"></i>
                        間取り診断
                    </button>
                </nav>
            </div>
        </div>

        <!-- 診断タブ -->
        <div id="diagnosis-tab" class="tab-content">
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

            <!-- 広告スペース: フォーム下（レスポンシブ） -->
            <div class="ad-container my-8 flex justify-center" id="ad-below-form">
                <div class="ad-placeholder" style="background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%); padding: 20px; text-align: center; border: 2px dashed #d1d5db; border-radius: 8px; width: 100%; max-width: 728px; min-height: 90px; display: flex; align-items: center; justify-content: center;">
                    <div>
                        <i class="fas fa-ad text-gray-400 text-3xl mb-2"></i>
                        <p style="color: #9ca3af; font-size: 14px; margin: 0;">広告スペース（レスポンシブ）</p>
                    </div>
                </div>
            </div>

            <!-- ローディング -->
            <div id="loading" class="hidden text-center my-12">
                <div class="spinner mx-auto mb-4"></div>
                <p class="text-lg text-gray-600">診断中...</p>
            </div>

            <!-- 診断結果 -->
            <div id="result-container" class="hidden fade-in">
                <!-- 広告スペース: 診断結果上（レスポンシブ） -->
                <div class="ad-container my-8 flex justify-center" id="ad-above-result">
                    <div class="ad-placeholder" style="background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%); padding: 20px; text-align: center; border: 2px dashed #d1d5db; border-radius: 8px; width: 100%; max-width: 728px; min-height: 90px; display: flex; align-items: center; justify-content: center;">
                        <div>
                            <i class="fas fa-ad text-gray-400 text-3xl mb-2"></i>
                            <p style="color: #9ca3af; font-size: 14px; margin: 0;">広告スペース（レスポンシブ）</p>
                        </div>
                    </div>
                </div>

                <div id="result-content"></div>

                <!-- 広告スペース: 診断結果下（レスポンシブ） -->
                <div class="ad-container my-8 flex justify-center" id="ad-below-result">
                    <div class="ad-placeholder" style="background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%); padding: 20px; text-align: center; border: 2px dashed #d1d5db; border-radius: 8px; width: 100%; max-width: 728px; min-height: 90px; display: flex; align-items: center; justify-content: center;">
                        <div>
                            <i class="fas fa-ad text-gray-400 text-3xl mb-2"></i>
                            <p style="color: #9ca3af; font-size: 14px; margin: 0;">広告スペース（レスポンシブ）</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 地図タブ -->
        <div id="map-tab" class="tab-content hidden">
            <div class="bg-white rounded-xl shadow-xl p-6 mb-6">
                <h3 class="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                    <i class="fas fa-map-marked-alt mr-3 text-purple-600"></i>
                    地図で方位を確認
                </h3>

                <!-- 住所検索 -->
                <div class="mb-6">
                    <label class="block text-sm font-bold text-gray-700 mb-2">
                        <i class="fas fa-search mr-2 text-blue-600"></i>
                        住所を検索
                    </label>
                    <div class="flex gap-2">
                        <input
                            type="text"
                            id="address-input"
                            placeholder="例: 東京都渋谷区..."
                            class="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                        <button
                            onclick="searchAddress()"
                            class="px-6 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            <i class="fas fa-search"></i>
                        </button>
                        <button
                            onclick="getCurrentLocation()"
                            class="px-6 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors"
                            title="現在地を取得"
                        >
                            <i class="fas fa-location-arrow"></i>
                        </button>
                    </div>
                </div>

                <!-- 現在の位置情報 -->
                <div class="mb-4 p-4 bg-gray-50 rounded-lg">
                    <p class="text-sm text-gray-600 mb-1">
                        <i class="fas fa-map-pin mr-2"></i>
                        現在の位置
                    </p>
                    <p id="current-location-text" class="text-gray-800 font-medium">
                        地図をクリックまたは住所を検索してください
                    </p>
                </div>

                <!-- マップローディング -->
                <div id="map-loading" class="hidden text-center py-4">
                    <div class="spinner mx-auto mb-2"></div>
                    <p class="text-sm text-gray-600">読み込み中...</p>
                </div>

                <!-- 地図表示エリア -->
                <div id="map-canvas" class="w-full h-96 rounded-lg border-2 border-gray-200 mb-6"></div>

                <!-- 周辺施設情報 -->
                <div class="mt-6">
                    <h4 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                        <i class="fas fa-building mr-2 text-orange-600"></i>
                        周辺環境の風水チェック
                    </h4>
                    <div id="nearby-places-list" class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <p class="text-gray-500 text-center py-4 col-span-full">
                            位置を指定すると周辺環境を分析します
                        </p>
                    </div>
                </div>
            </div>

            <!-- 注意事項 -->
            <div class="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                <div class="flex">
                    <i class="fas fa-info-circle text-yellow-400 mr-3 mt-1"></i>
                    <div>
                        <h4 class="font-bold text-yellow-800 mb-2">ご利用前に</h4>
                        <p class="text-sm text-yellow-700">
                            地図機能を利用するには、Google Maps APIキーの設定が必要です。<br>
                            APIキーが設定されていない場合は、管理者にお問い合わせください。
                        </p>
                    </div>
                </div>
            </div>
        </div>

        <!-- 間取り診断タブ -->
        <div id="floorplan-tab" class="tab-content hidden">
            <div class="bg-white rounded-xl shadow-xl p-6 mb-6">
                <h3 class="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                    <i class="fas fa-home mr-3 text-purple-600"></i>
                    間取り図をAIで解析
                </h3>

                <p class="text-gray-600 mb-6">
                    間取り図をアップロードすると、Google Gemini AIが自動で部屋を認識し、
                    バグアマップ（八卦）に基づいた風水診断を行います。
                </p>

                <!-- アップロードエリア -->
                <div id="drop-zone" class="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-purple-500 hover:bg-purple-50 transition-colors mb-6">
                    <div id="upload-placeholder">
                        <i class="fas fa-cloud-upload-alt text-6xl text-gray-400 mb-4"></i>
                        <p class="text-lg text-gray-700 mb-2">クリックまたはドラッグ＆ドロップ</p>
                        <p class="text-sm text-gray-500">PNG, JPG, GIF (最大10MB)</p>
                    </div>
                    <div id="image-preview" class="hidden"></div>
                    <input type="file" id="floorplan-upload" accept="image/*" class="hidden">
                </div>

                <!-- 解析ボタン -->
                <button
                    id="analyze-button"
                    onclick="analyzeFloorPlan()"
                    class="hidden w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-4 px-6 rounded-lg hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-4 focus:ring-purple-300 transition-all duration-300 flex items-center justify-center"
                >
                    <i class="fas fa-magic mr-2"></i>
                    AIで解析する
                </button>

                <!-- ローディング -->
                <div id="floorplan-loading" class="hidden text-center my-12">
                    <div class="spinner mx-auto mb-4"></div>
                    <p class="text-lg text-gray-600">AI解析中...</p>
                    <p class="text-sm text-gray-500 mt-2">30秒ほどお待ちください</p>
                </div>

                <!-- 解析結果 -->
                <div id="floorplan-result" class="hidden mt-8">
                    <div id="floorplan-result-content"></div>
                </div>
            </div>

            <!-- 注意事項 -->
            <div class="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
                <div class="flex">
                    <i class="fas fa-info-circle text-blue-400 mr-3 mt-1"></i>
                    <div>
                        <h4 class="font-bold text-blue-800 mb-2">ご利用にあたって</h4>
                        <ul class="text-sm text-blue-700 list-disc list-inside space-y-1">
                            <li>Google Gemini AIを使用します（無料枠: 1日1,500回）</li>
                            <li>間取り図は保存されません（プライバシー保護）</li>
                            <li>解析精度はAIの判断によります</li>
                            <li>診断結果は参考情報としてお楽しみください</li>
                        </ul>
                    </div>
                </div>
            </div>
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

    <!-- 広告スペース: フッター上（レスポンシブ） -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div class="ad-container flex justify-center" id="ad-before-footer">
            <div class="ad-placeholder" style="background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%); padding: 20px; text-align: center; border: 2px dashed #d1d5db; border-radius: 8px; width: 100%; max-width: 728px; min-height: 90px; display: flex; align-items: center; justify-content: center;">
                <div>
                    <i class="fas fa-ad text-gray-400 text-3xl mb-2"></i>
                    <p style="color: #9ca3af; font-size: 14px; margin: 0;">広告スペース（レスポンシブ）</p>
                </div>
            </div>
        </div>
    </div>

    <!-- フッター -->
    <footer class="bg-white mt-16 py-8 border-t border-gray-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div class="mb-4">
                <a href="#" onclick="alert('プライバシーポリシーページは準備中です。詳細はPRIVACY_POLICY.mdをご覧ください。'); return false;" class="text-sm text-gray-600 hover:text-purple-600 mx-2 underline">プライバシーポリシー</a>
                <span class="text-gray-400">|</span>
                <a href="#" onclick="alert('お問い合わせページは準備中です。'); return false;" class="text-sm text-gray-600 hover:text-purple-600 mx-2 underline">お問い合わせ</a>
            </div>
            <p class="text-gray-600">
                &copy; 2025 Fusui Map. All rights reserved.
            </p>
            <p class="text-xs text-gray-500 mt-2">
                Phase 3: AI間取り診断機能を追加しました 🏠🤖
            </p>
            <p class="text-xs text-gray-400 mt-2">
                当サイトではGoogle AdSenseを使用しています。広告配信にCookieを使用する場合があります。
            </p>
        </div>
    </footer>

    <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
    <script src="/static/share.js"></script>
    <script src="/static/app.js"></script>
    <script src="/static/map.js"></script>
    <script src="/static/floorplan.js"></script>
</body>
</html>
`
