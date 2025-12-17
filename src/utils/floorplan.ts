/**
 * 間取り図解析ユーティリティ
 */

import type { Direction } from './fengshui'

/**
 * バグアマップ（八卦）のエリア定義
 */
export type BaguaArea =
  | 'wealth' // 財運（巽）
  | 'fame' // 名誉（離）
  | 'relationship' // 恋愛・人間関係（坤）
  | 'family' // 家族（震）
  | 'health' // 健康（中央）
  | 'children' // 子供・創造性（兌）
  | 'knowledge' // 知識（艮）
  | 'career' // 事業（坎）
  | 'helpful_people' // 貴人（乾）

/**
 * バグアエリアの日本語名と説明
 */
export const BAGUA_INFO: Record<
  BaguaArea,
  {
    name: string
    direction: Direction | 'CENTER'
    color: string
    element: string
    description: string
  }
> = {
  wealth: {
    name: '財運',
    direction: 'SE',
    color: '#9333ea', // 紫
    element: '木',
    description: '富と豊かさ、金運を司るエリア',
  },
  fame: {
    name: '名誉',
    direction: 'S',
    color: '#dc2626', // 赤
    element: '火',
    description: '名声と評判、社会的地位を司るエリア',
  },
  relationship: {
    name: '恋愛・結婚',
    direction: 'SW',
    color: '#ec4899', // ピンク
    element: '土',
    description: '恋愛、結婚、パートナーシップを司るエリア',
  },
  family: {
    name: '家族',
    direction: 'E',
    color: '#22c55e', // 緑
    element: '木',
    description: '家族関係、健康、成長を司るエリア',
  },
  health: {
    name: '健康',
    direction: 'CENTER',
    color: '#eab308', // 黄色
    element: '土',
    description: '健康と安定、バランスを司る中心エリア',
  },
  children: {
    name: '子供・創造性',
    direction: 'W',
    color: '#f3f4f6', // 白
    element: '金',
    description: '子供、創造性、楽しみを司るエリア',
  },
  knowledge: {
    name: '知識',
    direction: 'NE',
    color: '#3b82f6', // 青
    element: '土',
    description: '知恵、学習、自己啓発を司るエリア',
  },
  career: {
    name: '事業',
    direction: 'N',
    color: '#1e293b', // 黒
    element: '水',
    description: '仕事、キャリア、人生の道を司るエリア',
  },
  helpful_people: {
    name: '貴人',
    direction: 'NW',
    color: '#9ca3af', // グレー
    element: '金',
    description: '助けてくれる人、旅行、導きを司るエリア',
  },
}

/**
 * 部屋の種類
 */
export type RoomType =
  | 'living' // リビング
  | 'bedroom' // 寝室
  | 'kitchen' // キッチン
  | 'bathroom' // 浴室
  | 'toilet' // トイレ
  | 'entrance' // 玄関
  | 'dining' // ダイニング
  | 'study' // 書斎
  | 'closet' // クローゼット
  | 'balcony' // バルコニー
  | 'other' // その他

/**
 * 部屋の情報
 */
export interface RoomInfo {
  type: RoomType
  name: string
  position: {
    x: number // 0-100%
    y: number // 0-100%
    width: number // 0-100%
    height: number // 0-100%
  }
  baguaArea?: BaguaArea
}

/**
 * 間取り解析結果
 */
export interface FloorPlanAnalysis {
  rooms: RoomInfo[]
  entrance?: {
    direction: Direction
    position: { x: number; y: number }
  }
  suggestions: string[]
  warnings: string[]
}

/**
 * Google Gemini APIで間取り図を解析
 */
export async function analyzeFloorPlan(
  imageBase64: string,
  apiKey: string
): Promise<FloorPlanAnalysis> {
  const prompt = `
あなたは風水の専門家です。この間取り図を分析して、以下の情報を**正確なJSON形式**で返してください。

【重要な注意事項】
- 必ず有効なJSON形式で返してください
- 配列やオブジェクトの最後の要素の後にカンマを付けないでください
- 文字列はダブルクォート(")で囲んでください
- JSONのみを返し、他の説明文は含めないでください

【分析内容】
1. 各部屋の情報（部屋の種類、名前、位置、サイズ）
2. 玄関の位置と方向
3. 風水的な改善提案（最大5つ）
4. 注意すべき点（最大3つ）

【部屋の種類】
living, bedroom, kitchen, bathroom, toilet, entrance, dining, study, closet, balcony, other

【レスポンス形式】
{
  "rooms": [
    {
      "type": "living",
      "name": "リビング",
      "position": {
        "x": 10,
        "y": 20,
        "width": 40,
        "height": 30
      }
    }
  ],
  "entrance": {
    "direction": "N",
    "position": {"x": 50, "y": 0}
  },
  "suggestions": [
    "リビングは南向きで明るく、家族が集まるのに最適です"
  ],
  "warnings": [
    "トイレが中心部にあり、健康運に影響する可能性があります"
  ]
}

必ず上記のJSON形式に従って、日本語で回答してください。
`

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
                {
                  inline_data: {
                    mime_type: 'image/jpeg',
                    data: imageBase64,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.2,  // より確定的な出力のため低めに設定
            topK: 32,
            topP: 0.95,
            maxOutputTokens: 2048,
          },
        }),
      }
    )

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Gemini API error response:', errorText)
      throw new Error(`Gemini API error: ${response.status} - ${errorText}`)
    }

    const data: any = await response.json()
    console.log('Gemini API response:', JSON.stringify(data).substring(0, 500))
    
    // promptFeedbackのチェック（ブロックされた場合）
    if (data.promptFeedback && data.promptFeedback.blockReason) {
      throw new Error(`画像が認識できませんでした。間取り図の画像が鮮明で、部屋の区画が明確に分かる画像をアップロードしてください。(Block reason: ${data.promptFeedback.blockReason})`)
    }
    
    // レスポンス構造のチェック
    if (!data.candidates || !data.candidates[0]) {
      throw new Error('画像から間取り情報を抽出できませんでした。より鮮明な間取り図をお試しください。')
    }
    
    const text = data.candidates[0].content.parts[0].text
    console.log('Gemini raw text response:', text.substring(0, 1000))

    // JSONを抽出（マークダウンのコードブロックを除去）
    let jsonText = ''
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/)
    if (jsonMatch) {
      jsonText = jsonMatch[1]
    } else {
      const objectMatch = text.match(/\{[\s\S]*\}/)
      if (objectMatch) {
        jsonText = objectMatch[0]
      } else {
        console.error('Failed to find JSON in response:', text.substring(0, 500))
        throw new Error('Failed to parse JSON from Gemini response')
      }
    }

    // JSONをクリーンアップ（末尾のカンマなどを修正）
    jsonText = jsonText
      .replace(/,\s*}/g, '}')  // オブジェクト末尾の不要なカンマを除去
      .replace(/,\s*\]/g, ']')  // 配列末尾の不要なカンマを除去
      .trim()

    console.log('Cleaned JSON:', jsonText.substring(0, 500))

    try {
      const result: FloorPlanAnalysis = JSON.parse(jsonText)
      return result
    } catch (parseError) {
      console.error('JSON parse error:', parseError)
      console.error('Failed JSON text:', jsonText)
      throw new Error(`JSONパースエラー: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`)
    }
  } catch (error) {
    console.error('Floor plan analysis error:', error)
    throw error
  }
}

/**
 * 部屋の位置からバグアエリアを判定
 */
export function determineBaguaArea(
  x: number,
  y: number,
  entranceDirection?: Direction
): BaguaArea {
  // 画像を9分割してバグアマップを適用
  // 玄関が下（南）にある想定
  const gridX = Math.floor(x / 33.3) // 0, 1, 2
  const gridY = Math.floor(y / 33.3) // 0, 1, 2

  // バグアマップのグリッド配置（玄関が下）
  const baguaGrid: BaguaArea[][] = [
    ['knowledge', 'career', 'helpful_people'], // 上段
    ['family', 'health', 'children'], // 中段
    ['wealth', 'fame', 'relationship'], // 下段（玄関側）
  ]

  return baguaGrid[gridY]?.[gridX] || 'health'
}

/**
 * バグアエリアごとの風水アドバイス
 */
export function getBaguaAdvice(area: BaguaArea, roomType: RoomType): string {
  const adviceMap: Record<BaguaArea, Record<RoomType, string>> = {
    wealth: {
      living: '財運エリアにリビングがあるのは吉。紫色や緑色の装飾を増やしましょう。',
      bedroom: '寝室が財運エリアにあると、豊かさを引き寄せます。',
      kitchen: 'キッチンは火の気が強いため、財運を燃やす可能性があります。青や黒の装飾でバランスを。',
      bathroom: '浴室は水を流すため、財運が流れる恐れがあります。扉を閉めて鏡を設置しましょう。',
      toilet: 'トイレは財運を流す最悪の配置です。紫の花や植物で気を補いましょう。',
      entrance: '玄関が財運エリアにあるのは良い配置です。清潔に保ちましょう。',
      dining: 'ダイニングは家族の豊かさを象徴します。木製のテーブルが吉。',
      study: '書斎は知識と財運の両方を高めます。',
      closet: '収納は整理整頓を心がけ、不要な物を溜めないこと。',
      balcony: 'バルコニーに植物を置くと財運が高まります。',
      other: '財運エリアは清潔に保ち、紫や緑の装飾を。',
    },
    fame: {
      living: 'リビングが名誉エリアにあるのは吉。赤やオレンジの装飾が良い。',
      bedroom: '寝室は落ち着きが必要なので、赤は控えめに。',
      kitchen: 'キッチンは火の気が強く、名誉エリアと相性が良い。',
      bathroom: '浴室は火の気を消すため、名誉運に影響します。',
      toilet: 'トイレは名誉を汚す恐れがあります。清潔に保つこと。',
      entrance: '玄関が名誉エリアにあると、良い評判を得やすい。',
      dining: 'ダイニングは家族の評判を高めます。',
      study: '書斎は学業や仕事の評価を高めます。',
      closet: '収納は整理整頓を。',
      balcony: 'バルコニーに赤い花を置くと名誉運UP。',
      other: '名誉エリアは明るく保ちましょう。',
    },
    relationship: {
      living: 'リビングが恋愛エリアにあると、家族の絆が深まります。',
      bedroom: '寝室が恋愛エリアにあるのは最高の配置。ピンクや赤の装飾を。',
      kitchen: 'キッチンは関係を温めますが、火の使いすぎに注意。',
      bathroom: '浴室は恋愛運を流す可能性があります。',
      toilet: 'トイレは恋愛運に悪影響。ピンクの装飾で補いましょう。',
      entrance: '玄関は良い縁を引き寄せます。',
      dining: 'ダイニングは夫婦や家族の時間を大切にする場所。',
      study: '書斎は恋愛よりも仕事向き。',
      closet: '収納は整理整頓を。',
      balcony: 'バルコニーにペアの物を置くと良縁に。',
      other: '恋愛エリアは清潔で明るく保ちましょう。',
    },
    family: {
      living: 'リビングが家族エリアにあるのは理想的。緑の植物を置きましょう。',
      bedroom: '寝室は家族の健康を守ります。',
      kitchen: 'キッチンは家族を養う場所。木製の装飾が良い。',
      bathroom: '浴室は清潔に保つこと。',
      toilet: 'トイレは家族運に影響。緑の植物で補いましょう。',
      entrance: '玄関は家族を迎え入れる大切な場所。',
      dining: 'ダイニングは家族が集まる最適な場所。',
      study: '書斎は家族の学びの場。',
      closet: '収納は整理整頓を。',
      balcony: 'バルコニーに緑を置くと家族運UP。',
      other: '家族エリアは緑の装飾を増やしましょう。',
    },
    health: {
      living: 'リビングが中心にあると家全体のバランスが良い。',
      bedroom: '寝室は健康運に直結。清潔で風通しの良い環境を。',
      kitchen: 'キッチンは健康の源。清潔に保ちましょう。',
      bathroom: '浴室は健康運に影響。カビに注意。',
      toilet: 'トイレが中心にあるのは最悪。黄色の装飾で補いましょう。',
      entrance: '玄関は気の入り口。清潔に。',
      dining: 'ダイニングは健康的な食事の場。',
      study: '書斎は精神的健康を保つ場所。',
      closet: '収納は整理整頓を。',
      balcony: 'バルコニーで日光浴を。',
      other: '健康エリアは黄色の装飾とバランスの良い配置を。',
    },
    children: {
      living: 'リビングは子供が遊ぶのに最適。',
      bedroom: '子供部屋が創造性エリアにあると才能が開花。',
      kitchen: 'キッチンは子供の食育の場。',
      bathroom: '浴室は子供の清潔習慣を育てます。',
      toilet: 'トイレは創造性を流す恐れ。白や金の装飾を。',
      entrance: '玄関は子供を守る場所。',
      dining: 'ダイニングは家族の会話の場。',
      study: '書斎は子供の学習に最適。',
      closet: '収納は整理整頓を。',
      balcony: 'バルコニーは子供が安全に遊べる場所に。',
      other: '子供エリアは明るく楽しい装飾を。',
    },
    knowledge: {
      living: 'リビングに本棚を置くと知識運UP。',
      bedroom: '寝室で読書の習慣を。',
      kitchen: 'キッチンは料理の知識を高める場所。',
      bathroom: '浴室はリラックスして学ぶ場所に。',
      toilet: 'トイレに本を置くのは避けましょう。',
      entrance: '玄関に本や青い装飾を。',
      dining: 'ダイニングで知的な会話を。',
      study: '書斎が知識エリアにあるのは最高の配置。青い装飾を。',
      closet: '収納は整理整頓を。',
      balcony: 'バルコニーで読書を。',
      other: '知識エリアは青の装飾と本を置きましょう。',
    },
    career: {
      living: 'リビングは仕事の成功を支えます。',
      bedroom: '寝室は仕事の疲れを癒す場所。',
      kitchen: 'キッチンは仕事のエネルギー源。',
      bathroom: '浴室は仕事運を流す可能性。黒や青の装飾を。',
      toilet: 'トイレは事業運に悪影響。黒の装飾で補いましょう。',
      entrance: '玄関が事業エリアにあると良い機会が訪れます。',
      dining: 'ダイニングは仕事の話し合いの場に。',
      study: '書斎が事業エリアにあると仕事運UP。',
      closet: '収納は整理整頓を。',
      balcony: 'バルコニーに黒や青の装飾を。',
      other: '事業エリアは黒や青の装飾でキャリアを高めましょう。',
    },
    helpful_people: {
      living: 'リビングは人を招くのに最適。',
      bedroom: '寝室は助けてくれる人の導きを受ける場所。',
      kitchen: 'キッチンはゲストをもてなす場所。',
      bathroom: '浴室は清潔に保ち、ゲストに配慮を。',
      toilet: 'トイレは助けを流す恐れ。白やグレーの装飾を。',
      entrance: '玄関が貴人エリアにあると良い縁に恵まれます。',
      dining: 'ダイニングは人を招く最適な場所。',
      study: '書斎はメンターに恵まれます。',
      closet: '収納は整理整頓を。',
      balcony: 'バルコニーで人と交流を。',
      other: '貴人エリアは白やグレーの装飾で助けを引き寄せましょう。',
    },
  }

  return (
    adviceMap[area]?.[roomType] || 'このエリアは清潔に保ち、適切な装飾を施しましょう。'
  )
}
