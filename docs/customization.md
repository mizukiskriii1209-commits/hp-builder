# カスタマイズガイド

## デザインスタイルの追加

`agent/AGENT_INSTRUCTIONS.md` の「デザインスタイル別ガイド」セクションに新しいスタイルを追加できます。

### 追加例

```markdown
### 21. new-style（新しいスタイル名）
- 特徴1
- 特徴2
- カラーパレット
- フォント推奨
- 適合業種: 〇〇、〇〇
```

## ヒアリングフォームのカスタマイズ

`frontend/intake.html` を編集して、質問項目を追加・変更できます。

### フィールド追加例

```html
<div class="form-group">
  <label for="newField">新しい質問</label>
  <input type="text" id="newField" name="newField">
</div>
```

バックエンドの `server.js` も対応する形で更新:

```javascript
const config = {
  // ...existing fields
  newField: formData.newField || '',
};
```

## プラン設定の変更

`agent/AGENT_INSTRUCTIONS.md` のプラン別ページ数を変更:

```markdown
| プラン | ページ数 | 構成 |
|--------|----------|------|
| ライトプラン | 3ページ | index, service, contact |
| スタンダードプラン | 5ページ | + about, works |
| プレミアムプラン | 6ページ以上 | + faq, service-detail |
```

## Discord通知のカスタマイズ

`backend/server.js` の `notifyDiscord` 関数を編集:

```javascript
async function notifyDiscord(config) {
  const message = {
    content: `🆕 **新規HP制作依頼**\n` +
      `会社名: ${config.company.name}\n` +
      // カスタマイズ
      `カスタムフィールド: ${config.customField}`,
    username: 'HP制作システム',
  };
  // ...
}
```

## フロントエンドデザインの変更

### カラー変更

`frontend/index.html` のCSS変数を編集:

```css
:root {
  --primary: #your-color;
  --accent: #your-accent;
  --bg: #your-background;
}
```

### ロゴ変更

`frontend/assets/` にロゴ画像を配置し、HTMLで参照:

```html
<img src="assets/your-logo.png" alt="Logo">
```

## AIエージェント指示のカスタマイズ

### 禁止事項の追加

`agent/AGENT_INSTRUCTIONS.md` の「絶対ルール」セクションに追加:

```markdown
### 1. AIっぽさを徹底排除
```
❌ 追加の禁止事項
```
```

### 品質チェック項目の追加

`agent/quality-checklist.md` に項目追加:

```markdown
### 追加チェック項目
```
□ 新しいチェック項目
□ もう一つのチェック項目
```
```

## 複数ブランド対応

異なるブランド向けに複数のフロントエンドを用意する場合:

```
frontend/
├── brand-a/
│   ├── index.html
│   └── intake.html
└── brand-b/
    ├── index.html
    └── intake.html
```

バックエンドは共通で使用し、フォームの送信先URLを変更。

## 多言語対応

`frontend/` 以下に言語別ディレクトリを作成:

```
frontend/
├── ja/
│   └── intake.html
└── en/
    └── intake.html
```

または、i18nライブラリを導入してクライアントサイドで切り替え。
