export type SupportLanguage = "english" | "mandarin";

export type LearningItemKind = "alphabet" | "word" | "phrase" | "paragraph";

export interface LearningItem {
  id: string;
  kind: LearningItemKind;
  spanish: string;
  english: string;
  mandarin: string;
  pronunciationHint: string;
}

export interface Question {
  id: string;
  skill?: string;
  prompt: string;
  choices: string[];
  answer: string;
  explanation: string;
  sourceChapterId?: string;
}

export interface Lesson {
  id: string;
  level: number;
  chapter: number;
  title: string;
  theme: string;
  skillFocus?: string;
  estimatedMinutes: number;
  objectives?: string[];
  items: LearningItem[];
  quiz: Question[];
}

export interface CourseLevel {
  id: string;
  level: number;
  title: string;
  cefr?: string;
  description: string;
  defaultChapterCount: number;
  availableChapterCount?: number;
  unlockExam?: {
    passingScore: number;
    sameQuestionRetake: boolean;
    dynamicQuestionRetake: boolean;
  };
  lessons: Lesson[];
  examBank: Question[];
}

export interface CourseMetadata {
  id: string;
  version: string;
  generatedAt: string;
  targetLanguage: "spanish";
  supportLanguages: SupportLanguage[];
  levels: CourseLevel[];
}

export interface User {
  id: string;
  email: string;
  displayName: string;
  supportLanguage: SupportLanguage;
  startingLevel: number;
  dailyGoalMinutes: number;
  chapterPreference: "short" | "balanced" | "deep";
  learningGoal?: string;
  passwordHash?: string;
  onboardedAt?: string;
  createdAt: string;
}

export interface Attempt {
  id: string;
  userId: string;
  lessonId?: string;
  courseId?: string;
  levelId?: string;
  chapterId?: string;
  level?: number;
  type: "quiz" | "exam";
  score: number;
  passed?: boolean;
  mode?: "same" | "dynamic";
  questionIds: string[];
  answers?: Record<string, string>;
  attemptNumber?: number;
  createdAt: string;
}
