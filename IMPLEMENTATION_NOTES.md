# 実装メモ（統合プロンプトに基づく変更）

このドキュメントは、タスク管理アプリの統合プロンプトに従った実装・修正で変更・追加したファイルを整理したものです。

---

## 2.5 時間単位の予定（Apple カレンダー風）

### バックエンド
- `backend/prisma/schema.prisma` — `Task` に `startTime`, `endTime` (String?, "HH:mm") を追加
- `backend/prisma/migrations/20260203000000_add_start_end_time/migration.sql` — マイグレーション
- `backend/src/controllers/taskController.ts` — 作成・更新・日付更新で `startTime`/`endTime` のバリデーションと保存、`updateDatesSchema` に時刻を追加

### フロントエンド
- `frontend/src/lib/types/index.ts` — `Task` に `startTime?`, `endTime?` を追加
- `frontend/src/lib/api/tasks.ts` — `CreateTaskData`/`UpdateTaskData` と `updateTaskDates` の型に `startTime`/`endTime` を追加、`exportTasksCsv` を追加
- `frontend/src/components/tasks/TaskForm.tsx` — 開始時刻・終了時刻の state と入力欄（type="time"）、submit 時に送信
- `frontend/src/lib/utils/taskUtils.ts` — `timeToMinutes`, `minutesToTime`, `hasTimeRange`, `getTimedTasksForDate`, `getAllDayTasksForDate`, `getTaskMinutesRange`, `getTimedTaskLanes` を追加
- `frontend/src/components/calendar/DayCalendar.tsx` — 0〜24時の時間軸（1h=48px、30分刻み）、終日エリア、時間付き予定ブロック（重なりは横にずらす）、時間スロットクリックで `onAddEvent`
- `frontend/src/components/calendar/DateCell.tsx` — 時間付きタスクを「10:00 会議」形式で表示
- `frontend/src/lib/utils/naturalLanguageDate.ts` — `ParsedNaturalLanguageInput` に `startTime`/`endTime`、範囲 "10:00-11:30" と「10時」の解釈を追加
- `frontend/src/components/tasks/QuickAdd.tsx` — パース結果の `startTime`/`endTime` を create 時に送信

---

## 2.6 全文検索
- 既存: `backend` の `getTasks` で `search` クエリに `contains` + `mode: 'insensitive'` で対応済み
- `frontend/src/components/tasks/TaskList.tsx` — 検索入力に `id="task-search-input"` と placeholder「検索（/ でフォーカス）」「min-h-[44px]」を追加

---

## 2.6 データのエクスポート（CSV）
- `backend/src/controllers/taskController.ts` — `escapeCsvField`, `toDateOnly`, `exportTasksCsv` を追加（UTF-8 BOM、指定列）
- `backend/src/routes/taskRoutes.ts` — `GET /export` で `exportTasksCsv` を登録
- `frontend/src/lib/api/tasks.ts` — `exportTasksCsv()` を追加（Blob でダウンロード）
- `frontend/src/app/dashboard/tasks/page.tsx` — 「CSV エクスポート」ボタンを追加

---

## 2.6 ダークモード（手動切り替え）
- `frontend/tailwind.config.ts` — `darkMode: 'class'` を追加
- `frontend/src/lib/stores/themeStore.ts` — 新規（`theme`, `setTheme`, `toggleTheme`, persist）
- `frontend/src/components/layout/ThemeProvider.tsx` — 新規（`theme` に応じて `document.documentElement` に `dark` クラスを付与）
- `frontend/src/app/layout.tsx` — `ThemeProvider` でラップ、`body` に `dark:` 用クラス、`suppressHydrationWarning`
- `frontend/src/app/dashboard/settings/page.tsx` — ダークモード切替スイッチとキーボードショートカット一覧を追加、カードに `dark:` を追加
- `frontend/src/components/layout/Sidebar.tsx` — `dark:` 用の背景・文字色・ボーダーを追加
- `frontend/src/components/layout/Header.tsx` — `dark:` 用の背景・文字色を追加
- `frontend/src/components/calendar/DayCalendar.tsx` — 時間軸エリアに `dark:` を追加（既存）

---

## 2.6 キーボードショートカット
- `frontend/src/hooks/useKeyboardShortcuts.ts` — 新規（`/` 検索フォーカス、`N` 新規タスク、`T` 今日、`1`/`2`/`3` ビュー、イベント発火と購読、`KEYBOARD_SHORTCUTS` 一覧）
- `frontend/src/app/dashboard/layout.tsx` — 新規（`useKeyboardShortcuts` を呼ぶだけ）
- `frontend/src/app/dashboard/page.tsx` — `useOnNewTaskShortcut`、新規タスク用 `handleCreateTask` とモーダル分岐
- `frontend/src/app/dashboard/tasks/page.tsx` — `useOnNewTaskShortcut` でモーダルを開く
- `frontend/src/app/dashboard/settings/page.tsx` — 設定画面にキーボードショートカット一覧を表示

---

## ディレクトリ構成の参照

```
task-manager/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   └── src/
│       ├── controllers/taskController.ts
│       └── routes/taskRoutes.ts
└── frontend/
    └── src/
        ├── app/
        │   ├── layout.tsx
        │   └── dashboard/
        │       ├── layout.tsx
        │       ├── page.tsx
        │       ├── tasks/page.tsx
        │       └── settings/page.tsx
        ├── components/
        │   ├── calendar/
        │   │   ├── DayCalendar.tsx
        │   │   └── DateCell.tsx
        │   ├── layout/
        │   │   ├── ThemeProvider.tsx
        │   │   ├── Sidebar.tsx
        │   │   └── Header.tsx
        │   └── tasks/
        │       ├── TaskForm.tsx
        │       ├── TaskList.tsx
        │       └── QuickAdd.tsx
        ├── hooks/
        │   └── useKeyboardShortcuts.ts
        ├── lib/
        │   ├── api/tasks.ts
        │   ├── stores/themeStore.ts
        │   ├── types/index.ts
        │   └── utils/
        │       ├── taskUtils.ts
        │       └── naturalLanguageDate.ts
        └── tailwind.config.ts
```

---

## 実行・確認

1. **バックエンド**  
   `backend` で `npx prisma migrate deploy`（または `npx prisma db push`）でマイグレーションを適用後、`npm run dev` で起動。

2. **フロントエンド**  
   `frontend` で `npm run dev` で起動。

3. **手動確認**  
   - タスクの開始・終了時刻の入力と保存
   - 日ビューの時間軸表示と重なり（横並び）
   - 月・週ビューの「10:00 会議」表示
   - QuickAdd で「10時」「10:00-11:30」の解釈
   - 検索（/ でフォーカス）、CSV エクスポート、ダークモード切替、N / T / 1〜3 のショートカット
