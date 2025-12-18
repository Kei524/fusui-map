/**
 * Fusui Map - Google Maps Integration
 */

let map = null;
let marker = null;
let currentLocation = null;
let directionOverlays = [];
let placeMarkers = []; // 周辺施設のマーカー

// Google Maps初期化
async function initMap(apiKey) {
  if (!apiKey || apiKey === 'YOUR_API_KEY_HERE') {
    showMapError('Google Maps APIキーが設定されていません。管理者にお問い合わせください。');
    return;
  }

  try {
    // Google Maps APIスクリプトを動的に読み込み
    await loadGoogleMapsScript(apiKey);
    
    // デフォルト位置（東京）
    const defaultLocation = { lat: 35.6762, lng: 139.6503 };
    
    const mapElement = document.getElementById('map-canvas');
    if (!mapElement) return;

    // 地図を初期化
    map = new google.maps.Map(mapElement, {
      center: defaultLocation,
      zoom: 15,
      mapTypeControl: true,
      streetViewControl: false,
      fullscreenControl: true,
    });

    // マーカーを初期化
    marker = new google.maps.Marker({
      map: map,
      draggable: true,
      position: defaultLocation,
    });

    // マーカードラッグ時のイベント
    marker.addListener('dragend', () => {
      const pos = marker.getPosition();
      updateLocation(pos.lat(), pos.lng());
    });

    // 地図クリック時のイベント
    map.addListener('click', (e) => {
      marker.setPosition(e.latLng);
      updateLocation(e.latLng.lat(), e.latLng.lng());
    });

    console.log('Google Maps initialized successfully');
  } catch (error) {
    console.error('Google Maps initialization error:', error);
    showMapError('地図の読み込みに失敗しました: ' + error.message);
  }
}

// Google Maps APIスクリプトを動的に読み込み
function loadGoogleMapsScript(apiKey) {
  return new Promise((resolve, reject) => {
    if (window.google && window.google.maps) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

// 住所検索
async function searchAddress() {
  const address = document.getElementById('address-input').value;
  if (!address) {
    alert('住所を入力してください');
    return;
  }

  showMapLoading(true);

  try {
    const response = await axios.get('/api/geocode', {
      params: { address }
    });

    const { lat, lng, formatted_address } = response.data;
    
    // 地図とマーカーを更新
    if (map && marker) {
      const position = { lat, lng };
      map.setCenter(position);
      marker.setPosition(position);
      updateLocation(lat, lng, formatted_address);
    }
  } catch (error) {
    console.error('Geocoding error:', error);
    alert('住所の検索に失敗しました: ' + (error.response?.data?.error || error.message));
  } finally {
    showMapLoading(false);
  }
}

// 現在地を取得
function getCurrentLocation() {
  if (!navigator.geolocation) {
    alert('お使いのブラウザは位置情報に対応していません');
    return;
  }

  showMapLoading(true);

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;

      if (map && marker) {
        const pos = { lat, lng };
        map.setCenter(pos);
        marker.setPosition(pos);
        updateLocation(lat, lng);
      }

      showMapLoading(false);
    },
    (error) => {
      console.error('Geolocation error:', error);
      alert('現在地の取得に失敗しました: ' + error.message);
      showMapLoading(false);
    }
  );
}

// 位置情報を更新
async function updateLocation(lat, lng, address = null) {
  currentLocation = { lat, lng, address };
  
  // 住所が未取得の場合は逆ジオコーディング
  if (!address) {
    try {
      const response = await axios.get('/api/reverse-geocode', {
        params: { lat, lng }
      });
      currentLocation.address = response.data.formatted_address;
    } catch (error) {
      console.error('Reverse geocoding error:', error);
    }
  }

  // 位置情報を表示
  document.getElementById('current-location-text').textContent = 
    address || `緯度: ${lat.toFixed(6)}, 経度: ${lng.toFixed(6)}`;

  // 方位オーバーレイを更新
  if (currentResult) {
    drawDirectionOverlays(lat, lng, currentResult.directions);
  }

  // 周辺環境をチェック
  await checkNearbyPlaces(lat, lng);
}

// 方位オーバーレイを描画
function drawDirectionOverlays(lat, lng, directions) {
  // 既存のオーバーレイとマーカーをクリア
  clearDirectionOverlays();
  clearPlaceMarkers();

  if (!map) return;

  const center = { lat, lng };
  const radius = 500; // 500メートル

  // 8方位それぞれに扇形を描画
  const directionOrder = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  
  directionOrder.forEach((dir, index) => {
    const dirInfo = directions[dir];
    const startAngle = index * 45 - 22.5;
    const endAngle = startAngle + 45;
    
    // 扇形のパスを生成
    const path = createSectorPath(center, radius, startAngle, endAngle);
    
    // 色を決定
    const color = getDirectionColor(dirInfo.category);
    
    // Polygonを描画
    const polygon = new google.maps.Polygon({
      paths: path,
      strokeColor: color,
      strokeOpacity: 0.8,
      strokeWeight: 2,
      fillColor: color,
      fillOpacity: 0.35,
      map: map,
    });

    // 方位ラベルを追加
    const labelPos = calculateLabelPosition(center, radius * 0.7, startAngle + 22.5);
    const label = new google.maps.Marker({
      position: labelPos,
      map: map,
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 0,
      },
      label: {
        text: `${dirInfo.directionName}\n${dirInfo.fortune}`,
        color: '#333',
        fontSize: '12px',
        fontWeight: 'bold',
      },
    });

    directionOverlays.push(polygon);
    directionOverlays.push(label);
  });
}

// 扇形のパスを生成
function createSectorPath(center, radius, startAngle, endAngle) {
  const path = [center];
  const steps = 20;
  
  for (let i = 0; i <= steps; i++) {
    const angle = startAngle + (endAngle - startAngle) * (i / steps);
    const point = calculatePoint(center, radius, angle);
    path.push(point);
  }
  
  path.push(center);
  return path;
}

// 角度から座標を計算
function calculatePoint(center, radius, angleDegrees) {
  const angleRadians = (angleDegrees - 90) * Math.PI / 180;
  const lat = center.lat + (radius / 111320) * Math.cos(angleRadians);
  const lng = center.lng + (radius / (111320 * Math.cos(center.lat * Math.PI / 180))) * Math.sin(angleRadians);
  return { lat, lng };
}

// ラベル位置を計算
function calculateLabelPosition(center, radius, angleDegrees) {
  return calculatePoint(center, radius, angleDegrees);
}

// 方位オーバーレイをクリア
function clearDirectionOverlays() {
  directionOverlays.forEach(overlay => {
    overlay.setMap(null);
  });
  directionOverlays = [];
}

// 周辺施設マーカーをクリア
function clearPlaceMarkers() {
  placeMarkers.forEach(marker => {
    marker.setMap(null);
  });
  placeMarkers = [];
}

// 方位の色を取得
function getDirectionColor(category) {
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

// マーカーの色を取得
function getMarkerColor(impact) {
  const colors = {
    '吉': '#22c55e',  // 緑
    '中立': '#fbbf24', // 黄色
    '凶': '#ef4444'   // 赤
  };
  return colors[impact] || '#9ca3af';
}

// 周辺環境をチェック
async function checkNearbyPlaces(lat, lng) {
  try {
    const response = await axios.get('/api/nearby-places', {
      params: { lat, lng, radius: 2000 }
    });

    const places = response.data.places;
    displayNearbyPlaces(places);
    displayPlaceMarkersOnMap(places);
    
    // 利用状況を更新
    if (window.loadUsageStatus) {
      window.loadUsageStatus();
    }
  } catch (error) {
    console.error('Nearby places error:', error);
    
    // 利用制限エラーの場合
    if (error.response?.status === 429 && error.response?.data?.limitExceeded) {
      const resetAt = error.response.data.resetAt;
      displayNearbyPlaces([]);
      const container = document.getElementById('nearby-places-list');
      if (container) {
        container.innerHTML = `
          <div class="text-center py-8">
            <i class="fas fa-hourglass-half text-4xl text-gray-400 mb-4"></i>
            <p class="text-gray-600 font-semibold mb-2">本日の地図診断回数を超えました</p>
            <p class="text-sm text-gray-500">リセット: ${resetAt}</p>
          </div>
        `;
      }
    }
    // その他のエラーは無視（APIキーがない場合など）
  }
}

// 地図上に周辺施設のマーカーを表示
function displayPlaceMarkersOnMap(places) {
  if (!map) return;
  
  // 既存のマーカーをクリア
  clearPlaceMarkers();
  
  places.forEach(place => {
    // マーカーの色を決定
    const markerColor = getMarkerColor(place.impact);
    const icon = getPlaceIcon(place.type);
    
    // カスタムマーカーを作成
    const markerIcon = {
      path: google.maps.SymbolPath.CIRCLE,
      fillColor: markerColor,
      fillOpacity: 0.9,
      strokeColor: '#ffffff',
      strokeWeight: 2,
      scale: 10,
    };
    
    const placeMarker = new google.maps.Marker({
      position: { lat: place.lat, lng: place.lng },
      map: map,
      icon: markerIcon,
      title: `${icon} ${place.name} (${place.impact})`,
    });
    
    // 情報ウィンドウを作成
    const infoWindow = new google.maps.InfoWindow({
      content: `
        <div style="padding: 8px; max-width: 250px;">
          <h3 style="font-weight: bold; margin-bottom: 4px; font-size: 14px;">
            ${icon} ${place.name}
          </h3>
          <p style="margin: 4px 0; font-size: 12px; color: #666;">
            <strong>${place.impact}</strong> - ${place.direction} 方向 (${place.distance})
          </p>
          <p style="margin: 4px 0; font-size: 12px; color: #444;">
            ${place.description}
          </p>
        </div>
      `
    });
    
    // クリック時に情報ウィンドウを表示
    placeMarker.addListener('click', () => {
      // 他の情報ウィンドウを閉じる
      placeMarkers.forEach(m => {
        if (m.infoWindow) {
          m.infoWindow.close();
        }
      });
      infoWindow.open(map, placeMarker);
    });
    
    placeMarker.infoWindow = infoWindow;
    placeMarkers.push(placeMarker);
  });
}

// 周辺施設を表示
function displayNearbyPlaces(places) {
  const container = document.getElementById('nearby-places-list');
  if (!container) return;

  if (!places || places.length === 0) {
    container.innerHTML = '<p class="text-gray-500 text-center py-4">周辺情報は取得できませんでした</p>';
    return;
  }

  const html = places.map(place => `
    <div class="bg-white rounded-lg p-4 shadow-sm border-l-4 ${getImpactBorderColor(place.impact)}">
      <div class="flex items-center justify-between mb-2">
        <h4 class="font-bold text-gray-800">${getPlaceIcon(place.type)} ${place.name}</h4>
        <span class="px-2 py-1 rounded-full text-xs font-bold ${getImpactBadge(place.impact)}">
          ${place.impact}
        </span>
      </div>
      <p class="text-sm text-gray-600 mb-1">${place.direction} 方向 - ${place.distance}</p>
      <p class="text-sm text-gray-700">${place.description}</p>
    </div>
  `).join('');

  container.innerHTML = html;
}

// 影響度の境界線色
function getImpactBorderColor(impact) {
  const colors = {
    '吉': 'border-green-500',
    '中立': 'border-gray-400',
    '凶': 'border-red-500'
  };
  return colors[impact] || 'border-gray-300';
}

// 影響度バッジ
function getImpactBadge(impact) {
  const badges = {
    '吉': 'bg-green-500 text-white',
    '中立': 'bg-gray-400 text-white',
    '凶': 'bg-red-500 text-white'
  };
  return badges[impact] || 'bg-gray-300 text-white';
}

// 施設アイコン
function getPlaceIcon(type) {
  const icons = {
    water: '💧',
    mountain: '⛰️',
    park: '🌳',
    temple: '⛩️',
    cemetery: '🪦',
    hospital: '🏥',
    school: '🏫',
    library: '📚',
    station: '🚉'
  };
  return icons[type] || '📍';
}

// マップローディング表示
function showMapLoading(show) {
  const loading = document.getElementById('map-loading');
  if (loading) {
    loading.classList.toggle('hidden', !show);
  }
}

// マップエラー表示
function showMapError(message) {
  const mapCanvas = document.getElementById('map-canvas');
  if (mapCanvas) {
    mapCanvas.innerHTML = `
      <div class="flex items-center justify-center h-full bg-gray-100">
        <div class="text-center p-8">
          <i class="fas fa-exclamation-triangle text-4xl text-yellow-500 mb-4"></i>
          <p class="text-gray-700">${message}</p>
          <p class="text-sm text-gray-500 mt-2">
            APIキーを設定するには、.dev.varsファイルを編集してください
          </p>
        </div>
      </div>
    `;
  }
}

// タブ切り替え
function switchTab(tabName) {
  // すべてのタブコンテンツを非表示
  document.querySelectorAll('.tab-content').forEach(el => {
    el.classList.add('hidden');
  });
  
  // すべてのタブボタンを非アクティブ化
  document.querySelectorAll('.tab-button').forEach(el => {
    el.classList.remove('border-purple-600', 'text-purple-600');
    el.classList.add('border-transparent', 'text-gray-600');
  });
  
  // 選択されたタブを表示
  const content = document.getElementById(`${tabName}-tab`);
  if (content) {
    content.classList.remove('hidden');
  }
  
  // 選択されたタブボタンをアクティブ化
  const button = document.querySelector(`[onclick="switchTab('${tabName}')"]`);
  if (button) {
    button.classList.remove('border-transparent', 'text-gray-600');
    button.classList.add('border-purple-600', 'text-purple-600');
  }

  // 地図タブの場合、地図を初期化
  if (tabName === 'map' && !map) {
    initMapFromAPI();
  }
}

// APIからAPIキーを取得して地図を初期化
async function initMapFromAPI() {
  try {
    const response = await axios.get('/api/map-config');
    const { apiKey } = response.data;
    await initMap(apiKey);
  } catch (error) {
    console.error('Failed to get API key:', error);
    showMapError('APIキーの取得に失敗しました');
  }
}
