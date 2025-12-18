# Google AdSense 設定ガイド

## 📋 概要

Fusui Mapには5箇所の広告スペースが用意されています。Google AdSense審査通過後、このガイドに従って広告コードを設置してください。

---

## 🎯 広告配置箇所

### 1. **トップバナー**（ヘッダー下）
- **ID**: `ad-top-banner`
- **推奨サイズ**: レスポンシブ（自動調整）
- **表示タイミング**: ページ読み込み時
- **期待CPC**: 高（ファーストビュー）

### 2. **フォーム下**
- **ID**: `ad-below-form`
- **推奨サイズ**: レスポンシブ
- **表示タイミング**: 診断入力後
- **期待CPC**: 中

### 3. **診断結果上**
- **ID**: `ad-above-result`
- **推奨サイズ**: レスポンシブ
- **表示タイミング**: 診断結果表示時
- **期待CPC**: 高（ユーザーエンゲージメント高）

### 4. **診断結果下**
- **ID**: `ad-below-result`
- **推奨サイズ**: レスポンシブ
- **表示タイミング**: 診断結果閲覧後
- **期待CPC**: 中～高

### 5. **フッター上**
- **ID**: `ad-before-footer`
- **推奨サイズ**: レスポンシブ
- **表示タイミング**: ページ下部
- **期待CPC**: 中

---

## 🚀 AdSense審査の準備

### 審査前チェックリスト

✅ **コンテンツ品質**
- オリジナルコンテンツ（AI風水診断）
- ユーザー価値の提供
- 機能が正常動作

✅ **プライバシーポリシー**
- Cookie使用の明記
- 個人情報の取り扱い
- 広告配信に関する説明

✅ **お問い合わせページ**
- 管理者連絡先
- サポート情報

✅ **十分なコンテンツ量**
- 3つの診断機能
- 詳細な診断結果表示

---

## 📝 AdSense審査申請手順

### 1. AdSenseアカウント作成
1. https://www.google.com/adsense にアクセス
2. Googleアカウントでログイン
3. サイトURL入力: `https://your-domain.pages.dev`
4. 必要情報を入力

### 2. 審査用コードの設置
AdSenseから提供される審査用コードを`<head>`タグ内に追加：

```html
<!-- src/pages.tsx の <head> 内に追加 -->
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX"
     crossorigin="anonymous"></script>
```

### 3. 審査申請
- サイトをCloudflare Pagesにデプロイ
- AdSense管理画面から審査申請
- 通常1～2週間で結果通知

---

## 🔧 審査通過後の広告設置

### ステップ1: 広告ユニット作成

AdSense管理画面で以下の広告ユニットを作成：

1. **レスポンシブディスプレイ広告** × 5
   - 名前: `fusui-map-top-banner`
   - 名前: `fusui-map-below-form`
   - 名前: `fusui-map-above-result`
   - 名前: `fusui-map-below-result`
   - 名前: `fusui-map-before-footer`
   - サイズ: レスポンシブ
   - 広告タイプ: ディスプレイ広告

### ステップ2: 広告コードの取得

各広告ユニットごとに生成されるコード例：

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX"
     crossorigin="anonymous"></script>
<ins class="adsbygoogle"
     style="display:block"
     data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
     data-ad-slot="1234567890"
     data-ad-format="auto"
     data-full-width-responsive="true"></ins>
<script>
     (adsbygoogle = window.adsbygoogle || []).push({});
</script>
```

### ステップ3: プレースホルダーを広告コードに置き換え

`src/pages.tsx`で各広告プレースホルダーを置き換え：

#### 例: トップバナー（`ad-top-banner`）

**変更前:**
```html
<div class="ad-container mb-8 flex justify-center" id="ad-top-banner">
    <div class="ad-placeholder" style="...">
        <div>
            <i class="fas fa-ad text-gray-400 text-3xl mb-2"></i>
            <p style="color: #9ca3af; font-size: 14px; margin: 0;">広告スペース（レスポンシブ）</p>
        </div>
    </div>
</div>
```

**変更後:**
```html
<div class="ad-container mb-8 flex justify-center" id="ad-top-banner">
    <ins class="adsbygoogle"
         style="display:block"
         data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
         data-ad-slot="1234567890"
         data-ad-format="auto"
         data-full-width-responsive="true"></ins>
    <script>
         (adsbygoogle = window.adsbygoogle || []).push({});
    </script>
</div>
```

**同様に他の4箇所も置き換え**

---

## 💰 収益最適化のヒント

### 広告配置のベストプラクティス

1. **ファーストビュー**: トップバナーは高CPCが期待できる
2. **コンテンツ内**: 診断結果上下の広告はクリック率が高い
3. **自然な配置**: ユーザー体験を損なわない位置
4. **レスポンシブ**: 全デバイスで最適表示

### 収益試算（月間10,000PV想定）

```
RPM（1000PVあたりの収益）: ¥500-1,500
月間PV: 10,000
月間収益: ¥5,000-15,000

広告枠: 5箇所
平均CPC: ¥20-50
クリック率: 1-2%
```

### A/Bテストの推奨

- 広告サイズの変更
- 配置位置の微調整
- 広告タイプの変更（テキスト/ディスプレイ/インフィード）

---

## 📊 AdSense設定後の確認事項

✅ **すべてのページで広告が表示される**
✅ **モバイルでも正しく表示される**
✅ **ページ速度が大幅に低下していない**
✅ **広告が重複していない**
✅ **ユーザー体験を損なっていない**

---

## ⚠️ AdSenseポリシー遵守

### 禁止事項
❌ 自分で広告をクリックする
❌ クリックを誘導する文言
❌ 広告の近くに誤解を招く要素
❌ 成人向けコンテンツ
❌ 著作権侵害コンテンツ

### 推奨事項
✅ 自然な配置
✅ ユーザー価値の提供
✅ オリジナルコンテンツ
✅ プライバシーポリシーの明記
✅ Cookie同意の取得

---

## 🔗 参考リンク

- [Google AdSense公式サイト](https://www.google.com/adsense)
- [AdSenseヘルプセンター](https://support.google.com/adsense)
- [AdSenseポリシー](https://support.google.com/adsense/answer/48182)

---

## 📞 サポート

広告設置でわからないことがあれば、AdSenseヘルプフォーラムで質問してください：
https://support.google.com/adsense/community

---

**次のステップ**: AdSense審査通過後、このガイドに従って広告を設置し、収益化を開始しましょう！
