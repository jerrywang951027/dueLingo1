import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outputPath = join(here, "..", "content", "spanish-course.v1.json");

const levelThemes = [
  {
    title: "Level 1: First Spanish Sparks",
    cefr: "A0-A1",
    description: "Start with crisp vowels, greetings, names, polite phrases, and tiny sentences.",
    focus: ["Spanish vowels", "greetings", "basic nouns", "present-tense confidence"]
  },
  {
    title: "Level 2: Everyday Rhythm",
    cefr: "A1",
    description: "Build reliable routines for home, food, time, shopping, and small daily choices.",
    focus: ["daily routines", "time words", "food and ordering", "simple questions"]
  },
  {
    title: "Level 3: People and Places",
    cefr: "A1-A2",
    description: "Describe people, neighborhoods, family, directions, and places you want to visit.",
    focus: ["descriptions", "directions", "family", "places"]
  },
  {
    title: "Level 4: Plans and Opinions",
    cefr: "A2",
    description: "Talk about future plans, preferences, invitations, reasons, and polite disagreement.",
    focus: ["near future", "opinions", "invitations", "reasons"]
  },
  {
    title: "Level 5: Stories in Motion",
    cefr: "A2-B1",
    description: "Tell short stories with past events, sequence markers, emotions, and repairs.",
    focus: ["past narration", "sequence", "emotions", "repair phrases"]
  },
  {
    title: "Level 6: Nuance and Repair",
    cefr: "B1",
    description: "Handle confusion, ask for clarification, soften statements, and keep conversations moving.",
    focus: ["clarification", "softening", "subjunctive previews", "conversation flow"]
  },
  {
    title: "Level 7: Work, Study, and Travel",
    cefr: "B1-B2",
    description: "Use Spanish for meetings, school, travel problems, applications, and practical logistics.",
    focus: ["professional language", "study", "travel logistics", "formal requests"]
  },
  {
    title: "Level 8: Culture and Debate",
    cefr: "B2",
    description: "Discuss culture, media, communities, evidence, disagreement, and respectful debate.",
    focus: ["argumentation", "culture", "media", "evidence"]
  },
  {
    title: "Level 9: Fluency Under Pressure",
    cefr: "B2-C1",
    description: "Respond quickly, summarize complex ideas, negotiate meaning, and speak with precision.",
    focus: ["speed", "summaries", "precision", "negotiation"]
  },
  {
    title: "Level 10: Near-Native Expression",
    cefr: "C1",
    description: "Refine idiom, register, tone, humor, abstract speech, and sophisticated writing.",
    focus: ["idiom", "register", "tone", "abstract expression"]
  }
];

const themes = [
  { key: "greetings", spanishScene: "los saludos", mandarinScene: "问候", practice: "meeting a neighbor", detail: "introducing yourself" },
  { key: "cafe", spanishScene: "el cafe", mandarinScene: "咖啡馆", practice: "ordering coffee", detail: "polite requests" },
  { key: "market", spanishScene: "el mercado", mandarinScene: "市场", practice: "buying fruit", detail: "prices and quantities" },
  { key: "home", spanishScene: "la casa", mandarinScene: "家里", practice: "describing your room", detail: "objects and locations" },
  { key: "family", spanishScene: "la familia", mandarinScene: "家庭", practice: "talking about relatives", detail: "relationships" },
  { key: "schedule", spanishScene: "el horario", mandarinScene: "日程", practice: "planning the day", detail: "time and habits" },
  { key: "street", spanishScene: "la calle", mandarinScene: "街道", practice: "asking directions", detail: "movement and places" },
  { key: "health", spanishScene: "la salud", mandarinScene: "健康", practice: "saying how you feel", detail: "body and comfort" },
  { key: "travel", spanishScene: "el viaje", mandarinScene: "旅行", practice: "checking in", detail: "documents and plans" },
  { key: "work", spanishScene: "el trabajo", mandarinScene: "工作", practice: "joining a meeting", detail: "tasks and priorities" },
  { key: "school", spanishScene: "la escuela", mandarinScene: "学校", practice: "asking for help", detail: "learning routines" },
  { key: "weather", spanishScene: "el clima", mandarinScene: "天气", practice: "making plans", detail: "conditions and clothing" },
  { key: "music", spanishScene: "la musica", mandarinScene: "音乐", practice: "sharing taste", detail: "opinions and reasons" },
  { key: "story", spanishScene: "una historia", mandarinScene: "故事", practice: "telling what happened", detail: "past events" },
  { key: "community", spanishScene: "la comunidad", mandarinScene: "社区", practice: "offering help", detail: "needs and support" },
  { key: "debate", spanishScene: "un debate", mandarinScene: "辩论", practice: "making a point", detail: "evidence and respect" },
  { key: "technology", spanishScene: "la tecnologia", mandarinScene: "科技", practice: "solving a problem", detail: "instructions" },
  { key: "culture", spanishScene: "la cultura", mandarinScene: "文化", practice: "explaining a custom", detail: "comparison" },
  { key: "interview", spanishScene: "una entrevista", mandarinScene: "面试", practice: "presenting yourself", detail: "formal tone" },
  { key: "reflection", spanishScene: "una reflexion", mandarinScene: "反思", practice: "summarizing progress", detail: "goals and nuance" }
];

const wordBank = [
  ["hola", "hello", "你好", "OH-lah"],
  ["gracias", "thank you", "谢谢", "GRAH-see-ahs"],
  ["agua", "water", "水", "AH-gwah"],
  ["casa", "house", "房子", "KAH-sah"],
  ["camino", "path", "道路", "kah-MEE-noh"],
  ["amable", "kind", "友善", "ah-MAH-bleh"],
  ["aprender", "to learn", "学习", "ah-pren-DEHR"],
  ["conversar", "to converse", "交谈", "kon-behr-SAHR"],
  ["claridad", "clarity", "清晰", "klah-ree-DAHD"],
  ["confianza", "confidence", "信心", "kon-fee-AHN-sah"],
  ["vecino", "neighbor", "邻居", "beh-SEE-noh"],
  ["boleto", "ticket", "票", "boh-LEH-toh"],
  ["mercado", "market", "市场", "mehr-KAH-doh"],
  ["despacio", "slowly", "慢慢地", "dehs-PAH-see-oh"],
  ["rápido", "fast", "快", "RAH-pee-doh"],
  ["elegir", "to choose", "选择", "eh-leh-HEER"],
  ["escuchar", "to listen", "听", "ehs-koo-CHAHR"],
  ["pregunta", "question", "问题", "preh-GOON-tah"],
  ["respuesta", "answer", "回答", "rehs-PWEHS-tah"],
  ["historia", "story", "故事", "ees-TOH-ryah"],
  ["acuerdo", "agreement", "同意", "ah-KWEHR-doh"],
  ["duda", "doubt", "疑问", "DOO-dah"],
  ["matiz", "nuance", "细微差别", "mah-TEES"],
  ["argumento", "argument", "论点", "ahr-goo-MEN-toh"],
  ["registro", "register", "语域", "reh-HEES-troh"]
];

const sentences = [
  ["Quiero practicar con calma.", "I want to practice calmly.", "我想平静地练习。"],
  ["Puedes repetirlo, por favor?", "Can you repeat it, please?", "请你再说一遍好吗？"],
  ["Me gusta aprender con ejemplos.", "I like learning with examples.", "我喜欢通过例子学习。"],
  ["Hoy entiendo un poco mas.", "Today I understand a little more.", "今天我理解得更多一点。"],
  ["Tengo una pregunta pequena.", "I have a small question.", "我有一个小问题。"],
  ["Prefiero hablar despacio primero.", "I prefer to speak slowly first.", "我更喜欢先慢慢说。"],
  ["La idea principal es clara.", "The main idea is clear.", "主要意思很清楚。"],
  ["Necesito comparar dos opciones.", "I need to compare two options.", "我需要比较两个选项。"],
  ["Estoy de acuerdo con una parte.", "I agree with one part.", "我同意其中一部分。"],
  ["Voy a explicar el contexto.", "I am going to explain the context.", "我要解释背景。"]
];

const distractors = {
  english: ["goodbye", "tomorrow", "blue", "city", "music", "paper"],
  mandarin: ["苹果", "城市", "音乐", "明天", "蓝色", "纸"],
  spanish: ["adios", "manana", "azul", "ciudad", "musica", "papel"]
};

function pick(list, index) {
  return list[index % list.length];
}

function titleCase(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function question(id, prompt, answer, choices, explanation, skill = "meaning") {
  return {
    id,
    skill,
    prompt,
    choices: Array.from(new Set([answer, ...choices])).slice(0, 4),
    answer,
    explanation
  };
}

function makeChapter(level, chapter) {
  const levelInfo = levelThemes[level - 1];
  const theme = pick(themes, chapter + level * 3);
  const word = pick(wordBank, chapter * 2 + level);
  const secondary = pick(wordBank, chapter * 3 + level + 5);
  const sentence = pick(sentences, chapter + level);
  const chapterId = `spanish-l${String(level).padStart(2, "0")}-c${String(chapter).padStart(3, "0")}`;
  const skillFocus = pick(levelInfo.focus, chapter - 1);
  const paragraphSpanish =
    level < 5
      ? `En ${theme.spanishScene}, uso "${word[0]}" y "${secondary[0]}" para crear una frase simple. ${sentence[0]}`
      : level < 8
        ? `Cuando hablo sobre ${theme.spanishScene}, conecto ideas con precision: uso "${word[0]}", explico "${secondary[0]}" y reviso mi tono. ${sentence[0]}`
        : `Para sostener una conversacion avanzada sobre ${theme.spanishScene}, defino el contexto, contrasto matices y adapto el registro. ${sentence[0]}`;

  const paragraphEnglish =
    level < 5
      ? `In ${theme.key}, I use "${word[1]}" and "${secondary[1]}" to create a simple sentence. ${sentence[1]}`
      : level < 8
        ? `When I talk about ${theme.key}, I connect ideas with precision: I use "${word[1]}", explain "${secondary[1]}", and check my tone. ${sentence[1]}`
        : `To sustain an advanced conversation about ${theme.key}, I define context, contrast nuances, and adapt register. ${sentence[1]}`;

  const paragraphMandarin =
    level < 5
      ? `在${theme.mandarinScene}场景中，我用“${word[2]}”和“${secondary[2]}”造一个简单句。${sentence[2]}`
      : level < 8
        ? `谈论${theme.mandarinScene}时，我更精准地连接想法：使用“${word[2]}”，解释“${secondary[2]}”，并调整语气。${sentence[2]}`
        : `为了围绕${theme.mandarinScene}进行高级对话，我说明语境，对比细微差别，并调整语域。${sentence[2]}`;

  const items = [
    {
      id: `${chapterId}-alphabet`,
      kind: "alphabet",
      spanish: level <= 3 ? "A, E, I, O, U" : "R, RR, LL, Ñ",
      english: level <= 3 ? "Spanish vowels stay bright and consistent." : "These sounds shape rhythm, accent, and clarity.",
      mandarin: level <= 3 ? "西班牙语元音清晰稳定。" : "这些发音影响节奏、重音和清晰度。",
      pronunciationHint: level <= 3 ? "ah, eh, ee, oh, oo" : "Tap R lightly; roll RR; pronounce Ñ like ny."
    },
    {
      id: `${chapterId}-word-primary`,
      kind: "word",
      spanish: titleCase(word[0]),
      english: word[1],
      mandarin: word[2],
      pronunciationHint: word[3]
    },
    {
      id: `${chapterId}-word-secondary`,
      kind: "word",
      spanish: titleCase(secondary[0]),
      english: secondary[1],
      mandarin: secondary[2],
      pronunciationHint: secondary[3]
    },
    {
      id: `${chapterId}-phrase`,
      kind: "phrase",
      spanish: sentence[0],
      english: sentence[1],
      mandarin: sentence[2],
      pronunciationHint: "Read once slowly, then again with a clean final vowel."
    },
    {
      id: `${chapterId}-paragraph`,
      kind: "paragraph",
      spanish: paragraphSpanish,
      english: paragraphEnglish,
      mandarin: paragraphMandarin,
      pronunciationHint: "Keep vowels bright, consonants light, and pause at commas."
    }
  ];

  const quiz = [
    question(
      `${chapterId}-q1`,
      `What does "${titleCase(word[0])}" mean?`,
      word[1],
      [secondary[1], ...distractors.english],
      `${titleCase(word[0])} means ${word[1]}.`,
      "vocabulary"
    ),
    question(
      `${chapterId}-q2`,
      `Which Mandarin support note matches "${titleCase(secondary[0])}"?`,
      secondary[2],
      [word[2], ...distractors.mandarin],
      `${secondary[2]} is the Mandarin support translation for ${secondary[0]}.`,
      "support-language"
    ),
    question(
      `${chapterId}-q3`,
      `Choose the Spanish sentence for: "${sentence[1]}"`,
      sentence[0],
      [
        `No entiendo ${word[0]}.`,
        `La ciudad es azul.`,
        `Manana compro papel.`
      ],
      `"${sentence[0]}" is the Spanish version of "${sentence[1]}".`,
      "sentence"
    ),
    question(
      `${chapterId}-q4`,
      `In this chapter, which theme are you practicing?`,
      theme.practice,
      [theme.detail, "arguing about sports", "writing legal contracts", "repairing a computer"],
      `This chapter practices ${theme.practice} through ${skillFocus}.`,
      "theme"
    )
  ];

  return {
    id: chapterId,
    level,
    chapter,
    title: `${titleCase(theme.key)}: ${titleCase(theme.practice)}`,
    theme: `${theme.practice} - ${skillFocus}`,
    skillFocus,
    estimatedMinutes: chapter % 3 === 0 ? 18 : chapter % 2 === 0 ? 14 : 10,
    objectives: [
      `Recognize key language for ${theme.practice}.`,
      `Use ${word[0]} and ${secondary[0]} in context.`,
      `Practice pronunciation with clear vowels and useful rhythm.`,
      `Check understanding with chapter-specific questions.`
    ],
    items,
    quiz
  };
}

function makeExamBank(level, chapters) {
  return chapters.flatMap((chapter) =>
    chapter.quiz.slice(0, 2).map((item, index) => ({
      ...item,
      id: `spanish-l${String(level).padStart(2, "0")}-exam-c${String(chapter.chapter).padStart(3, "0")}-${index + 1}`,
      sourceChapterId: chapter.id
    }))
  );
}

const levels = levelThemes.map((levelInfo, index) => {
  const level = index + 1;
  const chapters = Array.from({ length: 100 }, (_, chapterIndex) => makeChapter(level, chapterIndex + 1));
  return {
    id: `spanish-l${String(level).padStart(2, "0")}`,
    level,
    title: levelInfo.title,
    cefr: levelInfo.cefr,
    description: levelInfo.description,
    defaultChapterCount: 20,
    availableChapterCount: chapters.length,
    unlockExam: {
      passingScore: 75,
      sameQuestionRetake: true,
      dynamicQuestionRetake: true
    },
    lessons: chapters,
    examBank: makeExamBank(level, chapters)
  };
});

const course = {
  id: "spanish-foundations-v1",
  version: "1.0.0",
  generatedAt: new Date("2026-06-02T00:00:00.000Z").toISOString(),
  targetLanguage: "spanish",
  supportLanguages: ["english", "mandarin"],
  levels
};

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, `${JSON.stringify(course, null, 2)}\n`);
console.log(`Generated ${outputPath}`);
console.log(`Levels: ${levels.length}; chapters: ${levels.reduce((sum, level) => sum + level.lessons.length, 0)}`);
