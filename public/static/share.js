/**
 * SNSシェア機能
 */

/**
 * 診断結果からシェア用テキストを生成
 */
function generateShareText(result) {
  const kuaName = result.kuaName || `${result.kua}卦`;
  const element = result.element || '';
  const luckyColors = result.luckyColors?.slice(0, 3).join('・') || '';
  
  return `私の本命卦は「${kuaName}」でした！\n五行属性は「${element}」、ラッキーカラーは${luckyColors}です✨\n\nあなたも無料で風水診断してみよう！`;
}

/**
 * シェア用URLを生成（現在のページURL）
 */
function getShareUrl() {
  return window.location.origin + window.location.pathname;
}

/**
 * Twitterでシェア
 */
function shareToTwitter(result) {
  const text = generateShareText(result);
  const url = getShareUrl();
  const hashtags = '風水診断,本命卦,FusuiMap';
  
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}&hashtags=${encodeURIComponent(hashtags)}`;
  
  window.open(twitterUrl, '_blank', 'width=600,height=400');
  
  // Analytics tracking (optional)
  if (typeof gtag !== 'undefined') {
    gtag('event', 'share', {
      method: 'Twitter',
      content_type: 'diagnosis_result'
    });
  }
}

/**
 * Facebookでシェア
 */
function shareToFacebook(result) {
  const url = getShareUrl();
  const text = generateShareText(result);
  
  // Facebook Shareダイアログ
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`;
  
  window.open(facebookUrl, '_blank', 'width=600,height=400');
  
  // Analytics tracking
  if (typeof gtag !== 'undefined') {
    gtag('event', 'share', {
      method: 'Facebook',
      content_type: 'diagnosis_result'
    });
  }
}

/**
 * LINEでシェア
 */
function shareToLine(result) {
  const text = generateShareText(result);
  const url = getShareUrl();
  const message = `${text}\n${url}`;
  
  // LINE Share URL
  const lineUrl = `https://line.me/R/msg/text/?${encodeURIComponent(message)}`;
  
  window.open(lineUrl, '_blank');
  
  // Analytics tracking
  if (typeof gtag !== 'undefined') {
    gtag('event', 'share', {
      method: 'LINE',
      content_type: 'diagnosis_result'
    });
  }
}

/**
 * リンクをクリップボードにコピー
 */
async function copyLink(result) {
  const url = getShareUrl();
  
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      showCopyNotification('リンクをコピーしました！');
    } else {
      // フォールバック（古いブラウザ）
      const textArea = document.createElement('textarea');
      textArea.value = url;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      showCopyNotification('リンクをコピーしました！');
    }
    
    // Analytics tracking
    if (typeof gtag !== 'undefined') {
      gtag('event', 'share', {
        method: 'Copy Link',
        content_type: 'diagnosis_result'
      });
    }
  } catch (err) {
    console.error('Copy failed:', err);
    showCopyNotification('コピーに失敗しました', true);
  }
}

/**
 * コピー完了通知を表示
 */
function showCopyNotification(message, isError = false) {
  // 既存の通知を削除
  const existing = document.getElementById('copy-notification');
  if (existing) {
    existing.remove();
  }
  
  // 新しい通知を作成
  const notification = document.createElement('div');
  notification.id = 'copy-notification';
  notification.className = `fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 transition-opacity duration-300 ${
    isError ? 'bg-red-500 text-white' : 'bg-green-500 text-white'
  }`;
  notification.innerHTML = `
    <div class="flex items-center">
      <i class="fas fa-${isError ? 'exclamation-circle' : 'check-circle'} mr-2"></i>
      <span>${message}</span>
    </div>
  `;
  
  document.body.appendChild(notification);
  
  // 3秒後にフェードアウト
  setTimeout(() => {
    notification.style.opacity = '0';
    setTimeout(() => {
      notification.remove();
    }, 300);
  }, 3000);
}

/**
 * 間取り診断結果用のシェアテキスト生成
 */
function generateFloorPlanShareText(result) {
  const roomCount = result.rooms?.length || 0;
  const suggestionsCount = result.suggestions?.length || 0;
  
  return `AI風水で間取り診断しました！\n${roomCount}部屋を解析して、${suggestionsCount}個の改善提案をもらいました✨\n\nあなたも無料で診断してみよう！`;
}

/**
 * 間取り診断結果をシェア
 */
function shareFloorPlanResult(result, platform) {
  const text = generateFloorPlanShareText(result);
  const url = getShareUrl();
  
  switch (platform) {
    case 'twitter':
      const hashtags = '風水診断,間取り診断,AI風水';
      const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}&hashtags=${encodeURIComponent(hashtags)}`;
      window.open(twitterUrl, '_blank', 'width=600,height=400');
      break;
      
    case 'facebook':
      const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`;
      window.open(facebookUrl, '_blank', 'width=600,height=400');
      break;
      
    case 'line':
      const message = `${text}\n${url}`;
      const lineUrl = `https://line.me/R/msg/text/?${encodeURIComponent(message)}`;
      window.open(lineUrl, '_blank');
      break;
      
    case 'copy':
      copyLink(result);
      break;
  }
  
  // Analytics tracking
  if (typeof gtag !== 'undefined') {
    gtag('event', 'share', {
      method: platform,
      content_type: 'floorplan_result'
    });
  }
}

/**
 * Web Share API（モバイル対応）
 */
async function shareNative(result, type = 'diagnosis') {
  if (!navigator.share) {
    // Web Share API非対応の場合はTwitterにフォールバック
    if (type === 'floorplan') {
      shareFloorPlanResult(result, 'twitter');
    } else {
      shareToTwitter(result);
    }
    return;
  }
  
  const text = type === 'floorplan' ? generateFloorPlanShareText(result) : generateShareText(result);
  const url = getShareUrl();
  
  try {
    await navigator.share({
      title: 'Fusui Map - AI風水診断',
      text: text,
      url: url
    });
    
    // Analytics tracking
    if (typeof gtag !== 'undefined') {
      gtag('event', 'share', {
        method: 'Native',
        content_type: type === 'floorplan' ? 'floorplan_result' : 'diagnosis_result'
      });
    }
  } catch (err) {
    // キャンセル時はエラーを無視
    if (err.name !== 'AbortError') {
      console.error('Share failed:', err);
    }
  }
}
