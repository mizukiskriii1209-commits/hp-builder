require('dotenv').config();
const express = require('express');
const multer = require('multer');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3456;

// 環境変数から設定を読み込み
const DISCORD_WEBHOOK = process.env.DISCORD_WEBHOOK || '';
const CLIENTS_DIR = process.env.CLIENTS_DIR || '/var/www/samples/clients';
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || '';
const GITHUB_REPO = process.env.GITHUB_REPO || '';
const REPO_DIR = process.env.REPO_DIR || '/tmp/client-sites';

// CORS
app.use((req, res, next) => {
  const allowedOrigin = process.env.FRONTEND_URL || '*';
  res.header('Access-Control-Allow-Origin', allowedOrigin);
  res.header('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// Multer: 画像アップロード（最大10ファイル、各10MB）
const upload = multer({
  dest: '/tmp/intake-uploads/',
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp|svg|pdf|ai/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype) || file.mimetype === 'application/pdf' || file.mimetype === 'application/postscript';
    cb(null, ext || mime);
  }
});

// 注文キー生成: YYYYMMDD-XXXX
function generateOrderKey() {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, '');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `${date}-${rand}`;
}

// git pull最新（GitHub連携が設定されている場合）
function gitPull() {
  if (!GITHUB_TOKEN || !GITHUB_REPO) return;
  try {
    execSync('git pull --rebase', { cwd: REPO_DIR, stdio: 'pipe' });
  } catch (e) {
    console.log('git pull skipped:', e.message);
  }
}

// git push（GitHub連携が設定されている場合）
function gitPush(orderKey) {
  if (!GITHUB_TOKEN || !GITHUB_REPO) return false;
  try {
    execSync('git add -A', { cwd: REPO_DIR, stdio: 'pipe' });
    execSync(`git commit -m "📋 新規注文: ${orderKey}"`, { cwd: REPO_DIR, stdio: 'pipe' });
    execSync('git push', { cwd: REPO_DIR, stdio: 'pipe' });
    return true;
  } catch (e) {
    console.error('git push error:', e.message);
    return false;
  }
}

// 新規注文をpending状態でマーク（AIエージェントが検知してサイト構築）
function markAsPending(orderKey) {
  const pendingFile = path.join(CLIENTS_DIR, orderKey, '.pending');
  try {
    fs.writeFileSync(pendingFile, new Date().toISOString(), 'utf8');
    return true;
  } catch (e) {
    console.error('Pending mark error:', e.message);
    return false;
  }
}

// Discord通知送信
async function notifyDiscord(config) {
  if (!DISCORD_WEBHOOK) {
    console.log('Discord webhook not configured, skipping notification');
    return false;
  }

  const message = {
    content: `🆕 **新規HP制作依頼が届きました！**\n\n` +
      `📋 **注文キー:** \`${config.orderKey}\`\n` +
      `🏢 **会社名:** ${config.company.name || '未記入'}\n` +
      `📁 **業種:** ${config.company.industry || '未記入'}\n` +
      `💰 **プラン:** ${config.plan || '未選択'}\n` +
      `🎨 **デザイン:** ${config.design.style || '未選択'}\n` +
      `📧 **連絡先:** ${config.company.email || '未記入'}\n` +
      `📎 **添付ファイル:** ${config.files.length}件\n\n` +
      `⚡ **AIエージェントが自動でサイト構築を開始します...**`,
    username: 'HP制作システム',
  };

  try {
    const response = await fetch(DISCORD_WEBHOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
    });
    return response.ok;
  } catch (e) {
    console.error('Discord notification error:', e.message);
    return false;
  }
}

// メインエンドポイント
app.post('/api/intake', upload.array('files', 10), async (req, res) => {
  try {
    const orderKey = generateOrderKey();
    const clientDir = path.join(CLIENTS_DIR, orderKey);
    const assetsDir = path.join(clientDir, 'assets');

    // ディレクトリ作成
    fs.mkdirSync(assetsDir, { recursive: true });

    // フォームデータをconfig.jsonに保存
    const formData = req.body;
    const config = {
      orderKey,
      createdAt: new Date().toISOString(),
      company: {
        name: formData.companyName || '',
        representative: formData.representative || '',
        industry: formData.industry || '',
        address: formData.address || '',
        phone: formData.phone || '',
        email: formData.email || '',
        hours: formData.hours || '',
        holidays: formData.holidays || '',
        website: formData.website || '',
        sns: formData.sns || '',
      },
      purpose: formData.purpose || '',
      plan: formData.plan || '',
      pages: formData.pages || '',
      design: {
        style: formData.designStyle || formData.style || '',
        color: formData.designColor || formData.color || '',
        font: formData.designFont || formData.font || '',
        layout: formData.designLayout || formData.layout || '',
        template: formData.template || '',
        brandColor: formData.brandColor || '',
        referenceUrls: formData.referenceUrls || '',
      },
      content: {
        catchcopy: formData.catchcopy || '',
        strengths: formData.strengths || '',
        services: formData.services || '',
        greeting: formData.greeting || '',
        achievements: formData.achievements || '',
        pricing: formData.pricing || '',
        faq: formData.faq || '',
      },
      materials: {
        logoStatus: formData.logoStatus || '',
        photoStatus: formData.photoStatus || '',
        otherRequests: formData.otherRequests || '',
      },
      files: [],
    };

    // アップロードファイルをassetsに移動
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const ext = path.extname(file.originalname) || '.bin';
        const safeName = file.fieldname + '-' + Date.now() + ext;
        const destPath = path.join(assetsDir, safeName);
        fs.copyFileSync(file.path, destPath);
        fs.unlinkSync(file.path); // tmp削除
        config.files.push({
          originalName: file.originalname,
          savedAs: safeName,
          size: file.size,
          type: file.mimetype,
        });
      }
    }

    // config.json保存
    const configPath = path.join(clientDir, 'config.json');
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');

    // 注文サマリーのREADME生成
    const readme = `# ${config.company.name || '未記入'}\n\n` +
      `- **注文キー:** ${orderKey}\n` +
      `- **受注日:** ${config.createdAt}\n` +
      `- **業種:** ${config.company.industry || '未記入'}\n` +
      `- **プラン:** ${config.plan || '未選択'}\n` +
      `- **デザインスタイル:** ${config.design.style || config.design.template || '未選択'}\n` +
      `- **電話:** ${config.company.phone || '未記入'}\n` +
      `- **メール:** ${config.company.email || '未記入'}\n` +
      `- **アップロード画像:** ${config.files.length}件\n\n` +
      `## ステータス\n- [ ] 受注確認\n- [ ] デザイン制作\n- [ ] 顧客確認\n- [ ] 修正\n- [ ] 納品\n- [ ] ドメイン連携\n`;
    fs.writeFileSync(path.join(clientDir, 'README.md'), readme, 'utf8');

    // GitHub連携（オプション）
    if (GITHUB_TOKEN && GITHUB_REPO) {
      gitPull();
      gitPush(orderKey);
    }

    // 新規注文をpending状態でマーク（自動サイト構築トリガー）
    markAsPending(orderKey);
    
    // Discord通知
    await notifyDiscord(config);

    res.json({
      success: true,
      orderKey,
      message: `注文を受け付けました（注文キー: ${orderKey}）`,
    });

  } catch (err) {
    console.error('Intake error:', err);
    res.status(500).json({
      success: false,
      message: 'サーバーエラーが発生しました。お手数ですがお電話でご連絡ください。',
      error: err.message,
    });
  }
});

// ヘルスチェック
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// 未処理注文リスト取得（AIエージェント用）
app.get('/api/pending', (req, res) => {
  try {
    if (!fs.existsSync(CLIENTS_DIR)) {
      return res.json({ pending: [] });
    }
    const orders = fs.readdirSync(CLIENTS_DIR).filter(d => {
      const pendingFile = path.join(CLIENTS_DIR, d, '.pending');
      return fs.existsSync(pendingFile);
    });
    const pendingOrders = orders.map(orderKey => {
      const configPath = path.join(CLIENTS_DIR, orderKey, 'config.json');
      if (fs.existsSync(configPath)) {
        const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        return {
          orderKey,
          companyName: config.company?.name || '未記入',
          industry: config.company?.industry || '未記入',
          plan: config.plan || '未選択',
          style: config.design?.style || '未選択',
          createdAt: config.createdAt,
        };
      }
      return { orderKey };
    });
    res.json({ pending: pendingOrders });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 注文をビルド完了としてマーク
app.post('/api/complete/:orderKey', (req, res) => {
  const { orderKey } = req.params;
  const pendingFile = path.join(CLIENTS_DIR, orderKey, '.pending');
  const completeFile = path.join(CLIENTS_DIR, orderKey, '.complete');
  try {
    if (fs.existsSync(pendingFile)) {
      fs.unlinkSync(pendingFile);
    }
    fs.writeFileSync(completeFile, new Date().toISOString(), 'utf8');
    res.json({ success: true, orderKey, status: 'complete' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`HP Builder API running on port ${PORT}`);
});
