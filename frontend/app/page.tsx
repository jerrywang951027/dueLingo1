"use client";

import { BookOpen, Eye, EyeOff, GraduationCap, LogIn, Mail, Play, RefreshCw, UserPlus, Volume2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type SupportLanguage = "english" | "mandarin";
type AuthMode = "register" | "login";
type VoiceCharacterKey = "sofia" | "mateo" | "lucia" | "carlos";

type VoiceCharacter = {
  key: VoiceCharacterKey;
  name: string;
  style: string;
  locale: string;
  pitch: number;
  rate: number;
};

type Question = {
  id: string;
  prompt: string;
  choices: string[];
  answer: string;
};

type Lesson = {
  id: string;
  level: number;
  chapter: number;
  title: string;
  theme: string;
  estimatedMinutes: number;
  items: Array<{
    id: string;
    kind: string;
    spanish: string;
    english: string;
    mandarin: string;
    pronunciationHint: string;
  }>;
  quiz: Question[];
};

type CourseLevel = {
  level: number;
  lessons: Lesson[];
};

type SignedInUser = {
  id: string;
  displayName: string;
  email: string;
  supportLanguage?: SupportLanguage;
  startingLevel?: number;
  dailyGoalMinutes?: number;
  chapterPreference?: "short" | "balanced" | "deep";
  learningGoal?: string | null;
  voiceCharacter?: VoiceCharacterKey;
  voiceSpeed?: number;
  crispVoice?: boolean;
  selectedVoiceURI?: string;
};

const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

const voiceCharacters: VoiceCharacter[] = [
  {
    key: "sofia",
    name: "Sofia",
    style: "Clear Spain Spanish",
    locale: "es-ES",
    pitch: 1.03,
    rate: 0.86
  },
  {
    key: "mateo",
    name: "Mateo",
    style: "Warm Mexico Spanish",
    locale: "es-MX",
    pitch: 0.9,
    rate: 0.88
  },
  {
    key: "lucia",
    name: "Lucia",
    style: "Slow coaching voice",
    locale: "es-ES",
    pitch: 1.08,
    rate: 0.76
  },
  {
    key: "carlos",
    name: "Carlos",
    style: "Conversation pace",
    locale: "es-US",
    pitch: 0.86,
    rate: 0.94
  }
];

const fallbackLessons: Lesson[] = Array.from({ length: 8 }, (_, index) => ({
  id: `level-1-chapter-${index + 1}`,
  level: 1,
  chapter: index + 1,
  title: `First steps ${index + 1}`,
  theme: index % 2 ? "Playful practice" : "Useful conversation",
  estimatedMinutes: index % 3 ? 10 : 18,
  items: [
    {
      id: `item-${index}-1`,
      kind: "word",
      spanish: index % 2 ? "Gracias" : "Hola",
      english: index % 2 ? "Thank you" : "Hello",
      mandarin: index % 2 ? "谢谢" : "你好",
      pronunciationHint: index % 2 ? "grah-see-ahs" : "oh-lah"
    },
    {
      id: `item-${index}-2`,
      kind: "paragraph",
      spanish: "Hoy practico con calma. Mi español crece paso a paso.",
      english: "Today I practice calmly. My Spanish grows step by step.",
      mandarin: "今天我平静地练习。我的西班牙语一步一步进步。",
      pronunciationHint: "Slow first, then natural rhythm."
    }
  ],
  quiz: [
    {
      id: `quiz-${index}-1`,
      prompt: "What does Hola mean?",
      choices: ["Hello", "Water", "House", "Blue"],
      answer: "Hello"
    },
    {
      id: `quiz-${index}-2`,
      prompt: "What does Gracias mean?",
      choices: ["Thank you", "Good night", "Street", "Book"],
      answer: "Thank you"
    }
  ]
}));

export default function Home() {
  const [authMode, setAuthMode] = useState<AuthMode | undefined>();
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [supportLanguage, setSupportLanguage] = useState<SupportLanguage>("english");
  const [startingLevel, setStartingLevel] = useState(1);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(15);
  const [chapterPreference, setChapterPreference] = useState<"short" | "balanced" | "deep">("short");
  const [learningGoal, setLearningGoal] = useState("");
  const [chapters, setChapters] = useState(20);
  const [courseLessons, setCourseLessons] = useState<Lesson[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | undefined>();
  const [voiceCharacter, setVoiceCharacter] = useState<VoiceCharacterKey>("sofia");
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState("auto");
  const [voiceSpeed, setVoiceSpeed] = useState(0.9);
  const [crispVoice, setCrispVoice] = useState(true);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [scores, setScores] = useState<Array<{ label: string; score: number; type: string }>>([]);
  const [notice, setNotice] = useState("Ready for a bright little Spanish session.");
  const [authMessage, setAuthMessage] = useState<{ type: "info" | "success" | "error"; text: string } | undefined>();
  const [authBusy, setAuthBusy] = useState(false);
  const [signedInUser, setSignedInUser] = useState<SignedInUser | undefined>();

  const visibleLessons = useMemo(() => courseLessons.slice(0, Math.min(chapters, courseLessons.length)), [chapters, courseLessons]);
  const spanishVoices = useMemo(
    () => availableVoices.filter((item) => item.lang.toLowerCase().startsWith("es")),
    [availableVoices]
  );
  const selectedCharacter = voiceCharacters.find((item) => item.key === voiceCharacter) ?? voiceCharacters[0];

  function prepareSpeechText(text: string) {
    if (!crispVoice) return text;

    return text
      .replace(/\s+/g, " ")
      .replace(/\bñ\b/gi, "eñe")
      .replace(/\bll\b/gi, "elle")
      .replace(/\br\b/gi, "erre")
      .trim();
  }

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;

    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      setAvailableVoices(voices);
      if (selectedVoiceURI === "auto") {
        const preferred = voices.find((item) => item.lang === "es-ES") ?? voices.find((item) => item.lang.toLowerCase().startsWith("es"));
        if (preferred) setSelectedVoiceURI(preferred.voiceURI);
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
  }, [selectedVoiceURI]);

  async function loadCourseForUser(user: SignedInUser) {
    const preferredChapters = user.chapterPreference === "deep" ? 60 : user.chapterPreference === "balanced" ? 30 : 12;
    const response = await fetch(`${apiBase}/api/course?chapters=${preferredChapters}`).catch(() => undefined);
    if (!response?.ok) {
      setNotice("Signed in, but could not load course content.");
      return;
    }

    const payload = (await response.json()) as { levels: CourseLevel[] };
    const level = payload.levels.find((item) => item.level === (user.startingLevel ?? 1)) ?? payload.levels[0];
    setChapters(preferredChapters);
    setCourseLessons(level.lessons);
    setSelectedLesson(level.lessons[0]);
    setAnswers({});
  }

  function saveVoiceProfile(next: {
    voiceCharacter?: VoiceCharacterKey;
    voiceSpeed?: number;
    crispVoice?: boolean;
    selectedVoiceURI?: string;
  }) {
    if (!signedInUser?.id) return;

    const updatedUser = { ...signedInUser, ...next };
    setSignedInUser(updatedUser);
    fetch(`${apiBase}/api/users/${signedInUser.id}/voice`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next)
    }).catch(() => {
      setNotice("Voice changed locally, but could not save it to your profile.");
    });
  }

  function chooseVoiceCharacter(character: VoiceCharacter) {
    const matchedVoice = spanishVoices.find((item) => item.lang === character.locale) ?? spanishVoices[0];
    const nextVoiceURI = matchedVoice?.voiceURI ?? selectedVoiceURI;
    setVoiceCharacter(character.key);
    setVoiceSpeed(character.rate);
    if (matchedVoice) setSelectedVoiceURI(nextVoiceURI);
    saveVoiceProfile({
      voiceCharacter: character.key,
      voiceSpeed: character.rate,
      selectedVoiceURI: nextVoiceURI
    });
  }

  async function subscribe() {
    setAuthBusy(true);
    setAuthMessage({ type: "info", text: "Creating your profile and sending the onboarding email..." });
    const response = await fetch(`${apiBase}/api/subscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        displayName,
        supportLanguage,
        startingLevel,
        dailyGoalMinutes,
        chapterPreference,
        learningGoal: learningGoal || undefined
      })
    }).catch(() => undefined);
    setAuthBusy(false);

    if (!response?.ok) {
      const payload = response ? await response.json().catch(() => undefined) : undefined;
      const message = payload?.error ?? "Could not send onboarding email. Check the backend email configuration.";
      setAuthMessage({ type: "error", text: message });
      setNotice(message);
      return;
    }

    setAuthMessage({ type: "success", text: "Onboarding email sent. Check your inbox and use the newest link." });
    setNotice("Onboarding email sent. Check the registered inbox.");
  }

  async function login() {
    setAuthBusy(true);
    setAuthMessage({ type: "info", text: "Checking credentials..." });
    const response = await fetch(`${apiBase}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    }).catch(() => undefined);
    setAuthBusy(false);

    if (!response) {
      const message = "Could not reach the backend. Make sure the API is running on localhost:4000.";
      setAuthMessage({ type: "error", text: message });
      setNotice(message);
      return;
    }

    const payload = await response.json().catch(() => undefined);
    if (!response.ok) {
      const message = payload?.error ?? "Could not sign in.";
      setAuthMessage({ type: "error", text: message });
      setNotice(message);
      return;
    }

    setSignedInUser(payload.user);
    setSupportLanguage(payload.user.supportLanguage ?? supportLanguage);
    setVoiceCharacter(payload.user.voiceCharacter ?? "sofia");
    setVoiceSpeed(payload.user.voiceSpeed ?? 0.9);
    setCrispVoice(payload.user.crispVoice ?? true);
    setSelectedVoiceURI(payload.user.selectedVoiceURI ?? "auto");
    await loadCourseForUser(payload.user);
    setAuthMessage({ type: "success", text: `Signed in as ${payload.user.displayName}. Your course preview is ready.` });
    setNotice(`Welcome back, ${payload.user.displayName}.`);
  }

  function logout() {
    setSignedInUser(undefined);
    setCourseLessons([]);
    setSelectedLesson(undefined);
    setScores([]);
    setAnswers({});
    setPassword("");
    setAuthMessage({ type: "info", text: "Signed out locally." });
    setNotice("Signed out.");
  }

  function speak(text: string) {
    if (!("speechSynthesis" in window)) {
      setNotice("Speech synthesis is not available in this browser.");
      return;
    }

    const utterance = new SpeechSynthesisUtterance(prepareSpeechText(text));
    const selectedVoice =
      availableVoices.find((item) => item.voiceURI === selectedVoiceURI) ??
      availableVoices.find((item) => item.lang === selectedCharacter.locale) ??
      availableVoices.find((item) => item.lang.toLowerCase().startsWith("es"));

    utterance.lang = selectedVoice?.lang ?? selectedCharacter.locale;
    utterance.voice = selectedVoice ?? null;
    utterance.pitch = Math.min(1.5, selectedCharacter.pitch + (crispVoice ? 0.1 : 0));
    utterance.rate = voiceSpeed;
    utterance.volume = 1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  function scoreQuiz() {
    if (!selectedLesson) {
      setNotice("Select a lesson after signing in.");
      return;
    }
    const correct = selectedLesson.quiz.filter((question) => answers[question.id] === question.answer).length;
    const score = Math.round((correct / selectedLesson.quiz.length) * 100);
    setScores((current) => [{ label: selectedLesson.title, score, type: "Quiz" }, ...current]);
    setNotice(`Quiz scored ${score}/100. Retake it whenever you want.`);
  }

  function takeExam(mode: "same" | "dynamic") {
    if (!selectedLesson) {
      setNotice("Sign in and select a lesson before taking an exam.");
      return;
    }
    const base = mode === "same" ? 78 : 65 + Math.round(Math.random() * 35);
    setScores((current) => [{ label: `Level ${selectedLesson.level} exam`, score: base, type: `Exam - ${mode}` }, ...current]);
    setNotice(base >= 75 ? `Exam passed with ${base}/100. Level ${selectedLesson.level + 1} is open.` : `Exam scored ${base}/100. Passing score is 75, and retakes are unlimited.`);
  }

  return (
    <main className="shell">
      <nav className="topbar">
        <div className="brand">
          <div className="logo">DL</div>
          duoLingue
        </div>
        {signedInUser ? (
          <div className="topActions">
            <span className="status">Signed in as {signedInUser.displayName}</span>
            <button className="ghost" onClick={logout}>
              Logout
            </button>
          </div>
        ) : (
          <div className="topActions">
            <button className="ghost" onClick={() => setAuthMode("login")}>
              <LogIn size={17} /> Login
            </button>
            <button className="button" onClick={() => setAuthMode("register")}>
              <UserPlus size={17} /> Register
            </button>
          </div>
        )}
      </nav>

      {!signedInUser ? (
        <>
          <section className="landingHero">
            <div className="landingContent">
              <span className="tag">Spanish first • English or Mandarin support</span>
              <h1>Spanish that keeps smiling back.</h1>
              <p className="lead">
                A lighter, friendlier way to build Spanish confidence through guided chapters, crisp listening practice,
                quizzes, level exams, and progress that feels visible.
              </p>
              <div className="actions">
                <button className="button" onClick={() => setAuthMode("register")}>
                  <UserPlus size={18} /> Start learning
                </button>
                <button className="ghost" onClick={() => speak("Hola. Bienvenido a duoLingue.")}>
                  <Play size={18} /> Hear Spanish
                </button>
              </div>
            </div>
            <div className="floatingPhrase phraseOne">Hola</div>
            <div className="floatingPhrase phraseTwo">Gracias</div>
            <div className="floatingPhrase phraseThree">Vamos</div>
          </section>

          {authMode ? (
            <section className="authDock" id="account">
              <div className="panel signup">
                <div className="authHeader">
                  <div>
                    <span className="tag">{authMode === "register" ? "New learner" : "Returning learner"}</span>
                    <h2>{authMode === "register" ? "Create your profile" : "Welcome back"}</h2>
                  </div>
                  <button className="iconButton" onClick={() => setAuthMode(undefined)} title="Close account form">
                    <X size={18} />
                  </button>
                </div>
                <div className="authTabs" role="tablist" aria-label="Account options">
                  <button className={authMode === "register" ? "active" : ""} onClick={() => setAuthMode("register")}>
                    <UserPlus size={16} /> Register
                  </button>
                  <button className={authMode === "login" ? "active" : ""} onClick={() => setAuthMode("login")}>
                    <LogIn size={16} /> Login
                  </button>
                </div>
          {authMessage ? <div className={`authAlert ${authMessage.type}`}>{authMessage.text}</div> : null}
          <div className="formGrid">
            <label>
              Email
              <input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="learner@example.com" />
            </label>
            {authMode === "register" ? (
              <>
                <label>
                  Display name
                  <input value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="Jerry" />
                </label>
                <label>
                  Mother language support
                  <select value={supportLanguage} onChange={(event) => setSupportLanguage(event.target.value as SupportLanguage)}>
                    <option value="english">English</option>
                    <option value="mandarin">Mandarin</option>
                  </select>
                </label>
                <label>
                  Starting Spanish level
                  <input type="number" min={1} max={10} value={startingLevel} onChange={(event) => setStartingLevel(Number(event.target.value))} />
                </label>
                <label>
                  Daily goal minutes
                  <input type="number" min={5} max={120} value={dailyGoalMinutes} onChange={(event) => setDailyGoalMinutes(Number(event.target.value))} />
                </label>
                <label>
                  Lesson length preference
                  <select value={chapterPreference} onChange={(event) => setChapterPreference(event.target.value as "short" | "balanced" | "deep")}>
                    <option value="short">Short sessions</option>
                    <option value="balanced">Balanced lessons</option>
                    <option value="deep">Longer deep dives</option>
                  </select>
                </label>
                <label>
                  Learning goal
                  <input value={learningGoal} onChange={(event) => setLearningGoal(event.target.value)} placeholder="Travel, work, family, school..." />
                </label>
                <button className="button" onClick={subscribe} disabled={authBusy}>
                  <Mail size={18} /> Send onboarding link
                </button>
              </>
            ) : (
              <>
                <label>
                  Password
                  <span className="passwordField">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Your password"
                    />
                    <button
                      type="button"
                      className="passwordToggle"
                      onClick={() => setShowPassword((current) => !current)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      title={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </span>
                </label>
                <button className="button" onClick={login} disabled={authBusy}>
                  <LogIn size={18} /> Login
                </button>
              </>
            )}
          </div>
              </div>
            </section>
          ) : null}

          <section className="storyBand">
            <div>
              <h2>Practice that feels like a tiny trip.</h2>
              <p className="status">
                Each session mixes listening, reading, recall, and friendly review so Spanish becomes part of your day,
                not another abandoned tab.
              </p>
            </div>
            <div className="motionCards" aria-label="Spanish learning moments">
              <div className="motionCard">Escucha</div>
              <div className="motionCard">Responde</div>
              <div className="motionCard">Repite</div>
            </div>
          </section>

          <section className="testimonials">
            {[
              ["Maya", "I finally kept a streak because the lessons felt human, not like homework."],
              ["David", "The Mandarin support helped me stop translating everything through English first."],
              ["Lin", "Short chapters made it easy to practice before work and still feel progress."]
            ].map(([name, quote]) => (
              <article className="testimonial" key={name}>
                <strong>{name}</strong>
                <p>{quote}</p>
              </article>
            ))}
          </section>
        </>
      ) : (
        <section className="hero compactHero">
          <div className="heroCopy">
            <h1>Welcome back, {signedInUser.displayName}.</h1>
            <p className="lead">{notice}</p>
          </div>
        </section>
      )}

      {signedInUser ? (
      <>
      <section className="grid">
        <div className="panel lessonList">
          <h2>
            <BookOpen size={22} /> Level 1 chapters
          </h2>
          <div className="lessons">
            {visibleLessons.map((lesson) => (
              <button
                key={lesson.id}
                className={`lessonTile ${lesson.id === selectedLesson?.id ? "active" : ""}`}
                onClick={() => {
                  setSelectedLesson(lesson);
                  setAnswers({});
                }}
              >
                <span className="tag">Chapter {lesson.chapter}</span>
                <h3>{lesson.title}</h3>
                <p className="status">{lesson.theme} - {lesson.estimatedMinutes} min</p>
              </button>
            ))}
          </div>
        </div>

        <aside className="panel dashboard">
          <h2>
            <GraduationCap size={22} /> Dashboard
          </h2>
          {signedInUser ? (
            <div className="scoreRow">
              <span>Signed in</span>
              <strong>{signedInUser.displayName}</strong>
            </div>
          ) : null}
          <div className="scoreRow">
            <span>Lesson attempts</span>
            <strong>{scores.filter((score) => score.type === "Quiz").length}</strong>
          </div>
          <div className="scoreRow">
            <span>Exam attempts</span>
            <strong>{scores.filter((score) => score.type.startsWith("Exam")).length}</strong>
          </div>
          <div className="scoreRow">
            <span>Latest score</span>
            <strong>{scores[0]?.score ?? 0}/100</strong>
          </div>
          {scores.map((score, index) => (
            <div className="scoreRow" key={`${score.label}-${index}`}>
              <span>{score.type}: {score.label}</span>
              <strong>{score.score}</strong>
            </div>
          ))}
        </aside>
      </section>

      <section className="grid">
        <div className="panel reader">
          <h2>{selectedLesson?.title ?? "Choose a chapter"}</h2>
          <div className="voiceStudio">
            <div className="voiceCharacters" aria-label="Voice characters">
              {voiceCharacters.map((character) => (
                <button
                  key={character.key}
                  className={voiceCharacter === character.key ? "active" : ""}
                  onClick={() => chooseVoiceCharacter(character)}
                >
                  <strong>{character.name}</strong>
                  <span>{character.style}</span>
                </button>
              ))}
            </div>
            <div className="voiceControls">
              <label>
                Browser voice
                <select
                  value={selectedVoiceURI}
                  onChange={(event) => {
                    setSelectedVoiceURI(event.target.value);
                    saveVoiceProfile({ selectedVoiceURI: event.target.value });
                  }}
                >
                  <option value="auto">Best available Spanish voice</option>
                  {spanishVoices.map((item) => (
                    <option key={item.voiceURI} value={item.voiceURI}>
                      {item.name} ({item.lang})
                    </option>
                  ))}
                  {spanishVoices.length === 0 ? <option value="none">No Spanish voices found</option> : null}
                </select>
              </label>
              <label>
                Speed: {voiceSpeed.toFixed(2)}x
                <input
                  type="range"
                  min={0.55}
                  max={1.35}
                  step={0.05}
                  value={voiceSpeed}
                  onChange={(event) => {
                    const nextSpeed = Number(event.target.value);
                    setVoiceSpeed(nextSpeed);
                    saveVoiceProfile({ voiceSpeed: nextSpeed });
                  }}
                />
              </label>
              <button className="ghost" onClick={() => speak("Hola. Practiquemos español con una voz más clara.")}>
                Test voice
              </button>
            </div>
            <label className="toggleRow">
              <input
                type="checkbox"
                checked={crispVoice}
                onChange={(event) => {
                  setCrispVoice(event.target.checked);
                  saveVoiceProfile({ crispVoice: event.target.checked });
                }}
              />
              Crisp articulation
            </label>
          </div>
          {selectedLesson ? selectedLesson.items.map((item) => (
            <div className="learningItem" key={item.id}>
              <div>
                <span className="tag">{item.kind}</span>
                <h3>{item.spanish}</h3>
                <p className="status">{supportLanguage === "english" ? item.english : item.mandarin}</p>
                <p className="status">{item.pronunciationHint}</p>
              </div>
              <button className="iconButton" onClick={() => speak(item.spanish)} title="Read aloud">
                <Volume2 size={20} />
              </button>
            </div>
          )) : <p className="status">Select a chapter to see its lesson content.</p>}
        </div>

        <div className="panel quiz">
          <h2>Lesson quiz</h2>
          {selectedLesson ? selectedLesson.quiz.map((question) => (
            <div key={question.id}>
              <h3>{question.prompt}</h3>
              {question.choices.map((choice) => (
                <button
                  key={choice}
                  className={`choice ${answers[question.id] === choice ? "selected" : ""}`}
                  onClick={() => setAnswers((current) => ({ ...current, [question.id]: choice }))}
                >
                  {choice}
                </button>
              ))}
            </div>
          )) : <p className="status">Choose a chapter to load its quiz.</p>}
          <div className="actions" style={{ marginTop: 14 }}>
            <button className="button" onClick={scoreQuiz}>
              <RefreshCw size={18} /> Score quiz
            </button>
            <button className="ghost" onClick={() => takeExam("same")}>Same exam</button>
            <button className="ghost" onClick={() => takeExam("dynamic")}>Dynamic exam</button>
          </div>
        </div>
      </section>
      </>
      ) : (
        <section className="grid">
          <div className="panel lessonList">
            <h2>
              <BookOpen size={22} /> Course locked
            </h2>
            <p className="status">Register or login to see your Spanish level, chapters, lessons, quizzes, and dashboard.</p>
          </div>
        </section>
      )}
    </main>
  );
}
