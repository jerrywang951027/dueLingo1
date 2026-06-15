import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { z } from "zod";
import { config } from "./config.js";
import { buildCourse, findLessonById, findLevelByNumber } from "./course.js";
import { asyncHandler, AppError, errorHandler } from "./errors.js";
import { sendOnboardingEmail } from "./email.js";
import { readCourse, writeCourse, addLevel, updateLevel, removeLevel, addLesson, updateLesson, removeLesson } from "./course-admin.js";
import { createOnboardingToken, createUser, findUser, finishOnboarding, getDashboard, loginUser, recordAttempt, toPublicUser, updateUserVoiceSettings } from "./store.js";

const app = express();
const fullCourse = buildCourse(100);

app.use(helmet());
app.use(cors({ origin: config.frontendUrl }));
app.use(express.json());
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 200,
    standardHeaders: "draft-7",
    legacyHeaders: false
  })
);

app.get("/health", (_request, response) => {
  response.json({ ok: true, service: "duoLingue API" });
});

app.post("/api/subscribe", asyncHandler(async (request, response) => {
  const body = z
    .object({
      email: z.string().email(),
      displayName: z.string().min(2).max(80),
      supportLanguage: z.enum(["english", "mandarin"]).default("english"),
      startingLevel: z.number().int().min(1).max(10).default(1),
      dailyGoalMinutes: z.number().int().min(5).max(120).default(15),
      chapterPreference: z.enum(["short", "balanced", "deep"]).default("short"),
      learningGoal: z.string().max(240).optional()
    })
    .parse(request.body);

  const user = await createUser(body);
  const token = await createOnboardingToken(user.id);

  try {
    await sendOnboardingEmail(user.email, token);
  } catch (error) {
    throw new AppError(
      "Email delivery is not configured or failed. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, and MAIL_FROM.",
      503,
      error instanceof Error ? error.message : error
    );
  }

  response.status(201).json({
    message: "Onboarding email sent.",
    userId: user.id
  });
}));

app.post("/api/onboard", asyncHandler(async (request, response) => {
  const body = z.object({ token: z.string(), password: z.string().min(8) }).parse(request.body);
  const user = await finishOnboarding(body.token, body.password);

  if (!user) {
    response.status(404).json({ error: "Invalid or expired onboarding token." });
    return;
  }

  response.json({ user: toPublicUser(user) });
}));

app.post("/api/login", asyncHandler(async (request, response) => {
  const body = z.object({ email: z.string().email(), password: z.string().min(8) }).parse(request.body);
  const user = await loginUser(body.email, body.password);

  if (!user) {
    response.status(401).json({ error: "Invalid email/password, or onboarding has not been completed." });
    return;
  }

  response.json({ user: toPublicUser(user) });
}));

app.get("/api/course", (request, response) => {
  const chapters = Number(request.query.chapters ?? 20);
  response.json({ levels: buildCourse(Math.min(Math.max(chapters, 1), 100)) });
});

app.get("/api/course/levels/:level", (request, response) => {
  const level = Number(request.params.level);
  const found = fullCourse.find((item) => item.level === level);
  if (!found) {
    response.status(404).json({ error: "Level not found." });
    return;
  }
  response.json({ level: found });
});

app.patch("/api/users/:userId/voice", asyncHandler(async (request, response) => {
  const body = z
    .object({
      voiceCharacter: z.enum(["sofia", "mateo", "lucia", "carlos"]).optional(),
      voiceSpeed: z.number().min(0.55).max(1.35).optional(),
      crispVoice: z.boolean().optional(),
      selectedVoiceURI: z.string().max(240).optional()
    })
    .parse(request.body);

  const user = await updateUserVoiceSettings(request.params.userId, body);
  response.json({ user: toPublicUser(user) });
}));

app.post("/api/quiz/attempt", asyncHandler(async (request, response) => {
  const body = z
    .object({
      userId: z.string(),
      lessonId: z.string(),
      answers: z.record(z.string())
    })
    .parse(request.body);

  const found = findLessonById(body.lessonId);
  const user = await findUser(body.userId);
  if (!found || !user) {
    response.status(404).json({ error: "User or lesson not found." });
    return;
  }

  const { courseId, level, lesson } = found;
  const correct = lesson.quiz.filter((question) => body.answers[question.id] === question.answer).length;
  const score = Math.round((correct / lesson.quiz.length) * 100);
  const attempt = await recordAttempt({
    userId: body.userId,
    lessonId: body.lessonId,
    courseId,
    levelId: level.id,
    chapterId: lesson.id,
    level: lesson.level,
    chapter: lesson.chapter,
    type: "quiz",
    score,
    questionIds: lesson.quiz.map((question) => question.id),
    answers: body.answers
  });

  response.status(201).json({ attempt, quiz: lesson.quiz });
}));

app.post("/api/exam/attempt", asyncHandler(async (request, response) => {
  const body = z
    .object({
      userId: z.string(),
      level: z.number().min(1).max(10),
      answers: z.record(z.string()),
      mode: z.enum(["same", "dynamic"]).default("dynamic")
    })
    .parse(request.body);

  const found = findLevelByNumber(body.level);
  const user = await findUser(body.userId);
  if (!found || !user) {
    response.status(404).json({ error: "User or level not found." });
    return;
  }

  const { courseId, level } = found;
  const questions = body.mode === "same" ? level.examBank.slice(0, 10) : [...level.examBank].sort(() => 0.5 - Math.random()).slice(0, 10);
  const correct = questions.filter((question) => body.answers[question.id] === question.answer).length;
  const score = Math.round((correct / questions.length) * 100);
  const attempt = await recordAttempt({
    userId: body.userId,
    courseId,
    levelId: level.id,
    level: level.level,
    type: "exam",
    score,
    passed: score >= 75,
    mode: body.mode,
    questionIds: questions.map((question) => question.id),
    answers: body.answers
  });

  response.status(201).json({ attempt, questions, passingScore: 75 });
}));

app.get("/api/dashboard/:userId", asyncHandler(async (request, response) => {
  const dashboard = await getDashboard(request.params.userId);
  if (!dashboard) {
    response.status(404).json({ error: "User not found." });
    return;
  }

  response.json(dashboard);
}));

app.use(errorHandler);

const server = app.listen(config.port, () => {
  console.log(`duoLingue API listening on http://localhost:${config.port}`);
});

server.on("error", (error: NodeJS.ErrnoException) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `Port ${config.port} is already in use. Stop the existing backend process or set PORT to another value in backend/.env.`
    );
    process.exit(1);
  }

  console.error("duoLingue API failed to start.", error);
  process.exit(1);
});
