import { readFileSync } from "node:fs";
import { CourseMetadata, CourseLevel } from "./types.js";

const metadataUrl = new URL("../content/spanish-course.v1.json", import.meta.url);

let cachedCourse: CourseMetadata | undefined;

export function getCourseMetadata(): CourseMetadata {
  cachedCourse ??= JSON.parse(readFileSync(metadataUrl, "utf8")) as CourseMetadata;
  return cachedCourse;
}

export function buildCourse(chaptersPerLevel = 20): CourseLevel[] {
  const course = getCourseMetadata();
  const limit = Math.min(Math.max(chaptersPerLevel, 1), 100);

  return course.levels.map((level) => ({
    ...level,
    defaultChapterCount: limit,
    lessons: level.lessons.slice(0, limit),
    examBank: level.examBank.filter((question) => {
      if (!question.sourceChapterId) return true;
      const chapter = Number(question.sourceChapterId.slice(-3));
      return chapter <= limit;
    })
  }));
}

export function findLessonById(lessonId: string) {
  const course = getCourseMetadata();

  for (const level of course.levels) {
    const lesson = level.lessons.find((item) => item.id === lessonId);
    if (lesson) return { courseId: course.id, level, lesson };
  }

  return undefined;
}

export function findLevelByNumber(levelNumber: number) {
  const course = getCourseMetadata();
  const level = course.levels.find((item) => item.level === levelNumber);
  return level ? { courseId: course.id, level } : undefined;
}
