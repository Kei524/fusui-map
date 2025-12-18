/**
 * Fusui Map - Frontend JavaScript
 */

// 診断結果を格納
let currentResult = null;

// 利用状況を取得・表示（グローバル関数）
window.loadUsageStatus = async function() {
  try {
    const response = await axios.get('/api/usage-status');
    const { map, floorplan } = response.data;
    
    // ヘッダーバッジを更新
    const mapUsage = document.getElementById('map-usage');
    const floorplanUsage = document.getElementById('floorplan-usage');
    const usageBadge = document.getElementById('usage-badge');
    
    if (mapUsage) {
      mapUsage.textContent = `${map.remaining}/${map.limit}`;
      mapUsage.className = map.remaining > 0 ? 'font-semibold text-green-600' : 'font-semibold text-red-600';
    }
    
    if (floorplanUsage) {
      floorplanUsage.textContent = `${floorplan.remaining}/${floorplan.limit}`;
      floorplanUsage.className = floorplan.remaining > 0 ? 'font-semibold text-green-600' : 'font-semibold text-red-600';
    }
    
    if (usageBadge) {
      usageBadge.classList.remove('hidden');
    }
  } catch (error) {
    console.error('Failed to load usage status:', error);
  }
}

// フォーム送信処理
document.addEventListener('DOMContentLoaded', () => {
  // 利用状況を読み込み
  window.loadUsageStatus();
  const form = document.getElementById('diagnosis-form');
  
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const year = parseInt(document.getElementById('year').value);
      const month = parseInt(document.getElementById('month').value);
      const day = parseInt(document.getElementById('day').value);
      const gender = document.getElementById('gender').value;
      
      // バリデーション
      if (!year || !month || !day || !gender) {
        alert('すべての項目を入力してください');
        return;
      }
      
      if (year < 1900 || year > 2100) {
        alert('年は1900年から2100年の範囲で入力してください');
        return;
      }
      
      if (month < 1 || month > 12) {
        alert('月は1から12の範囲で入力してください');
        return;
      }
      
      if (day < 1 || day > 31) {
        alert('日は1から31の範囲で入力してください');
        return;
      }
      
      // ローディング表示
      showLoading();
      
      try {
        // APIリクエスト
        const response = await axios.post('/api/diagnose', {
          year,
          month,
          day,
          gender
        });
        
        currentResult = response.data;
        displayResult(currentResult);
      } catch (error) {
        console.error('診断エラー:', error);
        alert('診断中にエラーが発生しました。もう一度お試しください。');
      } finally {
        hideLoading();
      }
    });
  }
});

// ローディング表示
function showLoading() {
  document.getElementById('loading').classList.remove('hidden');
  document.getElementById('result-container').classList.add('hidden');
}

// ローディング非表示
function hideLoading() {
  document.getElementById('loading').classList.add('hidden');
}

// 結果表示
function displayResult(result) {
  const container = document.getElementById('result-container');
  const content = document.getElementById('result-content');
  
  // 本命卦情報
  const kuaInfo = `
    <div class="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-6 mb-6">
      <h2 class="text-2xl font-bold text-gray-800 mb-4">
        <i class="fas fa-yin-yang mr-2 text-purple-600"></i>
        あなたの本命卦
      </h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="bg-white rounded-lg p-4 shadow-sm">
          <p class="text-gray-600 text-sm mb-1">本命卦</p>
          <p class="text-3xl font-bold text-purple-600">${result.kua}卦 - ${result.kuaName}</p>
        </div>
        <div class="bg-white rounded-lg p-4 shadow-sm">
          <p class="text-gray-600 text-sm mb-1">五行属性</p>
          <p class="text-3xl font-bold text-pink-600">${result.element}</p>
        </div>
        <div class="bg-white rounded-lg p-4 shadow-sm">
          <p class="text-gray-600 text-sm mb-1">命卦グループ</p>
          <p class="text-2xl font-bold text-indigo-600">${result.group}</p>
        </div>
        <div class="bg-white rounded-lg p-4 shadow-sm">
          <p class="text-gray-600 text-sm mb-1">基本性質</p>
          <p class="text-lg text-gray-700">${getElementDescription(result.element)}</p>
        </div>
      </div>
    </div>
  `;
  
  // ラッキーカラー・アイテム
  const luckyInfo = `
    <div class="bg-gradient-to-r from-blue-50 to-teal-50 rounded-lg p-6 mb-6">
      <h2 class="text-2xl font-bold text-gray-800 mb-4">
        <i class="fas fa-star mr-2 text-yellow-500"></i>
        あなたのラッキーアイテム
      </h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="bg-white rounded-lg p-4 shadow-sm">
          <p class="text-gray-600 text-sm mb-2">
            <i class="fas fa-palette mr-1"></i>
            ラッキーカラー
          </p>
          <div class="flex flex-wrap gap-2">
            ${result.luckyColors.map(color => `
              <span class="px-3 py-1 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 rounded-full text-sm font-medium">
                ${color}
              </span>
            `).join('')}
          </div>
        </div>
        <div class="bg-white rounded-lg p-4 shadow-sm">
          <p class="text-gray-600 text-sm mb-2">
            <i class="fas fa-gift mr-1"></i>
            ラッキーアイテム
          </p>
          <div class="flex flex-wrap gap-2">
            ${result.luckyItems.map(item => `
              <span class="px-3 py-1 bg-gradient-to-r from-blue-100 to-teal-100 text-blue-700 rounded-full text-sm font-medium">
                ${item}
              </span>
            `).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
  
  // 方位羅盤
  const compass = `
    <div class="bg-white rounded-lg p-6 mb-6 shadow-lg">
      <h2 class="text-2xl font-bold text-gray-800 mb-4">
        <i class="fas fa-compass mr-2 text-blue-600"></i>
        あなたの吉凶方位羅盤
      </h2>
      <div class="relative w-full max-w-md mx-auto aspect-square">
        ${renderCompass(result.directions)}
      </div>
      <div class="mt-4 grid grid-cols-2 md:grid-cols-4 gap-2">
        <div class="text-center">
          <div class="w-4 h-4 bg-green-500 rounded-full inline-block mr-1"></div>
          <span class="text-sm">大吉</span>
        </div>
        <div class="text-center">
          <div class="w-4 h-4 bg-blue-400 rounded-full inline-block mr-1"></div>
          <span class="text-sm">中吉</span>
        </div>
        <div class="text-center">
          <div class="w-4 h-4 bg-gray-400 rounded-full inline-block mr-1"></div>
          <span class="text-sm">平</span>
        </div>
        <div class="text-center">
          <div class="w-4 h-4 bg-red-500 rounded-full inline-block mr-1"></div>
          <span class="text-sm">凶</span>
        </div>
      </div>
    </div>
  `;
  
  // 用途別最適方位
  const bestDirections = `
    <div class="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6 mb-6">
      <h2 class="text-2xl font-bold text-gray-800 mb-4">
        <i class="fas fa-bullseye mr-2 text-green-600"></i>
        用途別最適方位
      </h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="bg-white rounded-lg p-4 shadow-sm border-l-4 border-yellow-500">
          <p class="text-lg font-bold text-gray-800 mb-1">
            <i class="fas fa-coins mr-2 text-yellow-500"></i>
            財運
          </p>
          <p class="text-2xl font-bold text-green-600">${result.bestDirections.wealth}</p>
          <p class="text-sm text-gray-600 mt-2">デスクや金庫をこの方位に配置</p>
        </div>
        <div class="bg-white rounded-lg p-4 shadow-sm border-l-4 border-red-500">
          <p class="text-lg font-bold text-gray-800 mb-1">
            <i class="fas fa-heartbeat mr-2 text-red-500"></i>
            健康
          </p>
          <p class="text-2xl font-bold text-green-600">${result.bestDirections.health}</p>
          <p class="text-sm text-gray-600 mt-2">寝室や食事の場所をこの方位に</p>
        </div>
        <div class="bg-white rounded-lg p-4 shadow-sm border-l-4 border-pink-500">
          <p class="text-lg font-bold text-gray-800 mb-1">
            <i class="fas fa-heart mr-2 text-pink-500"></i>
            恋愛・人間関係
          </p>
          <p class="text-2xl font-bold text-green-600">${result.bestDirections.relationship}</p>
          <p class="text-sm text-gray-600 mt-2">リビングや対面の場をこの方位に</p>
        </div>
        <div class="bg-white rounded-lg p-4 shadow-sm border-l-4 border-blue-500">
          <p class="text-lg font-bold text-gray-800 mb-1">
            <i class="fas fa-home mr-2 text-blue-500"></i>
            安定・全般
          </p>
          <p class="text-2xl font-bold text-green-600">${result.bestDirections.overall}</p>
          <p class="text-sm text-gray-600 mt-2">安定を求める場合の基本方位</p>
        </div>
      </div>
    </div>
  `;
  
  // 詳細アドバイス
  const adviceList = Object.entries(result.directions)
    .map(([dir, info]) => `
      <div class="bg-white rounded-lg p-4 shadow-sm border-l-4 ${getFortuneColor(info.category)}">
        <div class="flex items-center justify-between mb-2">
          <h3 class="text-lg font-bold text-gray-800">${info.directionName} (${dir})</h3>
          <span class="px-3 py-1 rounded-full text-sm font-bold ${getCategoryBadge(info.category)}">
            ${info.category}
          </span>
        </div>
        <p class="text-sm text-gray-600 mb-2">
          <span class="font-bold text-purple-600">${info.fortune}</span> - ${info.description}
        </p>
        <p class="text-sm text-gray-700">${info.advice}</p>
      </div>
    `).join('');
  
  const detailedAdvice = `
    <div class="bg-white rounded-lg p-6 shadow-lg">
      <h2 class="text-2xl font-bold text-gray-800 mb-4">
        <i class="fas fa-lightbulb mr-2 text-yellow-500"></i>
        各方位の詳細アドバイス
      </h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${adviceList}
      </div>
    </div>
  `;
  
  // SNSシェアボタン
  const shareSection = `
    <div class="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mt-6 shadow-lg">
      <h2 class="text-2xl font-bold text-gray-800 mb-4">
        <i class="fas fa-share-alt mr-2 text-blue-600"></i>
        診断結果をシェアしよう
      </h2>
      <p class="text-gray-600 mb-4">
        友達や家族にもあなたの風水診断結果をシェアしませんか？
      </p>
      <div class="flex flex-wrap gap-3 justify-center">
        <button onclick="shareToTwitter(currentResult)" class="share-button bg-[#1DA1F2] hover:bg-[#1a8cd8] text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center shadow-md hover:shadow-lg">
          <i class="fab fa-twitter mr-2"></i>
          Twitter
        </button>
        <button onclick="shareToFacebook(currentResult)" class="share-button bg-[#1877F2] hover:bg-[#166fe5] text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center shadow-md hover:shadow-lg">
          <i class="fab fa-facebook-f mr-2"></i>
          Facebook
        </button>
        <button onclick="shareToLine(currentResult)" class="share-button bg-[#00B900] hover:bg-[#00a000] text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center shadow-md hover:shadow-lg">
          <i class="fab fa-line mr-2"></i>
          LINE
        </button>
        <button onclick="copyLink(currentResult)" class="share-button bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center shadow-md hover:shadow-lg">
          <i class="fas fa-link mr-2"></i>
          リンクコピー
        </button>
      </div>
    </div>
  `;
  
  // アフィリエイトリンク（ラッキーカラーベース）
  const affiliateSection = `
    <div class="bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg p-6 mt-6 shadow-lg">
      <h2 class="text-2xl font-bold text-gray-800 mb-4">
        <i class="fas fa-shopping-bag mr-2 text-amber-600"></i>
        運気アップのおすすめアイテム
      </h2>
      <p class="text-gray-600 mb-4">
        あなたのラッキーカラーを取り入れて、さらに運気を高めましょう
      </p>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${result.luckyColors.slice(0, 2).map(color => `
          <a href="https://hb.afl.rakuten.co.jp/hgc/g00q0724.2bo11c45.g00q0724.2bo12179/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F${encodeURIComponent(color + ' インテリア 風水')}%2F" 
             target="_blank" 
             rel="noopener noreferrer"
             class="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow border-l-4 border-amber-500 flex items-center justify-between group">
            <div>
              <p class="font-bold text-gray-800 mb-1">
                <i class="fas fa-tag mr-2 text-amber-600"></i>
                ${color}のインテリア雑貨
              </p>
              <p class="text-sm text-gray-600">楽天市場で探す</p>
            </div>
            <i class="fas fa-external-link-alt text-gray-400 group-hover:text-amber-600 transition-colors"></i>
          </a>
        `).join('')}
        
        <a href="https://www.amazon.co.jp/s?k=${encodeURIComponent('風水 開運 グッズ')}&tag=YOUR_AMAZON_ID" 
           target="_blank" 
           rel="noopener noreferrer"
           class="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow border-l-4 border-blue-500 flex items-center justify-between group">
          <div>
            <p class="font-bold text-gray-800 mb-1">
              <i class="fas fa-gift mr-2 text-blue-600"></i>
              開運グッズコレクション
            </p>
            <p class="text-sm text-gray-600">Amazonで探す</p>
          </div>
          <i class="fas fa-external-link-alt text-gray-400 group-hover:text-blue-600 transition-colors"></i>
        </a>
        
        <a href="https://suumo.jp/chintai/" 
           target="_blank" 
           rel="noopener noreferrer"
           class="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow border-l-4 border-green-500 flex items-center justify-between group">
          <div>
            <p class="font-bold text-gray-800 mb-1">
              <i class="fas fa-home mr-2 text-green-600"></i>
              風水に良い物件を探す
            </p>
            <p class="text-sm text-gray-600">SUUMOで検索</p>
          </div>
          <i class="fas fa-external-link-alt text-gray-400 group-hover:text-green-600 transition-colors"></i>
        </a>
      </div>
      <p class="text-xs text-gray-500 mt-4 text-center">
        ※ アフィリエイトリンクを含みます。商品購入により当サイトが収益を得る場合があります。
      </p>
    </div>
  `;
  
  content.innerHTML = kuaInfo + luckyInfo + compass + bestDirections + detailedAdvice + shareSection + affiliateSection;
  container.classList.remove('hidden');
  
  // 結果までスクロール
  container.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// 五行の説明
function getElementDescription(element) {
  const descriptions = {
    '木': '成長・発展・創造性',
    '火': '情熱・活動・明るさ',
    '土': '安定・調和・包容力',
    '金': '義理・正義・決断力',
    '水': '知恵・柔軟性・適応力'
  };
  return descriptions[element] || '';
}

// 吉凶カテゴリーの色
function getFortuneColor(category) {
  const colors = {
    '大吉': 'border-green-500',
    '中吉': 'border-blue-400',
    '小吉': 'border-blue-300',
    '平': 'border-gray-400',
    '小凶': 'border-orange-400',
    '中凶': 'border-red-400',
    '大凶': 'border-red-600'
  };
  return colors[category] || 'border-gray-300';
}

// カテゴリーバッジの色
function getCategoryBadge(category) {
  const badges = {
    '大吉': 'bg-green-500 text-white',
    '中吉': 'bg-blue-400 text-white',
    '小吉': 'bg-blue-300 text-white',
    '平': 'bg-gray-400 text-white',
    '小凶': 'bg-orange-400 text-white',
    '中凶': 'bg-red-400 text-white',
    '大凶': 'bg-red-600 text-white'
  };
  return badges[category] || 'bg-gray-300 text-white';
}

// 方位羅盤のレンダリング
function renderCompass(directions) {
  const dirOrder = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const positions = [
    { top: '0%', left: '50%', transform: 'translate(-50%, -50%)' },      // N
    { top: '15%', left: '85%', transform: 'translate(-50%, -50%)' },     // NE
    { top: '50%', left: '100%', transform: 'translate(-50%, -50%)' },    // E
    { top: '85%', left: '85%', transform: 'translate(-50%, -50%)' },     // SE
    { top: '100%', left: '50%', transform: 'translate(-50%, -50%)' },    // S
    { top: '85%', left: '15%', transform: 'translate(-50%, -50%)' },     // SW
    { top: '50%', left: '0%', transform: 'translate(-50%, -50%)' },      // W
    { top: '15%', left: '15%', transform: 'translate(-50%, -50%)' }      // NW
  ];
  
  const compassSvg = `
    <svg viewBox="0 0 400 400" class="w-full h-full">
      <!-- 円形の背景 -->
      <circle cx="200" cy="200" r="180" fill="#f3f4f6" stroke="#d1d5db" stroke-width="2"/>
      <circle cx="200" cy="200" r="150" fill="white" stroke="#d1d5db" stroke-width="1"/>
      
      <!-- 8方位の線 -->
      <line x1="200" y1="20" x2="200" y2="380" stroke="#e5e7eb" stroke-width="1"/>
      <line x1="20" y1="200" x2="380" y2="200" stroke="#e5e7eb" stroke-width="1"/>
      <line x1="60" y1="60" x2="340" y2="340" stroke="#e5e7eb" stroke-width="1"/>
      <line x1="340" y1="60" x2="60" y2="340" stroke="#e5e7eb" stroke-width="1"/>
      
      <!-- 中心点 -->
      <circle cx="200" cy="200" r="30" fill="#6366f1" opacity="0.2"/>
      <circle cx="200" cy="200" r="5" fill="#4f46e5"/>
      
      <!-- 方位の円 -->
      ${dirOrder.map((dir, i) => {
        const info = directions[dir];
        const angle = (i * 45 - 90) * Math.PI / 180;
        const radius = 120;
        const x = 200 + radius * Math.cos(angle);
        const y = 200 + radius * Math.sin(angle);
        const color = getCompassColor(info.category);
        
        return `
          <g>
            <circle cx="${x}" cy="${y}" r="35" fill="${color}" opacity="0.9" stroke="white" stroke-width="2"/>
            <text x="${x}" y="${y - 5}" text-anchor="middle" font-size="14" font-weight="bold" fill="white">
              ${info.directionName}
            </text>
            <text x="${x}" y="${y + 10}" text-anchor="middle" font-size="10" fill="white">
              ${info.fortune}
            </text>
          </g>
        `;
      }).join('')}
    </svg>
  `;
  
  return compassSvg;
}

// 羅盤の色
function getCompassColor(category) {
  const colors = {
    '大吉': '#22c55e',
    '中吉': '#60a5fa',
    '小吉': '#93c5fd',
    '平': '#9ca3af',
    '小凶': '#fb923c',
    '中凶': '#f87171',
    '大凶': '#dc2626'
  };
  return colors[category] || '#9ca3af';
}
