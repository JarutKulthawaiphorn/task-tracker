-- AlterTable
ALTER TABLE "User" ADD COLUMN     "emailTaskDueSoon" BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE "TaskDueSoonEmail" (
    "taskId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TaskDueSoonEmail_pkey" PRIMARY KEY ("taskId","userId")
);

-- CreateIndex
CREATE INDEX "TaskDueSoonEmail_userId_idx" ON "TaskDueSoonEmail"("userId");

-- CreateIndex
CREATE INDEX "TaskDueSoonEmail_sentAt_idx" ON "TaskDueSoonEmail"("sentAt");

-- AddForeignKey
ALTER TABLE "TaskDueSoonEmail" ADD CONSTRAINT "TaskDueSoonEmail_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "Task"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TaskDueSoonEmail" ADD CONSTRAINT "TaskDueSoonEmail_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
