# Yommy デプロイガイド

## 📋 デプロイ前チェックリスト

### ✅ 1. プロジェクトの準備

- [x] Next.jsプロジェクトが正常に動作する
- [x] 依存関係がインストール済み (`npm install`)
- [x] ビルドが成功する (`npm run build`)
- [x] 画像ファイルが`public`フォルダに配置済み

### ✅ 2. 環境変数の確認

現在、環境変数は使用していませんが、将来的に追加する場合は以下を設定：
- `.env.local` ファイルを作成（Gitにコミットしない）
- Vercelのダッシュボードで環境変数を設定

### ✅ 3. Gitリポジトリの準備

```bash
# Gitリポジトリが初期化されていない場合
cd /Users/ootsukaumihei/ultla-flyer/universal-ruby-reader-v2
git init
git add .
git commit -m "Initial commit: Yommy v2"
```

## 🚀 Vercelへのデプロイ手順

### ⚠️ 重要: デプロイ前の準備

#### 1. 依存関係の再インストール（Next.js 15にダウングレード後）

```bash
cd /Users/ootsukaumihei/ultla-flyer/universal-ruby-reader-v2
rm -rf node_modules .next package-lock.json
npm install
```

#### 2. ビルドテスト

```bash
npm run build
```

ビルドが成功することを確認してください。

### 方法1: Vercel CLIを使用（推奨）

#### 1. Vercel CLIのインストール

```bash
npm install -g vercel
```

#### 2. Vercelにログイン

```bash
vercel login
```

#### 3. プロジェクトをデプロイ

```bash
cd /Users/ootsukaumihei/ultla-flyer/universal-ruby-reader-v2
vercel
```

初回デプロイ時は、以下の質問に答えます：
- **Set up and deploy?** → `Y`
- **Which scope?** → あなたのアカウントを選択
- **Link to existing project?** → `N` (新規プロジェクト)
- **What's your project's name?** → `yommy` または `yommy-v2` など
- **In which directory is your code located?** → `./` (そのままEnter)
- **Want to override the settings?** → `N` (デフォルト設定を使用)

#### 4. 本番環境へのデプロイ

```bash
vercel --prod
```

### 方法2: GitHub経由でデプロイ（推奨）

#### 1. GitHubリポジトリを作成

```bash
# GitHubで新しいリポジトリを作成（例: yommy-v2）
# その後、ローカルリポジトリを接続
cd /Users/ootsukaumihei/ultla-flyer/universal-ruby-reader-v2
git remote add origin https://github.com/YOUR_USERNAME/yommy-v2.git
git branch -M main
git push -u origin main
```

#### 2. Vercelでプロジェクトをインポート

1. [Vercel Dashboard](https://vercel.com/dashboard) にアクセス
2. 「Add New...」→「Project」をクリック
3. GitHubリポジトリを選択（`yommy-v2`）
4. プロジェクト設定を確認：
   - **Framework Preset**: Next.js（自動検出）
   - **Root Directory**: `./`（そのまま）
   - **Build Command**: `npm run build`（デフォルト）
   - **Output Directory**: `.next`（デフォルト）
5. 「Deploy」をクリック

#### 3. カスタムドメインの設定（オプション）

1. Vercelダッシュボードでプロジェクトを開く
2. 「Settings」→「Domains」を選択
3. カスタムドメインを追加（例: `yommy.app`）

## 🔧 デプロイ設定の確認

### `next.config.ts` の確認

現在の設定で問題ありません：
- `reactStrictMode: true`
- Webpack設定（pdfjs-dist用）

### ビルドコマンドの確認

```bash
npm run build
```

エラーが出ないことを確認してください。

## 📝 デプロイ後の確認事項

### ✅ 動作確認

1. **ホームページ**: イントロモーダルが表示される
2. **ファイルアップロード**: PDF/テキスト/画像が読み込める
3. **ルビ生成**: 漢字にルビが振られる
4. **テーマ切り替え**: ビタミン/ベリー/ミントが切り替わる
5. **音声読み上げ**: 再生ボタンが動作する
6. **印刷機能**: 印刷プレビューが正しく表示される

### 🐛 トラブルシューティング

#### ビルドエラーが発生する場合

```bash
# キャッシュをクリア
rm -rf .next
npm run build
```

#### 画像が表示されない場合

- `public`フォルダ内の画像ファイルが正しく配置されているか確認
- 画像のパスが`/yommy-icon-v2.png`になっているか確認

#### 環境変数のエラー

- `.env.local`ファイルがGitにコミットされていないか確認
- Vercelダッシュボードで環境変数を設定

## 🌐 デプロイ後のURL

デプロイが完了すると、以下のようなURLが生成されます：
- **プレビューURL**: `https://yommy-v2-xxxxx.vercel.app`
- **本番URL**: `https://yommy-v2.vercel.app`（カスタムドメイン設定時）

## 📚 参考リンク

- [Vercel Documentation](https://vercel.com/docs)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [Vercel CLI Reference](https://vercel.com/docs/cli)

## 🎉 次のステップ

デプロイが完了したら：
1. 動作確認を行う
2. フィードバックを収集
3. バージョン2の機能追加を検討
4. パフォーマンス最適化
