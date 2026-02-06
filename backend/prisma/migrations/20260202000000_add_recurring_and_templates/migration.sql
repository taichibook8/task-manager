-- AlterTable: Task に recurringRule, reminderMinutes を追加
ALTER TABLE "Task" ADD COLUMN IF NOT EXISTS "recurringRule" TEXT;
ALTER TABLE "Task" ADD COLUMN IF NOT EXISTS "reminderMinutes" INTEGER;

-- CreateTable: TaskTemplate（既に存在する場合はスキップするため、一度存在確認が必要な場合は db push を推奨）
CREATE TABLE IF NOT EXISTS "TaskTemplate" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TaskTemplate_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "TaskTemplateItem" (
    "id" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "priority" "Priority" NOT NULL DEFAULT 'MEDIUM',
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "TaskTemplateItem_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "TaskTemplate_userId_idx" ON "TaskTemplate"("userId");
CREATE INDEX IF NOT EXISTS "TaskTemplateItem_templateId_idx" ON "TaskTemplateItem"("templateId");
