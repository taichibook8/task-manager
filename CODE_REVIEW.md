# コードレビュー結果

## 📋 概要
アンチグラビティで生成されたタスク管理アプリのコードレビュー結果です。

---

## 🔴 重大な問題（即座に修正が必要）

### 1. **セキュリティ: CORS設定が全開放**
**場所:** `backend/src/app.ts:16`
```typescript
app.use(cors()); // すべてのオリジンからアクセス可能
```

**問題:**
- 本番環境で任意のオリジンからのリクエストを受け入れてしまう
- CSRF攻撃のリスク

**修正案:**
```typescript
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
}));
```

---

### 2. **セキュリティ: SQLインジェクションのリスク**
**場所:** `backend/src/controllers/taskController.ts:43,72`
```typescript
const { sortBy = 'createdAt', order = 'desc' } = req.query;
// ...
orderBy: {
    [sortBy as string]: order, // 任意の文字列がそのまま使用される
}
```

**問題:**
- クエリパラメータがそのままPrismaのorderByに渡される
- 悪意のある入力で予期しない動作やエラーが発生する可能性

**修正案:**
```typescript
const allowedSortFields = ['createdAt', 'updatedAt', 'dueDate', 'priority', 'status'];
const sortBy = allowedSortFields.includes(req.query.sortBy as string) 
    ? req.query.sortBy as string 
    : 'createdAt';
const order = req.query.order === 'asc' ? 'asc' : 'desc';
```

---

### 3. **パフォーマンス: PrismaClientの多重インスタンス化**
**場所:** 各コントローラーファイル

**問題:**
- 各コントローラーで個別に`new PrismaClient()`を生成
- データベース接続プールが無駄に増える
- メモリリークのリスク

**修正案:**
`backend/src/lib/prisma.ts`を作成:
```typescript
import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = prisma;
}

export default prisma;
```

---

## 🟡 中程度の問題（早急に修正推奨）

### 4. **セキュリティ: パスワード強度が弱い**
**場所:** `backend/src/controllers/authController.ts:14`
```typescript
password: z.string().min(8, 'パスワードは8文字以上である必要があります'),
```

**問題:**
- 8文字のみの検証で、大文字・小文字・数字・記号の要件がない
- ブルートフォース攻撃に弱い

**修正案:**
```typescript
password: z.string()
    .min(8, 'パスワードは8文字以上である必要があります')
    .regex(/[A-Z]/, '大文字を含む必要があります')
    .regex(/[a-z]/, '小文字を含む必要があります')
    .regex(/[0-9]/, '数字を含む必要があります')
    .regex(/[^A-Za-z0-9]/, '記号を含む必要があります'),
```

---

### 5. **セキュリティ: レート制限がない**
**問題:**
- ログイン/登録エンドポイントにレート制限がない
- ブルートフォース攻撃やアカウント作成スパムのリスク

**修正案:**
`express-rate-limit`を導入:
```typescript
import rateLimit from 'express-rate-limit';

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15分
    max: 5, // 最大5回
    message: 'リクエストが多すぎます。しばらく待ってから再試行してください。',
});
```

---

### 6. **バグ: カテゴリの循環参照チェックが不完全**
**場所:** `backend/src/controllers/categoryController.ts:167-171`

**問題:**
- 直接の親子関係のみチェック
- 深い階層での循環参照（例: A→B→C→A）を検出できない

**修正案:**
再帰的に親カテゴリをチェックする関数を実装

---

### 7. **バグ: 日付バリデーションが不十分**
**場所:** `backend/src/controllers/taskController.ts:16-18`
```typescript
startDate: z.string().datetime().optional(),
```

**問題:**
- `z.string().datetime()`はISO 8601形式を検証するが、タイムゾーン情報がない場合の処理が不明確
- 過去の日付や未来の日付の妥当性チェックがない

**修正案:**
```typescript
startDate: z.string().datetime().optional().refine(
    (date) => !date || new Date(date) > new Date('1900-01-01'),
    '有効な日付を入力してください'
),
```

---

### 8. **パフォーマンス: N+1クエリの可能性**
**場所:** `backend/src/controllers/taskController.ts:59-74`

**問題:**
- タスク一覧取得時に、各タスクの関連データ（category, tags, subtasks, milestones）を個別に取得する可能性

**確認が必要:**
- Prismaの`include`は適切にJOINを使用しているが、大量データ時のパフォーマンステストが必要

---

## 🟢 軽微な問題・改善提案

### 9. **エラーハンドリング: 一部のエラーが再スローされる**
**場所:** 各コントローラー

**問題:**
- `catch`ブロックで`throw error`している箇所がある
- エラーハンドラーミドルウェアに到達するが、一部のエラーは適切に処理されていない

**例:** `authController.ts:85,141`

---

### 10. **セキュリティ: エラーメッセージの情報漏洩**
**場所:** `backend/src/middleware/errorHandler.ts:51-54`

**問題:**
- 開発環境ではエラーメッセージをそのまま返している
- スタックトレースや内部情報が漏洩する可能性

**修正案:**
```typescript
const errorMessage = process.env.NODE_ENV === 'production'
    ? '予期しないエラーが発生しました'
    : err.message;

// スタックトレースはログにのみ記録
console.error('Error stack:', err.stack);
```

---

### 11. **技術的負債: 環境変数の検証がない**
**問題:**
- 起動時に必須環境変数（JWT_SECRET, DATABASE_URL）の存在確認がない
- 実行時エラーになるまで気づけない

**修正案:**
起動時に環境変数を検証する関数を追加

---

### 12. **セキュリティ: JWTトークンのリフレッシュ機能がない**
**問題:**
- トークンの有効期限が7日と長い
- トークンが漏洩した場合のリスクが高い

**改善提案:**
- アクセストークン（短期）とリフレッシュトークン（長期）の2トークン方式を導入

---

### 13. **パフォーマンス: ページネーションがない**
**場所:** `backend/src/controllers/taskController.ts:36`

**問題:**
- タスク一覧取得にページネーションがない
- 大量のタスクがある場合、パフォーマンス問題が発生

**修正案:**
```typescript
const page = parseInt(req.query.page as string) || 1;
const limit = parseInt(req.query.limit as string) || 20;
const skip = (page - 1) * limit;

const tasks = await prisma.task.findMany({
    where,
    skip,
    take: limit,
    // ...
});
```

---

### 14. **フロントエンド: localStorageのセキュリティ**
**場所:** `frontend/src/lib/stores/authStore.ts:33,58`

**問題:**
- トークンをlocalStorageに保存
- XSS攻撃でトークンが盗まれるリスク

**改善提案:**
- httpOnlyクッキーを使用（バックエンド側の対応も必要）
- または、トークンの有効期限を短くし、リフレッシュトークンと組み合わせる

---

## ✅ 良い点

1. **型安全性:** TypeScriptとZodによる適切な型定義とバリデーション
2. **エラーハンドリング:** 統一されたエラーレスポンス形式
3. **認証ミドルウェア:** JWT認証の実装が適切
4. **データベース設計:** Prismaスキーマが適切に設計されている
5. **コード構造:** コントローラー、ルート、ミドルウェアの分離が適切

---

## 📝 修正優先度

### 最優先（即座に修正）
1. CORS設定の修正
2. SQLインジェクションリスクの修正
3. PrismaClientのシングルトン化

### 高優先度（1週間以内）
4. パスワード強度の強化
5. レート制限の実装
6. カテゴリ循環参照チェックの改善

### 中優先度（1ヶ月以内）
7. 日付バリデーションの改善
8. ページネーションの実装
9. 環境変数検証の追加

### 低優先度（改善提案）
10. JWTリフレッシュトークンの実装
11. localStorageからhttpOnlyクッキーへの移行

---

## 🔧 推奨される追加実装

1. **ロギング:** WinstonやPinoなどのロギングライブラリの導入
2. **テスト:** Jest/Vitestによる単体テスト・統合テスト
3. **APIドキュメント:** Swagger/OpenAPIの導入
4. **監視:** エラートラッキング（Sentry等）の導入
5. **CI/CD:** GitHub Actions等による自動テスト・デプロイ
