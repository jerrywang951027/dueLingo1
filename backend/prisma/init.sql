PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS "User" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "email" TEXT NOT NULL UNIQUE,
  "displayName" TEXT NOT NULL,
  "supportLanguage" TEXT NOT NULL,
  "startingLevel" INTEGER NOT NULL DEFAULT 1,
  "dailyGoalMinutes" INTEGER NOT NULL DEFAULT 15,
  "chapterPreference" TEXT NOT NULL DEFAULT 'short',
  "learningGoal" TEXT,
  "voiceCharacter" TEXT NOT NULL DEFAULT 'sofia',
  "voiceSpeed" REAL NOT NULL DEFAULT 0.9,
  "crispVoice" BOOLEAN NOT NULL DEFAULT 1,
  "selectedVoiceURI" TEXT NOT NULL DEFAULT 'auto',
  "passwordHash" TEXT,
  "onboardedAt" DATETIME,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS "OnboardingToken" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "tokenHash" TEXT NOT NULL UNIQUE,
  "userId" TEXT NOT NULL,
  "expiresAt" DATETIME NOT NULL,
  "usedAt" DATETIME,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "OnboardingToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "OnboardingToken_userId_idx" ON "OnboardingToken"("userId");
CREATE INDEX IF NOT EXISTS "OnboardingToken_expiresAt_idx" ON "OnboardingToken"("expiresAt");

CREATE TABLE IF NOT EXISTS "Attempt" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "lessonId" TEXT,
  "courseId" TEXT,
  "levelId" TEXT,
  "chapterId" TEXT,
  "level" INTEGER,
  "type" TEXT NOT NULL,
  "score" INTEGER NOT NULL,
  "passed" BOOLEAN,
  "mode" TEXT,
  "questionIds" TEXT NOT NULL,
  "answers" TEXT,
  "attemptNumber" INTEGER NOT NULL DEFAULT 1,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Attempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "Attempt_userId_type_idx" ON "Attempt"("userId", "type");
CREATE INDEX IF NOT EXISTS "Attempt_lessonId_idx" ON "Attempt"("lessonId");
CREATE INDEX IF NOT EXISTS "Attempt_courseId_idx" ON "Attempt"("courseId");
CREATE INDEX IF NOT EXISTS "Attempt_levelId_idx" ON "Attempt"("levelId");
CREATE INDEX IF NOT EXISTS "Attempt_chapterId_idx" ON "Attempt"("chapterId");
CREATE INDEX IF NOT EXISTS "Attempt_level_idx" ON "Attempt"("level");

CREATE TABLE IF NOT EXISTS "ChapterProgress" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "courseId" TEXT NOT NULL,
  "levelId" TEXT NOT NULL,
  "chapterId" TEXT NOT NULL,
  "level" INTEGER NOT NULL,
  "chapter" INTEGER NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'not_started',
  "quizAttemptCount" INTEGER NOT NULL DEFAULT 0,
  "bestQuizScore" INTEGER,
  "lastQuizScore" INTEGER,
  "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "completedAt" DATETIME,
  "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "ChapterProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "ChapterProgress_userId_chapterId_key" ON "ChapterProgress"("userId", "chapterId");
CREATE INDEX IF NOT EXISTS "ChapterProgress_userId_levelId_idx" ON "ChapterProgress"("userId", "levelId");
CREATE INDEX IF NOT EXISTS "ChapterProgress_courseId_levelId_chapterId_idx" ON "ChapterProgress"("courseId", "levelId", "chapterId");

CREATE TABLE IF NOT EXISTS "LevelProgress" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "courseId" TEXT NOT NULL,
  "levelId" TEXT NOT NULL,
  "level" INTEGER NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'locked',
  "examAttemptCount" INTEGER NOT NULL DEFAULT 0,
  "bestExamScore" INTEGER,
  "lastExamScore" INTEGER,
  "unlockedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "completedAt" DATETIME,
  "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "LevelProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "LevelProgress_userId_levelId_key" ON "LevelProgress"("userId", "levelId");
CREATE INDEX IF NOT EXISTS "LevelProgress_courseId_levelId_idx" ON "LevelProgress"("courseId", "levelId");
