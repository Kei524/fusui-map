/**
 * アフィリエイトリンク生成ユーティリティ
 * 
 * 診断結果に基づいて、適切なアフィリエイトリンクを生成します。
 * 楽天、Amazon、不動産サイトなどのアフィリエイトプログラムに対応。
 */

export interface AffiliateLink {
  title: string;
  description: string;
  url: string;
  category: 'real-estate' | 'interior' | 'moving' | 'furniture';
  badge?: string;
}

/**
 * 楽天アフィリエイトリンク生成
 * 
 * 注意: 実際のアフィリエイトIDに置き換える必要があります
 * 楽天アフィリエイト: https://affiliate.rakuten.co.jp/
 */
function generateRakutenLink(keyword: string, affiliateId: string = 'YOUR_RAKUTEN_ID'): string {
  const encodedKeyword = encodeURIComponent(keyword);
  return `https://hb.afl.rakuten.co.jp/hgc/${affiliateId}/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F${encodedKeyword}%2F&link_type=text&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6InRleHQiLCJjb2wiOjF9`;
}

/**
 * Amazonアソシエイトリンク生成
 * 
 * 注意: 実際のアソシエイトIDに置き換える必要があります
 * Amazon アソシエイト: https://affiliate.amazon.co.jp/
 */
function generateAmazonLink(keyword: string, associateId: string = 'YOUR_AMAZON_ID'): string {
  const encodedKeyword = encodeURIComponent(keyword);
  return `https://www.amazon.co.jp/s?k=${encodedKeyword}&tag=${associateId}`;
}

/**
 * ラッキーカラーに基づいたインテリアアフィリエイト
 */
export function getColorBasedAffiliates(luckyColors: string[]): AffiliateLink[] {
  const links: AffiliateLink[] = [];
  
  luckyColors.forEach(color => {
    // 楽天: インテリア
    links.push({
      title: `${color}のインテリア雑貨`,
      description: `あなたのラッキーカラー「${color}」のアイテムで運気アップ！`,
      url: generateRakutenLink(`${color} インテリア 風水`),
      category: 'interior',
      badge: '楽天'
    });
    
    // Amazon: 家具
    links.push({
      title: `${color}系の家具・雑貨`,
      description: `Amazonで見つかる「${color}」のおすすめアイテム`,
      url: generateAmazonLink(`${color} 家具 インテリア`),
      category: 'furniture',
      badge: 'Amazon'
    });
  });
  
  return links;
}

/**
 * 部屋タイプに基づいたインテリアアフィリエイト
 */
export function getRoomBasedAffiliates(roomType: string): AffiliateLink[] {
  const links: AffiliateLink[] = [];
  
  const roomKeywords: Record<string, string> = {
    'living': 'リビング 風水 インテリア',
    'bedroom': '寝室 風水 ベッド',
    'kitchen': 'キッチン 風水 収納',
    'bathroom': 'バスルーム 風水 アイテム',
    'study': '書斎 風水 デスク',
    'entrance': '玄関 風水 置物'
  };
  
  const keyword = roomKeywords[roomType] || 'インテリア 風水';
  
  links.push({
    title: `${keyword}のおすすめアイテム`,
    description: '風水に良いアイテムで運気を高めましょう',
    url: generateRakutenLink(keyword),
    category: 'interior',
    badge: '楽天'
  });
  
  return links;
}

/**
 * 不動産サイトへのリンク（将来的にアフィリエイト化）
 * 
 * 注意: SUUMOやHOME'Sのアフィリエイトプログラムは審査が必要です
 * まずは通常リンクで実装し、審査通過後にアフィリエイトリンクに変更
 */
export function getRealEstateAffiliates(
  direction?: string,
  roomCount?: number
): AffiliateLink[] {
  const links: AffiliateLink[] = [];
  
  // SUUMO (将来的にアフィリエイトIDを追加)
  links.push({
    title: 'SUUMOで物件を探す',
    description: '風水に良い方角の物件を探しましょう',
    url: 'https://suumo.jp/chintai/',
    category: 'real-estate',
    badge: 'SUUMO'
  });
  
  // HOME'S (将来的にアフィリエイトIDを追加)
  links.push({
    title: "HOME'Sで理想の家を探す",
    description: '豊富な物件情報から最適な住まいを見つけよう',
    url: 'https://www.homes.co.jp/chintai/',
    category: 'real-estate',
    badge: "HOME'S"
  });
  
  return links;
}

/**
 * 引越しサービスのアフィリエイト（将来実装）
 * 
 * 注意: 高単価だが審査が厳しい。月間3,000PV以上推奨
 */
export function getMovingServiceAffiliates(): AffiliateLink[] {
  const links: AffiliateLink[] = [];
  
  // 引越し侍 (将来的にアフィリエイトIDを追加)
  links.push({
    title: '引越し侍で一括見積もり',
    description: '吉方位への引越しをお得に！最大10社比較',
    url: 'https://hikkoshizamurai.jp/',
    category: 'moving',
    badge: '引越し侍'
  });
  
  return links;
}

/**
 * バグアエリアに基づいたアフィリエイト
 */
export function getBaguaBasedAffiliates(baguaArea: string): AffiliateLink[] {
  const links: AffiliateLink[] = [];
  
  const baguaKeywords: Record<string, string> = {
    'wealth': '金運 風水 置物',
    'fame': '名声 風水 アイテム',
    'relationship': '恋愛運 風水 グッズ',
    'family': '家族運 風水 インテリア',
    'health': '健康運 風水 アイテム',
    'children': '子宝 風水 グッズ',
    'knowledge': '勉強運 風水 文具',
    'career': '仕事運 風水 置物',
    'helpful_people': '人間関係 風水 アイテム'
  };
  
  const keyword = baguaKeywords[baguaArea] || '風水 アイテム';
  
  links.push({
    title: `${keyword}のおすすめ`,
    description: 'バグアエリアに最適な風水アイテム',
    url: generateRakutenLink(keyword),
    category: 'interior',
    badge: '楽天'
  });
  
  return links;
}

/**
 * すべてのアフィリエイトリンクを取得（汎用）
 */
export function getGeneralAffiliates(): AffiliateLink[] {
  return [
    {
      title: '風水インテリア特集',
      description: '運気を上げる風水アイテムの総合ガイド',
      url: generateRakutenLink('風水 インテリア'),
      category: 'interior',
      badge: '楽天'
    },
    {
      title: '開運グッズコレクション',
      description: 'Amazonで人気の開運・風水グッズ',
      url: generateAmazonLink('風水 開運 グッズ'),
      category: 'interior',
      badge: 'Amazon'
    }
  ];
}
