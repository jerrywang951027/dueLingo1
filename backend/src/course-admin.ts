import { readFileSync, writeFileSync } from "node:fs";
import type { CourseLevel, Lesson } from "./types.js";

const metadataUrl = new URL("../content/spanish-course.v1.json", import.meta.url);

export interface CourseMetadata {
  id: string;
  version: string;
  generatedAt: string;
  targetLanguage: "spanish";
  supportLanguages: ("english" | "mandarin")[];
  levels: CourseLevel[];
}

export function readCourse(): CourseMetadata {
  return JSON.parse(readFileSync(metadataUrl, "utf8")) as CourseMetadata;
}

export function writeCourse(course: CourseMetadata) {
  writeFileSync(metadataUrl, JSON.stringify(course, null, 2) + "\n", "utf8");
}

export function addLevel(course: CourseMetadata, level: CourseLevel): CourseMetadata {
  const sorted = [...course.levels, level].sort((a, b) => a.level - b.level);
  return { ...course, levels: sorted };
}

export function updateLevel(course: CourseMetadata, levelId: string, updates: Partial<CourseLevel>): CourseMetadata {
  const levels = course.levels.map((l) => (l.id === levelId ? { ...l, ...updates } : l));
  return { ...course, levels };
}

export function removeLevel(course: CourseMetadata, levelId: string): CourseMetadata {
  return { ...course, levels: course.levels.filter((l) => l.id !== levelId) };
}

export function addLesson(course: CourseMetadata, levelId: string, lesson: Lesson): CourseMetadata {
  const levels = course.levels.map((l) => {
    if (l.id !== levelId) return l;
    const lessons = [...l.lessons, lesson].sort((a, b) => a.chapter - b.chapter);
    return { ...l, lessons };
  });
  return { ...course, levels };
}

export function updateLesson(course: CourseMetadata, levelId: string, lessonId: string, updates: Partial<Lesson>): CourseMetadata {
  const levels = course.levels.map((l) => {
    if (l.id !== levelId) return l;
    const lessons = l.lessons.map((ch) => (ch.id === lessonId ? { ...ch, ...updates } : ch));
    return { ...l, lessons };
  });
  return { ...course, levels };
}

export function removeLesson(course: CourseMetadata, levelId: string, lessonId: string): CourseMetadata {
  const levels = course.levels.map((l) => {
    if (l.id !== levelId) return l;
    return { ...l, lessons: l.lessons.filter((ch) => ch.id !== lessonId) };
  });
  return { ...course, levels };
}
