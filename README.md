# HP Builder - AI駆動ホームページ自動制作システム

ヒアリングフォームからAIエージェントが自動でホームページを制作するシステムです。

## 🎯 特徴

- **ヒアリングフォーム** - 顧客が必要情報を入力するだけ
- **デザインピッカー** - 20種類以上のデザインスタイルから選択
- **AI自動制作** - AIエージェントが自動でサイトを構築
- **品質チェック** - 制作後の自動品質チェック
- **Discord通知** - 新規注文・完成時に通知

## 📁 構成

```
hp-builder/
├── frontend/          # フロントエンド（LP・フォーム）
│   ├── index.html     # サービスLP
│   ├── intake.html    # ヒアリングフォーム
│   ├── picker.html    # デザインピッカー
│   ├── templates.html # テンプレート一覧
│   └── assets/        # 画像・CSS
├── backend/           # バックエンドAPI
│   ├── server.js      # Express API
│   └── package.json
├── agent/             # AIエージェント設定
│   ├── AGENT_INSTRUCTIONS.md  # 制作ガイド
│   └── quality-checklist.md   # 品質チェックリスト
├── docs/              # ドキュメント
│   ├── setup.md       # セットアップ手順
│   └── customization.md # カスタマイズガイド
└── examples/          # サンプル
    └── config-example.json
```

## 🚀 クイックスタート

### 1. バックエンドセットアップ

```bash
cd backend
npm install
cp .env.example .env
# .envを編集（Discord Webhook URL等）
node server.js
```

### 2. フロントエンド配信

```bash
# 任意のWebサーバーでfrontend/を配信
npx serve frontend -p 8080
```

### 3. AIエージェント設定

`agent/AGENT_INSTRUCTIONS.md` をAIエージェント（Claude、GPT等）に読み込ませてください。

## 📋 フロー

1. 顧客がヒアリングフォーム（`intake.html`）を送信
2. バックエンドが注文を受け付け、Discord通知
3. AIエージェントが `AGENT_INSTRUCTIONS.md` に従ってサイト構築
4. `quality-checklist.md` で品質チェック
5. 完了通知 → 顧客確認 → 公開

## ⚙️ 環境変数

| 変数名 | 説明 |
|--------|------|
| `DISCORD_WEBHOOK` | Discord通知用Webhook URL |
| `PORT` | APIサーバーポート（デフォルト: 3456）|
| `CLIENTS_DIR` | 顧客サイト保存ディレクトリ |

## 🎨 デザインスタイル

20種類のデザインスタイルに対応:
- luxury, minimal, corporate, playful, modern
- traditional, neo-brutalism, retrofuturism, maximalist
- neumorphism, collage, editorial, dark-tech, organic
- dopamine, startup, creative-agency, healthcare
- cafe-restaurant, ecommerce

## 📖 詳細ドキュメント

- [セットアップ手順](docs/setup.md)
- [カスタマイズガイド](docs/customization.md)

## 📝 ライセンス

MIT License
