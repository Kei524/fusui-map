/**
 * Fusui Map - Floor Plan Analysis
 */

let uploadedImage = null;
let analysisResult = null;

// ファイル選択時の処理
document.addEventListener('DOMContentLoaded', () => {
  const fileInput = document.getElementById('floorplan-upload');
  const dropZone = document.getElementById('drop-zone');
  
  if (fileInput && dropZone) {
    // ファイル選択
    fileInput.addEventListener('change', handleFileSelect);
    
    // ドラッグ&ドロップ
    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('border-purple-500', 'bg-purple-50');
    });
    
    dropZone.addEventListener('dragleave', () => {
      dropZone.classList.remove('border-purple-500', 'bg-purple-50');
    });
    
    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('border-purple-500', 'bg-purple-50');
      
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleFile(files[0]);
      }
    });
    
    // クリックでファイル選択
    dropZone.addEventListener('click', () => {
      fileInput.click();
    });
  }
});

// ファイル選択処理
function handleFileSelect(e) {
  const file = e.target.files[0];
  if (file) {
    handleFile(file);
  }
}

// ファイル処理
function handleFile(file) {
  if (!file.type.match('image.*')) {
    alert('画像ファイルを選択してください');
    return;
  }
  
  const reader = new FileReader();
  reader.onload = (e) => {
    uploadedImage = e.target.result;
    displayUploadedImage(uploadedImage);
  };
  reader.readAsDataURL(file);
}

// アップロードした画像を表示
function displayUploadedImage(imageData) {
  const preview = document.getElementById('image-preview');
  const placeholder = document.getElementById('upload-placeholder');
  const analyzeBtn = document.getElementById('analyze-button');
  
  if (preview && placeholder && analyzeBtn) {
    preview.innerHTML = `<img src="${imageData}" class="max-w-full h-auto rounded-lg shadow-lg" alt="間取り図">`;
    placeholder.classList.add('hidden');
    preview.classList.remove('hidden');
    analyzeBtn.classList.remove('hidden');
  }
}

// 間取り図を解析
async function analyzeFloorPlan() {
  if (!uploadedImage) {
    alert('画像をアップロードしてください');
    return;
  }
  
  // ローディング表示
  showFloorPlanLoading(true);
  
  try {
    // 本命卦を取得（診断済みの場合）
    const kuaNumber = currentResult?.kua;
    
    const response = await axios.post('/api/analyze-floorplan', {
      image: uploadedImage,
      kuaNumber: kuaNumber
    });
    
    analysisResult = response.data;
    displayAnalysisResult(analysisResult);
    
    // 利用状況を更新
    if (window.loadUsageStatus) {
      window.loadUsageStatus();
    }
  } catch (error) {
    console.error('間取り解析エラー:', error);
    
    // 利用制限エラーの場合
    if (error.response?.status === 429 && error.response?.data?.limitExceeded) {
      const resetAt = error.response.data.resetAt;
      alert(`本日の間取り診断回数を超えました\n\nリセット: ${resetAt}\n\n明日またお試しください。`);
    } else {
      alert('間取り図の解析に失敗しました: ' + (error.response?.data?.error || error.message));
    }
  } finally {
    showFloorPlanLoading(false);
  }
}

// ローディング表示
function showFloorPlanLoading(show) {
  const loading = document.getElementById('floorplan-loading');
  const resultContainer = document.getElementById('floorplan-result');
  
  if (loading) {
    loading.classList.toggle('hidden', !show);
  }
  if (resultContainer && !show) {
    resultContainer.classList.remove('hidden');
  }
}

// 解析結果を表示
function displayAnalysisResult(result) {
  const container = document.getElementById('floorplan-result-content');
  if (!container) return;
  
  // バグアマップ
  const baguaMapHtml = renderBaguaMap(result.baguaMap);
  
  // 部屋情報
  const roomsHtml = result.rooms.map(room => {
    const baguaInfo = result.baguaMap?.find(b => b.area === room.baguaArea);
    return `
      <div class="bg-white rounded-lg p-4 shadow-sm border-l-4" style="border-color: ${baguaInfo?.color || '#9ca3af'}">
        <h4 class="font-bold text-gray-800 mb-2">${getRoomIcon(room.type)} ${room.name}</h4>
        ${baguaInfo ? `
          <p class="text-sm text-gray-600 mb-1">
            <strong>${baguaInfo.name}エリア</strong> (${baguaInfo.element})
          </p>
          <p class="text-sm text-gray-700">${baguaInfo.description}</p>
        ` : ''}
      </div>
    `;
  }).join('');
  
  // 提案
  const suggestionsHtml = result.suggestions.map(s => `
    <li class="flex items-start">
      <i class="fas fa-check-circle text-green-500 mr-2 mt-1"></i>
      <span>${s}</span>
    </li>
  `).join('');
  
  // 警告
  const warningsHtml = result.warnings.map(w => `
    <li class="flex items-start">
      <i class="fas fa-exclamation-triangle text-red-500 mr-2 mt-1"></i>
      <span>${w}</span>
    </li>
  `).join('');
  
  const entranceInfo = result.entrance ? `
    <div class="bg-blue-50 border-l-4 border-blue-500 p-4 rounded mb-6">
      <h4 class="font-bold text-blue-800 mb-2">
        <i class="fas fa-door-open mr-2"></i>
        玄関の位置
      </h4>
      <p class="text-blue-700">方向: ${result.entrance.direction || '不明'}</p>
    </div>
  ` : '';
  
  container.innerHTML = `
    <div class="space-y-6">
      ${entranceInfo}
      
      <!-- バグアマップ -->
      <div class="bg-white rounded-lg p-6 shadow-lg">
        <h3 class="text-2xl font-bold text-gray-800 mb-4">
          <i class="fas fa-th mr-2 text-purple-600"></i>
          バグアマップ（八卦）
        </h3>
        <p class="text-sm text-gray-600 mb-4">
          間取りを9つのエリアに分け、それぞれの風水的意味を表示します
        </p>
        ${baguaMapHtml}
      </div>
      
      <!-- 部屋情報 -->
      <div class="bg-white rounded-lg p-6 shadow-lg">
        <h3 class="text-2xl font-bold text-gray-800 mb-4">
          <i class="fas fa-home mr-2 text-blue-600"></i>
          部屋ごとの風水診断
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${roomsHtml}
        </div>
      </div>
      
      <!-- 提案 -->
      ${suggestionsHtml ? `
        <div class="bg-green-50 rounded-lg p-6">
          <h3 class="text-xl font-bold text-green-800 mb-4">
            <i class="fas fa-lightbulb mr-2"></i>
            改善提案
          </h3>
          <ul class="space-y-2 text-green-700">
            ${suggestionsHtml}
          </ul>
        </div>
      ` : ''}
      
      <!-- 警告 -->
      ${warningsHtml ? `
        <div class="bg-red-50 rounded-lg p-6">
          <h3 class="text-xl font-bold text-red-800 mb-4">
            <i class="fas fa-exclamation-circle mr-2"></i>
            注意点
          </h3>
          <ul class="space-y-2 text-red-700">
            ${warningsHtml}
          </ul>
        </div>
      ` : ''}
    </div>
  `;
}

// バグアマップをレンダリング
function renderBaguaMap(baguaMap) {
  if (!baguaMap) return '';
  
  // 3x3グリッドで表示
  const grid = [
    ['knowledge', 'career', 'helpful_people'],
    ['family', 'health', 'children'],
    ['wealth', 'fame', 'relationship']
  ];
  
  const gridHtml = grid.map(row => {
    const cells = row.map(areaKey => {
      const area = baguaMap.find(b => b.area === areaKey);
      if (!area) return '';
      
      return `
        <div class="aspect-square p-4 rounded-lg text-center flex flex-col items-center justify-center" 
             style="background-color: ${area.color}22; border: 2px solid ${area.color}">
          <div class="text-2xl mb-2">${getElementIcon(area.element)}</div>
          <h4 class="font-bold text-sm mb-1">${area.name}</h4>
          <p class="text-xs text-gray-600">${area.direction !== 'CENTER' ? area.direction : '中央'}</p>
          <p class="text-xs text-gray-500 mt-1">${area.element}</p>
        </div>
      `;
    }).join('');
    
    return `<div class="grid grid-cols-3 gap-2">${cells}</div>`;
  }).join('');
  
  return `
    <div class="space-y-2">
      <p class="text-xs text-gray-500 text-center mb-2">↑ 上（奥）</p>
      ${gridHtml}
      <p class="text-xs text-gray-500 text-center mt-2">↓ 下（玄関側）</p>
    </div>
  `;
}

// 部屋のアイコン
function getRoomIcon(roomType) {
  const icons = {
    living: '🛋️',
    bedroom: '🛏️',
    kitchen: '🍳',
    bathroom: '🛁',
    toilet: '🚽',
    entrance: '🚪',
    dining: '🍽️',
    study: '📚',
    closet: '👔',
    balcony: '🌿',
    other: '📦'
  };
  return icons[roomType] || '📦';
}

// 五行のアイコン
function getElementIcon(element) {
  const icons = {
    '木': '🌳',
    '火': '🔥',
    '土': '⛰️',
    '金': '⚙️',
    '水': '💧'
  };
  return icons[element] || '⭐';
}
