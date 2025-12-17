/**
 * 風水診断ユーティリティ - 八宅派（東四命・西四命）に基づく本命卦計算
 */

// 本命卦の種類
export type KuaNumber = 1 | 2 | 3 | 4 | 6 | 7 | 8 | 9;

// 八卦の名称
export const KUA_NAMES: Record<KuaNumber, string> = {
  1: '坎(かん)',
  2: '坤(こん)',
  3: '震(しん)',
  4: '巽(そん)',
  6: '乾(けん)',
  7: '兌(だ)',
  8: '艮(ごん)',
  9: '離(り)',
};

// 五行属性
export type Element = '水' | '土' | '木' | '金' | '火';

export const KUA_ELEMENTS: Record<KuaNumber, Element> = {
  1: '水',
  2: '土',
  3: '木',
  4: '木',
  6: '金',
  7: '金',
  8: '土',
  9: '火',
};

// 東四命・西四命の分類
export type Group = '東四命' | '西四命';

export const KUA_GROUPS: Record<KuaNumber, Group> = {
  1: '東四命',
  3: '東四命',
  4: '東四命',
  9: '東四命',
  2: '西四命',
  6: '西四命',
  7: '西四命',
  8: '西四命',
};

// 方位の種類
export type Direction = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

export const DIRECTION_NAMES: Record<Direction, string> = {
  N: '北',
  NE: '北東',
  E: '東',
  SE: '南東',
  S: '南',
  SW: '南西',
  W: '西',
  NW: '北西',
};

// 吉凶の種類
export type Fortune = '生気' | '天医' | '延年' | '伏位' | '絶命' | '五鬼' | '六殺' | '禍害';

export const FORTUNE_MEANINGS: Record<Fortune, { name: string; description: string; category: '大吉' | '中吉' | '小吉' | '平' | '小凶' | '中凶' | '大凶' }> = {
  生気: { name: '生気', description: '財運・活力・成功', category: '大吉' },
  天医: { name: '天医', description: '健康・長寿・治癒', category: '大吉' },
  延年: { name: '延年', description: '人間関係・恋愛・結婚', category: '大吉' },
  伏位: { name: '伏位', description: '安定・平穏・現状維持', category: '平' },
  絶命: { name: '絶命', description: '健康悪化・大凶方位', category: '大凶' },
  五鬼: { name: '五鬼', description: 'トラブル・事故・損失', category: '中凶' },
  六殺: { name: '六殺', description: '人間関係悪化・口論', category: '中凶' },
  禍害: { name: '禍害', description: '小さな災難・障害', category: '小凶' },
};

// 各本命卦の方位別吉凶マップ
const DIRECTION_FORTUNES: Record<KuaNumber, Record<Direction, Fortune>> = {
  1: {
    N: '伏位',
    NE: '絶命',
    E: '天医',
    SE: '生気',
    S: '延年',
    SW: '六殺',
    W: '禍害',
    NW: '五鬼',
  },
  2: {
    N: '五鬼',
    NE: '延年',
    E: '絶命',
    SE: '六殺',
    S: '禍害',
    SW: '伏位',
    W: '生気',
    NW: '天医',
  },
  3: {
    N: '延年',
    NE: '禍害',
    E: '伏位',
    SE: '天医',
    S: '生気',
    SW: '絶命',
    W: '六殺',
    NW: '五鬼',
  },
  4: {
    N: '天医',
    NE: '六殺',
    E: '生気',
    SE: '伏位',
    S: '延年',
    SW: '五鬼',
    W: '絶命',
    NW: '禍害',
  },
  6: {
    N: '六殺',
    NE: '天医',
    E: '五鬼',
    SE: '禍害',
    S: '絶命',
    SW: '生気',
    W: '延年',
    NW: '伏位',
  },
  7: {
    N: '禍害',
    NE: '生気',
    E: '六殺',
    SE: '絶命',
    S: '五鬼',
    SW: '延年',
    W: '伏位',
    NW: '天医',
  },
  8: {
    N: '絶命',
    NE: '伏位',
    E: '禍害',
    SE: '五鬼',
    S: '六殺',
    SW: '天医',
    W: '生気',
    NW: '延年',
  },
  9: {
    N: '生気',
    NE: '五鬼',
    E: '延年',
    SE: '伏位',
    S: '伏位',
    SW: '禍害',
    W: '六殺',
    NW: '絶命',
  },
};

/**
 * 生年月日と性別から本命卦を計算
 * @param year 西暦年
 * @param month 月 (1-12)
 * @param day 日 (1-31)
 * @param gender 性別 ('male' | 'female')
 * @returns 本命卦番号 (1-9, ただし5は除外)
 */
export function calculateKuaNumber(
  year: number,
  month: number,
  day: number,
  gender: 'male' | 'female'
): KuaNumber {
  // 旧暦の新年（立春）は通常2月4日前後
  // 1月1日～2月3日生まれの場合は前年扱い
  let adjustedYear = year;
  if (month === 1 || (month === 2 && day <= 3)) {
    adjustedYear = year - 1;
  }

  // 西暦の下2桁を取得
  const lastTwoDigits = adjustedYear % 100;
  
  // 各桁を足す
  const sum = Math.floor(lastTwoDigits / 10) + (lastTwoDigits % 10);
  
  // さらに一桁になるまで足す
  let digit = sum;
  while (digit >= 10) {
    digit = Math.floor(digit / 10) + (digit % 10);
  }

  let kua: number;

  if (gender === 'male') {
    // 男性: 11 - digit
    kua = 11 - digit;
    
    // 2000年以降生まれの男性は 9 - digit
    if (adjustedYear >= 2000) {
      kua = 9 - digit;
    }
  } else {
    // 女性: 4 + digit
    kua = 4 + digit;
    
    // 2000年以降生まれの女性は 6 + digit
    if (adjustedYear >= 2000) {
      kua = 6 + digit;
    }
  }

  // 10以上の場合は10を引く
  while (kua >= 10) {
    kua -= 9;
  }

  // 5は存在しないため、男性は2、女性は8に変換
  if (kua === 5) {
    kua = gender === 'male' ? 2 : 8;
  }

  return kua as KuaNumber;
}

/**
 * 本命卦から各方位の吉凶を取得
 */
export function getDirectionFortunes(kua: KuaNumber): Record<Direction, Fortune> {
  return DIRECTION_FORTUNES[kua];
}

/**
 * 五行に基づくラッキーカラーを取得
 */
export function getLuckyColors(element: Element): string[] {
  const colorMap: Record<Element, string[]> = {
    木: ['緑', '青緑', '茶色'],
    火: ['赤', 'ピンク', 'オレンジ', '紫'],
    土: ['黄色', 'ベージュ', '茶色'],
    金: ['白', 'ゴールド', 'シルバー'],
    水: ['黒', '青', '紺色'],
  };
  return colorMap[element];
}

/**
 * 五行に基づくラッキーアイテムを取得
 */
export function getLuckyItems(element: Element): string[] {
  const itemMap: Record<Element, string[]> = {
    木: ['観葉植物', '木製家具', '緑の小物'],
    火: ['キャンドル', 'ランプ', '赤い装飾品'],
    土: ['陶器', 'クリスタル', '石のアクセサリー'],
    金: ['金属製の置物', '風鈴', 'コイン'],
    水: ['水槽', '噴水', '波の絵'],
  };
  return itemMap[element];
}

/**
 * 方位別のアドバイスを生成
 */
export function getDirectionAdvice(fortune: Fortune, direction: Direction): string {
  const dirName = DIRECTION_NAMES[direction];
  const meaning = FORTUNE_MEANINGS[fortune];

  switch (meaning.category) {
    case '大吉':
      return `${dirName}は${fortune}の方位です。${meaning.description}に最適な方角です。デスクやベッドを${dirName}向きに配置することをお勧めします。`;
    case '中吉':
    case '小吉':
      return `${dirName}は${fortune}の方位です。${meaning.description}に良い影響があります。`;
    case '平':
      return `${dirName}は${fortune}の方位です。${meaning.description}を象徴します。可もなく不可もなく、安定を求める場合に適しています。`;
    case '小凶':
      return `${dirName}は${fortune}の方位です。${meaning.description}に注意が必要です。長時間この方位を向くのは避けましょう。`;
    case '中凶':
    case '大凶':
      return `${dirName}は${fortune}の方位です。${meaning.description}のリスクがあります。この方位にトイレや玄関を配置するのは避け、寝室やデスクもこの向きは避けてください。`;
    default:
      return `${dirName}は${fortune}の方位です。`;
  }
}

/**
 * 用途別の最適方位を取得
 */
export function getBestDirections(kua: KuaNumber): {
  wealth: Direction;
  health: Direction;
  relationship: Direction;
  overall: Direction;
} {
  const fortunes = getDirectionFortunes(kua);
  
  const directions = Object.entries(fortunes) as [Direction, Fortune][];
  
  const wealth = directions.find(([_, f]) => f === '生気')?.[0] || 'SE';
  const health = directions.find(([_, f]) => f === '天医')?.[0] || 'E';
  const relationship = directions.find(([_, f]) => f === '延年')?.[0] || 'S';
  const overall = directions.find(([_, f]) => f === '伏位')?.[0] || 'N';

  return { wealth, health, relationship, overall };
}
