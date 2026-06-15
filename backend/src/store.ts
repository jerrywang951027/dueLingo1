import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "./db.js";
import { SupportLanguage } from "./types.js";

const onboardingTokenTtlHours = 24;

type StoredAttempt = {
  id: string;
  userId: string;
  lessonId: string | null;
  courseId: string | null;
  levelId: string | null;
  chapterId: string | null;
  level: number | null;
  type: string;
  score: number;
  passed: boolean | null;
  mode: string | null;
  questionIds: string;
  answers: string | null;
  attemptNumber: number;
  createdAt: Date;
};

type CreateUserInput = {
  email: string;
  displayName: string;
  supportLanguage: SupportLanguage;
  startingLevel: number;
  dailyGoalMinutes: number;
  chapterPreference: "short" | "balanced" | "deep";
  learningGoal?: string;
};

type VoiceSettingsInput = {
  voiceCharacter?: "sofia" | "mateo" | "lucia" | "carlos";
  voiceSpeed?: number;
  crispVoice?: boolean;
  selectedVoiceURI?: string;
};

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function toPublicUser<T extends { passwordHash: string | null }>(user: T) {
  const { passwordHash: _passwordHash, ...publicUser } = user;
  return publicUser;
}

export async function createUser(input: CreateUserInput) {
  return prisma.user.upsert({
    where: { email: input.email },
    update: {
      displayName: input.displayName,
      supportLanguage: input.supportLanguage,
      startingLevel: input.startingLevel,
      dailyGoalMinutes: input.dailyGoalMinutes,
      chapterPreference: input.chapterPreference,
      learningGoal: input.learningGoal
    },
    create: input
  });
}

export async function createOnboardingToken(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + onboardingTokenTtlHours * 60 * 60 * 1000);

  await prisma.onboardingToken.create({
    data: {
      tokenHash: hashToken(token),
      userId,
      expiresAt
    }
  });

  return token;
}

export async function finishOnboarding(token: string, password: string) {
  const tokenHash = hashToken(token);
  const savedToken = await prisma.onboardingToken.findUnique({
    where: { tokenHash },
    include: { user: true }
  });

  if (!savedToken || savedToken.expiresAt < new Date()) {
    return undefined;
  }

  if (savedToken.usedAt) {
    return savedToken.user.onboardedAt ? savedToken.user : undefined;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const [user] = await prisma.$transaction([
    prisma.user.update({
      where: { id: savedToken.userId },
      data: {
        passwordHash,
        onboardedAt: new Date()
      }
    }),
    prisma.onboardingToken.update({
      where: { id: savedToken.id },
      data: { usedAt: new Date() }
    })
  ]);

  return user;
}

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user?.passwordHash || !user.onboardedAt) return undefined;

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  return passwordMatches ? user : undefined;
}

export async function findUser(userId: string) {
  return prisma.user.findUnique({ where: { id: userId } });
}

export async function updateUserVoiceSettings(userId: string, input: VoiceSettingsInput) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      voiceCharacter: input.voiceCharacter,
      voiceSpeed: input.voiceSpeed,
      crispVoice: input.crispVoice,
      selectedVoiceURI: input.selectedVoiceURI
    }
  });
}

export async function recordAttempt(attempt: {
  userId: string;
  lessonId?: string;
  courseId?: string;
  levelId?: string;
  chapterId?: string;
  chapter?: number;
  level?: number;
  type: "quiz" | "exam";
  score: number;
  passed?: boolean;
  mode?: "same" | "dynamic";
  questionIds: string[];
  answers?: Record<string, string>;
}) {
  const attemptNumber = await prisma.attempt.count({
    where: {
      userId: attempt.userId,
      type: attempt.type,
      lessonId: attempt.lessonId,
      levelId: attempt.levelId,
      chapterId: attempt.chapterId,
      level: attempt.level
    }
  }) + 1;

  const savedAttempt = await prisma.attempt.create({
    data: {
      userId: attempt.userId,
      lessonId: attempt.lessonId,
      courseId: attempt.courseId,
      levelId: attempt.levelId,
      chapterId: attempt.chapterId,
      level: attempt.level,
      type: attempt.type,
      score: attempt.score,
      passed: attempt.passed,
      mode: attempt.mode,
      questionIds: JSON.stringify(attempt.questionIds),
      answers: attempt.answers ? JSON.stringify(attempt.answers) : undefined,
      attemptNumber
    }
  });

  if (attempt.type === "quiz" && attempt.courseId && attempt.levelId && attempt.chapterId && attempt.level && attempt.chapter) {
    const current = await prisma.chapterProgress.findUnique({
      where: {
        userId_chapterId: {
          userId: attempt.userId,
          chapterId: attempt.chapterId
        }
      }
    });

    if (current) {
      await prisma.chapterProgress.update({
        where: { id: current.id },
        data: {
          status: "completed",
          quizAttemptCount: current.quizAttemptCount + 1,
          bestQuizScore: Math.max(current.bestQuizScore ?? 0, attempt.score),
          lastQuizScore: attempt.score,
          completedAt: current.completedAt ?? new Date()
        }
      });
    } else {
      await prisma.chapterProgress.create({
        data: {
          userId: attempt.userId,
          courseId: attempt.courseId,
          levelId: attempt.levelId,
          chapterId: attempt.chapterId,
          level: attempt.level,
          chapter: attempt.chapter,
          status: "completed",
          quizAttemptCount: 1,
          bestQuizScore: attempt.score,
          lastQuizScore: attempt.score,
          completedAt: new Date()
        }
      });
    }
  }

  if (attempt.type === "exam" && attempt.courseId && attempt.levelId && attempt.level) {
    const current = await prisma.levelProgress.findUnique({
      where: {
        userId_levelId: {
          userId: attempt.userId,
          levelId: attempt.levelId
        }
      }
    });
    const status = attempt.passed ? "completed" : "in_progress";

    if (current) {
      await prisma.levelProgress.update({
        where: { id: current.id },
        data: {
          status: attempt.passed ? "completed" : current.status === "completed" ? "completed" : status,
          examAttemptCount: current.examAttemptCount + 1,
          bestExamScore: Math.max(current.bestExamScore ?? 0, attempt.score),
          lastExamScore: attempt.score,
          completedAt: attempt.passed ? current.completedAt ?? new Date() : current.completedAt
        }
      });
    } else {
      await prisma.levelProgress.create({
        data: {
          userId: attempt.userId,
          courseId: attempt.courseId,
          levelId: attempt.levelId,
          level: attempt.level,
          status,
          examAttemptCount: 1,
          bestExamScore: attempt.score,
          lastExamScore: attempt.score,
          completedAt: attempt.passed ? new Date() : undefined
        }
      });
    }
  }

  return savedAttempt;
}

export async function getDashboard(userId: string) {
  const user = await findUser(userId);
  if (!user) return undefined;

  const attempts: StoredAttempt[] = await prisma.attempt.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" }
  });
  const normalizedAttempts = attempts.map((attempt) => ({
    ...attempt,
    questionIds: JSON.parse(attempt.questionIds) as string[],
    answers: attempt.answers ? (JSON.parse(attempt.answers) as Record<string, string>) : undefined
  }));
  const quizAttempts = normalizedAttempts.filter((attempt) => attempt.type === "quiz");
  const examAttempts = normalizedAttempts.filter((attempt) => attempt.type === "exam");
  const [chapterProgress, levelProgress] = await Promise.all([
    prisma.chapterProgress.findMany({
      where: { userId },
      orderBy: [{ level: "asc" }, { chapter: "asc" }]
    }),
    prisma.levelProgress.findMany({
      where: { userId },
      orderBy: { level: "asc" }
    })
  ]);

  return {
    user: toPublicUser(user),
    summary: {
      quizAttempts: quizAttempts.length,
      examAttempts: examAttempts.length,
      averageQuizScore: quizAttempts.length
        ? Math.round(quizAttempts.reduce((sum, attempt) => sum + attempt.score, 0) / quizAttempts.length)
        : 0,
      unlockedLevel: Math.min(10, 1 + examAttempts.filter((attempt) => attempt.passed).length)
    },
    attempts: normalizedAttempts,
    progress: {
      chapters: chapterProgress,
      levels: levelProgress
    }
  };
}
