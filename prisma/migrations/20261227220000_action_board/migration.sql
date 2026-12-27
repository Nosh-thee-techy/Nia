-- AlterEnum
ALTER TYPE "FocusType" ADD VALUE IF NOT EXISTS 'WORK';
ALTER TYPE "FocusType" ADD VALUE IF NOT EXISTS 'SCHOOL';
ALTER TYPE "FocusType" ADD VALUE IF NOT EXISTS 'FRIENDS';
ALTER TYPE "FocusType" ADD VALUE IF NOT EXISTS 'FAMILY';
ALTER TYPE "FocusType" ADD VALUE IF NOT EXISTS 'PEACE';
ALTER TYPE "FocusType" ADD VALUE IF NOT EXISTS 'FUN';
ALTER TYPE "FocusType" ADD VALUE IF NOT EXISTS 'SPIRITUALITY';

-- CreateEnum
CREATE TYPE "WheelSlice" AS ENUM ('MONEY', 'BODY', 'WORK', 'FAITH', 'FRIENDS', 'FAMILY', 'PEACE', 'FUN');
CREATE TYPE "ImageRole" AS ENUM ('OUTCOME', 'PROCESS', 'EXTRA');

-- AlterTable
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "resolution" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "onboardingPhase" TEXT NOT NULL DEFAULT 'welcome';
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "reflectionEncrypted" TEXT;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "calendarCounts" JSONB;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "quarterIndex" INTEGER NOT NULL DEFAULT 1;
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "lastWheelYear" INTEGER;

ALTER TABLE "FocusArea" ADD COLUMN IF NOT EXISTS "outcomeImage" TEXT;
ALTER TABLE "FocusArea" ADD COLUMN IF NOT EXISTS "processImage" TEXT;
ALTER TABLE "FocusArea" ADD COLUMN IF NOT EXISTS "caption" TEXT;
ALTER TABLE "FocusArea" ADD COLUMN IF NOT EXISTS "obstacle" TEXT;
ALTER TABLE "FocusArea" ADD COLUMN IF NOT EXISTS "wordOfYear" TEXT;
ALTER TABLE "FocusArea" ADD COLUMN IF NOT EXISTS "feelingChips" TEXT[] DEFAULT ARRAY[]::TEXT[];

ALTER TABLE "MoodBoardItem" ADD COLUMN IF NOT EXISTS "role" "ImageRole" NOT NULL DEFAULT 'EXTRA';

ALTER TABLE "Goal" ADD COLUMN IF NOT EXISTS "chainId" TEXT;

ALTER TABLE "Habit" ADD COLUMN IF NOT EXISTS "visionImage" TEXT;

-- CreateTable
CREATE TABLE "ReflectionAnswer" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "screenKey" TEXT NOT NULL,
    "payloadEncrypted" TEXT NOT NULL,
    "skipped" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ReflectionAnswer_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "WheelScore" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "slice" "WheelSlice" NOT NULL,
    "score" INTEGER NOT NULL,
    "label" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "WheelScore_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "GoalChain" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "focusAreaId" TEXT NOT NULL,
    "visionCaption" TEXT NOT NULL,
    "yearlyProof" TEXT NOT NULL,
    "twelveWeekGoal" TEXT NOT NULL,
    "monthlyGoal" TEXT NOT NULL DEFAULT '',
    "weeklyAction" TEXT NOT NULL,
    "dailyTinyHabit" TEXT NOT NULL,
    "tinyMinutes" INTEGER NOT NULL DEFAULT 2,
    "cue" TEXT NOT NULL,
    "obstacle" TEXT NOT NULL,
    "ifThenPlan" TEXT NOT NULL,
    "approved" BOOLEAN NOT NULL DEFAULT false,
    "shrinkCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "GoalChain_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CheckIn" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "habitId" TEXT,
    "date" DATE NOT NULL,
    "kind" TEXT NOT NULL,
    "status" "CompletionStatus",
    "noteEncrypted" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CheckIn_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AiProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "memory" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "AiProfile_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AiUsageLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "job" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "tokens" INTEGER NOT NULL DEFAULT 0,
    "cached" BOOLEAN NOT NULL DEFAULT false,
    "ms" INTEGER NOT NULL DEFAULT 0,
    "fallback" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AiUsageLog_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ReflectionAnswer_userId_screenKey_key" ON "ReflectionAnswer"("userId", "screenKey");
CREATE INDEX "ReflectionAnswer_userId_idx" ON "ReflectionAnswer"("userId");
CREATE UNIQUE INDEX "WheelScore_userId_year_slice_key" ON "WheelScore"("userId", "year", "slice");
CREATE INDEX "WheelScore_userId_year_idx" ON "WheelScore"("userId", "year");
CREATE UNIQUE INDEX "GoalChain_focusAreaId_key" ON "GoalChain"("focusAreaId");
CREATE INDEX "GoalChain_userId_idx" ON "GoalChain"("userId");
CREATE UNIQUE INDEX "Goal_chainId_key" ON "Goal"("chainId");
CREATE INDEX "CheckIn_userId_date_idx" ON "CheckIn"("userId", "date");
CREATE INDEX "CheckIn_habitId_date_idx" ON "CheckIn"("habitId", "date");
CREATE UNIQUE INDEX "AiProfile_userId_key" ON "AiProfile"("userId");
CREATE INDEX "AiUsageLog_job_createdAt_idx" ON "AiUsageLog"("job", "createdAt");

ALTER TABLE "ReflectionAnswer" ADD CONSTRAINT "ReflectionAnswer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "WheelScore" ADD CONSTRAINT "WheelScore_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GoalChain" ADD CONSTRAINT "GoalChain_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GoalChain" ADD CONSTRAINT "GoalChain_focusAreaId_fkey" FOREIGN KEY ("focusAreaId") REFERENCES "FocusArea"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Goal" ADD CONSTRAINT "Goal_chainId_fkey" FOREIGN KEY ("chainId") REFERENCES "GoalChain"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "CheckIn" ADD CONSTRAINT "CheckIn_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CheckIn" ADD CONSTRAINT "CheckIn_habitId_fkey" FOREIGN KEY ("habitId") REFERENCES "Habit"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "AiProfile" ADD CONSTRAINT "AiProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
