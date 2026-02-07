# セットアップ手順

## 必要要件

- Node.js 18以上
- Webサーバー（nginx, Apache, または `npx serve`）
- AIエージェント（Claude, GPT等 + ツール実行環境）

## 1. リポジトリのクローン

```bash
git clone https://github.com/your-username/hp-builder.git
cd hp-builder
```

## 2. バックエンドのセットアップ

```bash
cd backend
npm install
```

### 環境変数の設定

```bash
cp .env.example .env
```

`.env` を編集:

```env
# 必須: Discord Webhook URL
DISCORD_WEBHOOK=https://discord.com/api/webhooks/xxxxx/yyyyy

# サーバーポート（任意）
PORT=3456

# クライアントサイト保存先（任意）
CLIENTS_DIR=/var/www/samples/clients
```

### Discord Webhookの作成

1. Discordサーバーの設定 → 連携サービス → Webhook
2. 新しいWebhookを作成
3. WebhookのURLをコピーして `.env` に設定

### サーバー起動

```bash
# 開発時
node server.js

# 本番（pm2使用）
pm2 start server.js --name hp-builder-api
```

## 3. フロントエンドの配信

### 開発時

```bash
cd frontend
npx serve -p 8080
```

### 本番（nginx）

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/hp-builder/frontend;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## 4. AIエージェントの設定

### Clawdbot / Claude Code の場合

1. `agent/AGENT_INSTRUCTIONS.md` をワークスペースにコピー
2. `agent/quality-checklist.md` を `memory/` にコピー
3. `HEARTBEAT.md` にトリガー設定を追加

```markdown
## HP制作自動トリガー

### トリガー条件
- Discordの通知チャンネルで「🆕 新規HP制作依頼」メッセージを検知
- 注文キーを抽出して構築開始

### 構築フロー
1. `AGENT_INSTRUCTIONS.md` を読む
2. `config.json` を確認
3. プランに応じたページ数を作成
4. `quality-checklist.md` で品質チェック
5. 完了通知
```

### 他のAIエージェントの場合

`agent/AGENT_INSTRUCTIONS.md` の内容をプロンプトに含めて、ファイル操作・Web検索・ブラウザ操作が可能な環境で実行してください。

## 5. 動作確認

1. `http://localhost:8080/intake.html` にアクセス
2. テストデータを入力して送信
3. Discordに通知が届くことを確認
4. AIエージェントが自動でサイト構築を開始

## トラブルシューティング

### Discord通知が届かない

- Webhook URLが正しいか確認
- サーバーログを確認: `pm2 logs hp-builder-api`

### ファイルアップロードエラー

- `CLIENTS_DIR` の書き込み権限を確認
- ディスク容量を確認

### AIエージェントが起動しない

- Discord通知チャンネルを監視しているか確認
- トリガー条件（メッセージ内容）を確認
