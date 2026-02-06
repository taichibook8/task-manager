# Task Manager - iPhoneカレンダー風タスク管理アプリ

シンプルで美しい長期タスク管理アプリ。iPhoneカレンダー風のUIとカレンダー上での進捗視覚化が特徴です。

## 🚀 セットアップ手順

### 前提条件

- Node.js 18以上
- PostgreSQL（SupabaseまたはNeonを推奨）

### 1. リポジトリのクローン

```bash
cd task-manager
```

### 2. バックエンドのセットアップ

```bash
cd backend

# 依存関係のインストール
npm install

# 環境変数の設定
# .envファイルを開いて、DATABASE_URLとJWT_SECRETを設定してください
# 例:
# DATABASE_URL="postgresql://user:password@localhost:5432/taskmanager"
# JWT_SECRET="your-secret-key-here"
# PORT=3001

# Prismaクライアントの生成
npm run prisma:generate

# データベースマイグレーション
npm run prisma:migrate

# スキーマ変更時は `npx prisma db push` で反映することも可能

# 開発サーバー起動
npm run dev
```

サーバーが `http://localhost:3001` で起動します。

### 3. フロントエンドのセットアップ

```bash
cd ../frontend

# 依存関係のインストール
npm install

# 開発サーバー起動
npm run dev
```

アプリが `http://localhost:3000` で起動します。

## 📁 プロジェクト構造

```
task-manager/
├── backend/                 # バックエンドAPI
│   ├── src/
│   │   ├── controllers/    # コントローラー
│   │   ├── middleware/     # ミドルウェア
│   │   ├── routes/         # ルーティング
│   │   ├── types/          # 型定義
│   │   ├── utils/          # ユーティリティ
│   │   ├── app.ts          # Express設定
│   │   └── server.ts       # サーバーエントリーポイント
│   └── prisma/
│       └── schema.prisma   # データベーススキーマ
│
└── frontend/               # Next.js フロントエンド
    ├── src/
    │   ├── app/           # App Router
    │   │   ├── (auth)/   # 認証ページ
    │   │   ├── dashboard/ # ダッシュボード
    │   │   └── layout.tsx
    │   └── lib/
    │       ├── api/      # APIクライアント
    │       ├── stores/   # Zustandストア
    │       └── types/    # 型定義
    └── tailwind.config.ts # Tailwind設定
```

## 🔑 主要機能（Phase 1完了）

### ✅ 認証機能
- ユーザー登録（メールアドレス + パスワード）
- ログイン（JWTトークン発行）
- 認証状態管理

### ✅ バックエンドAPI
- タスクCRUD操作
- タスクステータス更新
- タスク進捗率更新
- フィルタ・ソート機能

### ✅ フロントエンド
- Apple風デザインシステム
- 認証画面（ログイン・登録）
- ダッシュボード（基本）
- Zustand状態管理

## 🎨 デザインシステム

### カラーパレット
- **Apple Blue**: #007AFF
- **Apple Green**: #34C759
- **Apple Orange**: #FF9500
- **Apple Red**: #FF3B30
- **Apple Purple**: #AF52DE

### タイポグラフィ
- フォント: -apple-system, SF Pro Display, Helvetica Neue

### コンポーネント
- 角丸: 12px (apple), 16px (apple-lg)
- シャドウ: 控えめで柔らかい影

## 📝 API エンドポイント

### 認証
- `POST /api/auth/register` - ユーザー登録
- `POST /api/auth/login` - ログイン
- `GET /api/auth/me` - 現在のユーザー情報取得

### タスク
- `GET /api/tasks` - タスク一覧取得（検索・フィルタ・ページネーション対応）
- `GET /api/tasks/:id` - タスク詳細取得
- `POST /api/tasks` - タスク作成
- `PUT /api/tasks/:id` - タスク更新
- `DELETE /api/tasks/:id` - タスク削除
- `PATCH /api/tasks/:id/status` - ステータス更新
- `PATCH /api/tasks/:id/progress` - 進捗率更新
- `PATCH /api/tasks/:id/dates` - 日付更新（ドラッグ&ドロップ用）

### サブタスク
- `GET /api/tasks/:taskId/subtasks` - サブタスク一覧
- `POST /api/tasks/:taskId/subtasks` - サブタスク作成
- `PUT /api/tasks/:taskId/subtasks/:id` - サブタスク更新
- `DELETE /api/tasks/:taskId/subtasks/:id` - サブタスク削除

### マイルストーン
- `GET /api/tasks/:taskId/milestones` - マイルストーン一覧
- `POST /api/tasks/:taskId/milestones` - マイルストーン作成
- `PUT /api/tasks/:taskId/milestones/:id` - マイルストーン更新
- `DELETE /api/tasks/:taskId/milestones/:id` - マイルストーン削除

## 🔧 技術スタック

### フロントエンド
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Zustand
- Axios
- Framer Motion
- date-fns

### バックエンド
- Node.js
- Express
- TypeScript
- Prisma
- PostgreSQL
- JWT
- bcrypt
- Zod

## ✅ 実装済み機能（2025年2月）

### コア機能
- [x] カレンダー（月/週/日ビュー切り替え）
- [x] タスク一覧・追加・編集UI
- [x] カレンダー上でのタスク表示
- [x] 進捗率の視覚化（日付セルにプログレスバー）
- [x] ドラッグ&ドロップで日付変更
- [x] 検索・カテゴリ・ステータス・優先度フィルタ
- [x] クイック追加（ヘッダーから素早くタスク作成）

### タスク詳細
- [x] カテゴリ・タグの紐付け
- [x] サブタスク（追加・完了・削除）
- [x] マイルストーン（追加・完了・削除）
- [x] 繰り返しタスク設定（毎日/毎週/毎月/毎年）
- [x] リマインダー（期限前通知）
- [x] ブラウザ通知（リマインダー時刻に通知）

## 🌐 インターネットに公開する

テストが通ったら、そのまま本番公開できます。

| 手順 | 内容 |
|------|------|
| 1 | **GitHub** にリポジトリをプッシュする |
| 2 | **Railway または Render** でバックエンドをデプロイ（DB は Supabase または新規） |
| 3 | **Vercel** でフロントエンドをデプロイ |
| 4 | 環境変数・CORS（`FRONTEND_URL`）を本番用に設定 |

📖 **詳細**: [インターネット公開の手順.md](./インターネット公開の手順.md) にデプロイの流れと環境変数一覧があります。

### 公開前の確認

- [ ] `backend`: `npm run check` が通る
- [ ] `frontend`: `npm run check` が通る
- [ ] `.env` / `.env.local` を Git にコミットしていない

## 📄 ライセンス

MIT
