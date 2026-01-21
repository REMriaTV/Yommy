# Yommy v2 デプロイ手順（簡易版）

## 🚀 クイックスタート

### 1. 依存関係の再インストール

```bash
cd /Users/ootsukaumihei/ultla-flyer/universal-ruby-reader-v2
rm -rf node_modules .next package-lock.json
npm install
```

### 2. ビルドテスト

```bash
npm run build
```

ビルドが成功することを確認してください。

### 3. Gitにコミット（新規リポジトリとして）

```bash
# 既存のGitリポジトリから独立させる場合
cd /Users/ootsukaumihei/ultla-flyer/universal-ruby-reader-v2

# .gitフォルダを削除して新規リポジトリとして開始（オプション）
# rm -rf .git

git init
git add .
git commit -m "Initial commit: Yommy v2 - 新しいサイトとしてデプロイ"
```

### 4. GitHubにプッシュ（新規リポジトリ）

```bash
# GitHubで新しいリポジトリを作成（例: yommy-v2）
# その後、以下を実行
git remote add origin https://github.com/YOUR_USERNAME/yommy-v2.git
git branch -M main
git push -u origin main
```

### 5. Vercelでデプロイ

#### 方法A: Vercel CLI（簡単）

```bash
npm install -g vercel
vercel login
vercel
```

初回デプロイ時の質問：
- **Set up and deploy?** → `Y`
- **Which scope?** → アカウント選択
- **Link to existing project?** → `N`
- **What's your project's name?** → `yommy-v2`
- **In which directory is your code located?** → `./` (Enter)
- **Want to override the settings?** → `N`

本番デプロイ：
```bash
vercel --prod
```

#### 方法B: Vercel Dashboard（推奨）

1. [Vercel Dashboard](https://vercel.com/dashboard) にアクセス
2. 「Add New...」→「Project」をクリック
3. GitHubリポジトリ `yommy-v2` を選択
4. プロジェクト設定を確認：
   - **Framework Preset**: Next.js（自動検出）
   - **Root Directory**: `./`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
5. 「Deploy」をクリック

## ✅ デプロイ後の確認

1. サイトが正常に表示される
2. ファイルアップロードが動作する
3. ルビ生成が動作する
4. テーマ切り替えが動作する

## 📝 注意事項

- Next.js 15にダウングレード済み
- `kuromoji`と`tesseract.js`はdynamic importに変更済み
- ビルドフリーズ問題を解決済み
